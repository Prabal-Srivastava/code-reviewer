import json
import re
import os
from datetime import datetime, timedelta, timezone
from typing import Dict, List, Optional
import boto3
import jwt
import bcrypt
from fastapi import FastAPI, UploadFile, File, HTTPException, Request, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from slowapi import Limiter
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

# ── Load .env ────────────────────────────────────────────────────────────────
from dotenv import load_dotenv
load_dotenv()

# ── MongoDB (motor = async driver) ───────────────────────────────────────────
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import IndexModel, ASCENDING

# ─────────────────────────────────────────────────────────────────────────────
# 🔐 SECURITY CONFIGURATION
# ─────────────────────────────────────────────────────────────────────────────
JWT_SECRET = os.getenv("JWT_SECRET")
if not JWT_SECRET:
    import secrets
    JWT_SECRET = secrets.token_hex(32)
    print("⚠️  JWT_SECRET env var not set — using a generated secret (sessions reset on restart)")

ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440          # 24-hour session window

# ─────────────────────────────────────────────────────────────────────────────
# ☁️  AWS BEDROCK CONFIGURATION
# ─────────────────────────────────────────────────────────────────────────────
BEDROCK_MODEL_ID = os.getenv("BEDROCK_MODEL_ID", "apac.amazon.nova-lite-v1:0")

# ─────────────────────────────────────────────────────────────────────────────
# �️  MONGODB CONFIGURATION
# ─────────────────────────────────────────────────────────────────────────────
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
MONGO_DB_NAME = os.getenv("MONGO_DB_NAME", "ai_code_reviewer")

RAG_CHUNK_SIZE   = int(os.getenv("RAG_CHUNK_SIZE", 500))
RAG_CHUNK_OVERLAP = int(os.getenv("RAG_CHUNK_OVERLAP", 50))
RAG_TOP_K        = int(os.getenv("RAG_TOP_K", 5))

# Global references — populated in startup event
mongo_client: Optional[AsyncIOMotorClient] = None
db = None
users_collection = None       # Collection: users
reviews_collection = None     # Collection: reviews
rag_collection = None         # Collection: rag_chunks

# ─────────────────────────────────────────────────────────────────────────────
# 🛡️  RATE LIMITING
# ─────────────────────────────────────────────────────────────────────────────
from fastapi.responses import JSONResponse

limiter = Limiter(key_func=get_remote_address)

app = FastAPI(title="AI DevOps Code Reviewer Hub")
app.state.limiter = limiter


async def _rate_limit_handler(request: Request, exc: RateLimitExceeded):
    """Return a structured JSON 429 with Retry-After so the frontend can display it."""
    retry_after = getattr(exc, "retry_after", 60)
    return JSONResponse(
        status_code=429,
        content={
            "error": "rate_limit_exceeded",
            "detail": f"Too many requests. Please wait {retry_after}s before retrying.",
            "retryAfter": retry_after,
        },
        headers={"Retry-After": str(retry_after)},
    )


app.add_exception_handler(RateLimitExceeded, _rate_limit_handler)

# ─────────────────────────────────────────────────────────────────────────────
# 🌐 CORS
# ─────────────────────────────────────────────────────────────────────────────
_ALLOWED_ORIGINS = [o.strip() for o in os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://localhost:4173",
).split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Retry-After", "X-RateLimit-Limit", "X-RateLimit-Remaining", "X-RateLimit-Reset"],
)


# ─────────────────────────────────────────────────────────────────────────────
# 🚀 STARTUP / SHUTDOWN — MongoDB connection lifecycle
# ─────────────────────────────────────────────────────────────────────────────
@app.on_event("startup")
async def startup_db():
    """Connect to MongoDB and create indexes on startup."""
    global mongo_client, db, users_collection, reviews_collection, rag_collection

    try:
        mongo_client = AsyncIOMotorClient(MONGO_URI, serverSelectionTimeoutMS=5000)
        # Ping to confirm connection
        await mongo_client.admin.command("ping")
        print(f"✅ MongoDB connected → {MONGO_URI} / database: {MONGO_DB_NAME}")
    except Exception as e:
        print(f"⚠️  MongoDB connection failed: {e}")
        print("   Running with in-memory fallback — data will NOT persist.")
        mongo_client = None

    if mongo_client:
        db = mongo_client[MONGO_DB_NAME]

        # ── Collection: users ────────────────────────────────────────────────
        users_collection = db["users"]
        await users_collection.create_indexes([
            IndexModel([("email", ASCENDING)], unique=True, name="email_unique_idx")
        ])

        # ── Collection: reviews ──────────────────────────────────────────────
        reviews_collection = db["reviews"]
        await reviews_collection.create_indexes([
            IndexModel([("userEmail", ASCENDING)], name="reviews_user_idx"),
            IndexModel([("userEmail", ASCENDING), ("createdAt", ASCENDING)],
                       name="reviews_user_time_idx"),
        ])

        # ── Collection: rag_chunks ───────────────────────────────────────────
        rag_collection = db["rag_chunks"]
        await rag_collection.create_indexes([
            IndexModel([("userEmail", ASCENDING), ("sessionId", ASCENDING)],
                       name="rag_session_idx"),
        ])
        print("✅ MongoDB indexes verified (users.email, reviews.userEmail, rag_chunks)")


@app.on_event("shutdown")
async def shutdown_db():
    """Close MongoDB connection gracefully on shutdown."""
    global mongo_client
    if mongo_client:
        mongo_client.close()
        print("🔌 MongoDB connection closed.")


# ─────────────────────────────────────────────────────────────────────────────
# 🔪 RAG CHUNKING UTILITIES
# ─────────────────────────────────────────────────────────────────────────────

def chunk_text(text: str, chunk_size: int = RAG_CHUNK_SIZE,
               overlap: int = RAG_CHUNK_OVERLAP) -> List[str]:
    """Split text into overlapping chunks by word boundaries."""
    words = text.split()
    chunks, i = [], 0
    while i < len(words):
        chunk = " ".join(words[i: i + chunk_size])
        chunks.append(chunk)
        i += chunk_size - overlap
    return chunks


def get_embedding(text: str) -> List[float]:
    """
    Keyword-hash pseudo-embedding (256-dim) using SHA-256.
    All unique words are counted so longer chunks are fully represented.
    Used for chunk retrieval since Bedrock Titan Embed is unavailable in ap-south-1.
    """
    import hashlib
    words = text.lower().split()
    vec = [0.0] * 256
    for word in words:                       # no word-count cap — use full chunk
        # strip punctuation so "error," and "error" hash identically
        word = word.strip(".,;:!?()[]{}\"'`")
        if not word:
            continue
        h = int(hashlib.sha256(word.encode()).hexdigest(), 16)
        vec[h % 256] += 1.0
    magnitude = sum(x * x for x in vec) ** 0.5
    if magnitude > 0:
        vec = [x / magnitude for x in vec]
    return vec


def cosine_similarity(a: List[float], b: List[float]) -> float:
    """Dot-product cosine similarity."""
    return sum(x * y for x, y in zip(a, b))


# ─────────────────────────────────────────────────────────────────────────────
# 🗄️  IN-MEMORY FALLBACK (used only when MongoDB is unavailable)
# ─────────────────────────────────────────────────────────────────────────────
USER_DB: Dict[str, dict] = {}


# ─────────────────────────────────────────────────────────────────────────────
# 📋 PYDANTIC REQUEST / RESPONSE SCHEMAS
# ─────────────────────────────────────────────────────────────────────────────
class UserAuthSchema(BaseModel):
    email: EmailStr
    password: str
    fullName: Optional[str] = None
    role: Optional[str] = None

class ProfileUpdateSchema(BaseModel):
    fullName: str
    company: str
    role: str


# ─────────────────────────────────────────────────────────────────────────────
# ☁️  AWS BEDROCK CLIENT  (ap-south-1 only)
# ─────────────────────────────────────────────────────────────────────────────
AWS_REGION     = os.getenv("AWS_DEFAULT_REGION", "ap-south-1")
AWS_ACCESS_KEY = os.getenv("AWS_ACCESS_KEY_ID")
AWS_SECRET_KEY = os.getenv("AWS_SECRET_ACCESS_KEY")

_boto_kwargs = {}
if AWS_ACCESS_KEY and AWS_SECRET_KEY:
    _boto_kwargs = {
        "aws_access_key_id":     AWS_ACCESS_KEY,
        "aws_secret_access_key": AWS_SECRET_KEY,
    }

bedrock_client = None
try:
    bedrock_client = boto3.client(
        service_name="bedrock-runtime",
        region_name=AWS_REGION,
        **_boto_kwargs,
    )
    print(f"✅ AWS Bedrock client initialized ({AWS_REGION})")
except Exception as e:
    print(f"⚠️  AWS Bedrock init warning: {e}")


# ─────────────────────────────────────────────────────────────────────────────
# 🔑 CRYPTOGRAPHIC UTILITIES
# ─────────────────────────────────────────────────────────────────────────────
def hash_password(password: str) -> str:
    """Hash a plaintext password with bcrypt (cost factor 12)."""
    pwd_bytes = password.encode("utf-8")
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(pwd_bytes, salt).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    """Constant-time bcrypt comparison — prevents timing attacks."""
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))


def generate_token(email: str) -> str:
    """Issue a signed HS256 JWT valid for 24 hours."""
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    return jwt.encode({"sub": email, "exp": expire}, JWT_SECRET, algorithm=ALGORITHM)


def verify_current_user(request: Request) -> str:
    """FastAPI dependency — validates Bearer JWT on every protected route."""
    auth_header = request.headers.get("Authorization")
    if not auth_header:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED,
                            detail="Missing authorization header.")
    if not auth_header.startswith("Bearer "):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED,
                            detail="Invalid header format. Use 'Bearer <token>'.")
    try:
        token = auth_header.split(" ")[1]
        if token.count(".") != 2:
            raise HTTPException(status.HTTP_401_UNAUTHORIZED,
                                detail="Invalid JWT format (must have 3 segments).")
        payload = jwt.decode(token, JWT_SECRET, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if not email:
            raise HTTPException(status.HTTP_401_UNAUTHORIZED,
                                detail="Token missing 'sub' claim.")
        return email
    except jwt.ExpiredSignatureError:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED,
                            detail="Session expired. Please login again.")
    except jwt.InvalidTokenError as e:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED,
                            detail=f"Invalid token: {e}")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED,
                            detail=f"Token validation failed: {e}")


# ─────────────────────────────────────────────────────────────────────────────
# 🧹 JSON PARSING UTILITIES
# ─────────────────────────────────────────────────────────────────────────────
def clean_json_string(raw: str) -> str:
    """Strip markdown fences and trailing commas from raw LLM output."""
    text = raw.strip()
    if text.startswith("```json"):
        text = text.split("```json")[1].split("```")[0].strip()
    elif text.startswith("```"):
        text = text.split("```")[1].split("```")[0].strip()
    text = re.sub(r",\s*([\]}])", r"\1", text)
    return text


# ─────────────────────────────────────────────────────────────────────────────
# 🗄️  DATABASE HELPER FUNCTIONS
#     All DB operations go through these helpers.
#     If MongoDB is available → use it.
#     Otherwise → fall back to in-memory USER_DB dict.
# ─────────────────────────────────────────────────────────────────────────────

async def db_get_user(email: str) -> Optional[dict]:
    """Fetch a user document by email."""
    if users_collection is not None:
        return await users_collection.find_one({"email": email}, {"_id": 0})
    return USER_DB.get(email)


async def db_create_user(user_doc: dict) -> None:
    """Insert a new user document."""
    if users_collection is not None:
        await users_collection.insert_one(user_doc)
    else:
        USER_DB[user_doc["email"]] = user_doc


async def db_update_user(email: str, fields: dict) -> None:
    """Update mutable profile fields for a user."""
    if users_collection is not None:
        await users_collection.update_one({"email": email}, {"$set": fields})
    else:
        if email in USER_DB:
            USER_DB[email].update(fields)


async def db_save_review(review_doc: dict) -> None:
    """Persist a completed review document to the reviews collection."""
    if reviews_collection is not None:
        await reviews_collection.insert_one(review_doc)
    # In-memory fallback: reviews are stored only in browser localStorage


async def db_get_reviews(email: str) -> list:
    """Return all reviews for a user, newest first."""
    if reviews_collection is not None:
        cursor = reviews_collection.find(
            {"userEmail": email},
            {"_id": 0}
        ).sort("createdAt", -1)
        return await cursor.to_list(length=100)
    return []


async def db_save_chunks(docs: list) -> None:
    """Bulk-insert RAG chunk documents."""
    if rag_collection is not None:
        await rag_collection.insert_many(docs)


async def db_get_chunks(email: str, session_id: str) -> list:
    """Return all chunks for a RAG session."""
    if rag_collection is not None:
        cursor = rag_collection.find(
            {"userEmail": email, "sessionId": session_id},
            {"_id": 0}
        )
        return await cursor.to_list(length=2000)
    return []


async def db_delete_chunks(email: str, session_id: str) -> None:
    """Remove all chunks for a RAG session."""
    if rag_collection is not None:
        await rag_collection.delete_many({"userEmail": email, "sessionId": session_id})


# ─────────────────────────────────────────────────────────────────────────────
# 📝 PROMPT ENGINEERING
# ─────────────────────────────────────────────────────────────────────────────

# Per-technology evaluation profiles.
# Each entry drives the dimensions, checklist, best-practice categories, and
# quality indicators that are injected into the prompt — nothing is hardcoded
# in the prompt template itself.
_FILE_TYPE_PROFILES: Dict[str, dict] = {
    "Dockerfile Container Layout": {
        "role": "Docker container security and image-build specialist",
        "dimensions": [
            "Security Vulnerabilities (running as root, exposed secrets in ENV/ARG, "
            "use of :latest tags, unnecessary capabilities, missing USER directive)",
            "Image Efficiency (layer count, cache invalidation order, multi-stage builds, "
            ".dockerignore usage, image size bloat)",
            "Base Image Hygiene (pinned digest vs floating tag, official vs community image, "
            "known CVEs in base layer)",
            "Runtime Safety (read-only filesystem, dropped capabilities, health-check presence, "
            "signal handling with ENTRYPOINT vs CMD)",
            "Build Reproducibility (deterministic package versions, no curl-pipe-bash, "
            "locked dependency files copied before source)",
        ],
        "checklist": [
            "Non-root USER defined",
            "Base image pinned to a specific digest or version tag",
            "Multi-stage build used to minimise final image",
            "HEALTHCHECK instruction present",
            "No secrets or credentials in ENV / ARG / RUN layers",
            "Unnecessary packages removed in the same RUN layer",
        ],
        "best_practice_categories": [
            "IMAGE_SECURITY", "LAYER_OPTIMIZATION", "BASE_IMAGE",
            "RUNTIME_HARDENING", "BUILD_REPRODUCIBILITY",
        ],
        "quality_indicators": [
            "Pinned Base Image", "Multi-Stage Build", "Minimal Layer Count",
            "HEALTHCHECK Present", "Non-Root Execution",
        ],
    },
    "Terraform HCL State Script": {
        "role": "Terraform infrastructure-as-code and cloud security expert",
        "dimensions": [
            "Security Vulnerabilities (hardcoded credentials, overly permissive IAM policies, "
            "public S3 buckets, unencrypted storage, open security groups 0.0.0.0/0)",
            "State Management (remote backend configured, state locking enabled, "
            "sensitive outputs marked, state encryption at rest)",
            "Resource Configuration (missing tags, no lifecycle rules, hardcoded AMI IDs, "
            "missing depends_on for implicit dependencies)",
            "Module & DRY Practices (repeated resource blocks, missing variable validation, "
            "no module reuse, magic numbers instead of locals/variables)",
            "Cost & Performance (over-provisioned instance types, missing auto-scaling, "
            "no spot/preemptible usage where appropriate)",
        ],
        "checklist": [
            "Remote backend with state locking configured",
            "No hardcoded credentials or access keys",
            "All resources tagged with environment, owner, and project",
            "Sensitive outputs marked as sensitive = true",
            "Security groups restrict ingress to known CIDR ranges",
            "Storage resources encrypted at rest",
        ],
        "best_practice_categories": [
            "IAM_SECURITY", "STATE_MANAGEMENT", "RESOURCE_TAGGING",
            "NETWORK_SECURITY", "COST_OPTIMIZATION",
        ],
        "quality_indicators": [
            "Remote State Backend", "Variable Validation", "Resource Tagging",
            "No Hardcoded Values", "Module Reuse",
        ],
    },
    "Jenkins CI/CD Pipeline Script": {
        "role": "Jenkins pipeline security and CI/CD reliability engineer",
        "dimensions": [
            "Credential Security (credentials stored in Jenkins Credentials Store, "
            "no plaintext secrets in environment blocks, masked in logs)",
            "Pipeline Reliability (proper error handling with try/catch, "
            "post { always/failure } blocks, timeout and retry directives)",
            "Agent & Resource Management (specific agent labels vs 'any', "
            "workspace cleanup, Docker agent usage, resource limits)",
            "Stage Design (parallel stages where applicable, meaningful stage names, "
            "skipping redundant steps on unchanged paths)",
            "Artifact & Test Reporting (archiveArtifacts, junit/allure publishing, "
            "stash/unstash for cross-stage data, build fingerprinting)",
        ],
        "checklist": [
            "All secrets loaded via credentials() binding",
            "Timeout directive set at pipeline or stage level",
            "post { failure } notification block present",
            "Workspace cleaned up after build",
            "Agent label specified (not bare 'any')",
            "Test results published with junit or equivalent",
        ],
        "best_practice_categories": [
            "CREDENTIAL_MANAGEMENT", "PIPELINE_RELIABILITY", "AGENT_CONFIGURATION",
            "STAGE_DESIGN", "ARTIFACT_MANAGEMENT",
        ],
        "quality_indicators": [
            "Credentials Binding Used", "Timeout Configured", "Failure Notifications",
            "Parallel Stages", "Test Result Publishing",
        ],
    },
    "Ansible Automation Playbook YAML": {
        "role": "Ansible automation and configuration-management security specialist",
        "dimensions": [
            "Security Vulnerabilities (no_log on sensitive tasks, vault-encrypted secrets, "
            "avoid shell/command modules when Ansible modules exist, privilege escalation scope)",
            "Idempotency (tasks produce the same result on repeated runs, "
            "state: present/absent used correctly, avoid raw shell commands that aren't idempotent)",
            "Role & Task Structure (tasks grouped into roles, handlers used for service restarts, "
            "tags applied for selective execution, meaningful task names)",
            "Variable Management (group_vars/host_vars structure, no hardcoded IPs or passwords, "
            "defaults defined in role defaults/main.yml)",
            "Error Handling & Reliability (ignore_errors used sparingly, failed_when conditions, "
            "block/rescue/always for critical sections, check mode compatibility)",
        ],
        "checklist": [
            "Sensitive tasks use no_log: true",
            "Secrets stored in Ansible Vault",
            "All tasks have descriptive name fields",
            "Handlers used for service restarts instead of direct tasks",
            "Playbook is idempotent (safe to run multiple times)",
            "become: yes scoped to only tasks that require it",
        ],
        "best_practice_categories": [
            "SECRET_MANAGEMENT", "IDEMPOTENCY", "ROLE_STRUCTURE",
            "VARIABLE_MANAGEMENT", "ERROR_HANDLING",
        ],
        "quality_indicators": [
            "Vault-Encrypted Secrets", "Idempotent Tasks", "Handler Usage",
            "Role-Based Structure", "Descriptive Task Names",
        ],
    },
    "AI Code Reviewer Manifest YAML": {
        "role": "Kubernetes / application manifest and cloud-native configuration expert",
        "dimensions": [
            "Security Vulnerabilities (missing securityContext, privileged containers, "
            "secrets in plain ConfigMaps, overly broad RBAC, missing network policies)",
            "Resource Management (CPU/memory requests and limits set, "
            "HorizontalPodAutoscaler configured, PodDisruptionBudget present)",
            "Reliability & Availability (liveness and readiness probes, "
            "multiple replicas, rolling update strategy, pod anti-affinity)",
            "Configuration Best Practices (environment-specific values via ConfigMap/Secret, "
            "image tags pinned, no latest tag, namespace isolation)",
            "Observability (labels for monitoring selectors, annotations for alerting, "
            "sidecar logging agents, structured log format)",
        ],
        "checklist": [
            "securityContext defined with runAsNonRoot: true",
            "CPU and memory requests/limits set on all containers",
            "Liveness and readiness probes configured",
            "Image tag pinned (no :latest)",
            "Secrets referenced from Secret objects, not ConfigMaps",
            "Replica count > 1 for high availability",
        ],
        "best_practice_categories": [
            "POD_SECURITY", "RESOURCE_MANAGEMENT", "AVAILABILITY",
            "CONFIGURATION_HYGIENE", "OBSERVABILITY",
        ],
        "quality_indicators": [
            "Security Context Set", "Resource Limits Defined", "Probes Configured",
            "Pinned Image Tags", "HA Replica Count",
        ],
    },
}

# Fallback profile for generic source-code files (Python, JS, Go, Java, etc.)
_DEFAULT_CODE_PROFILE: dict = {
    "role": "senior software engineer and application security reviewer",
    "dimensions": [
        "Security Vulnerabilities (injection flaws, insecure deserialization, "
        "hardcoded secrets, missing authentication/authorisation checks, "
        "unsafe use of eval/exec, path traversal)",
        "Linting & Syntax Standards (deprecated APIs, unused imports, "
        "style guide violations, missing type annotations where applicable)",
        "Performance & Optimization (N+1 queries, blocking I/O in async context, "
        "unnecessary object creation, missing caching, algorithmic complexity)",
        "Production Readiness (error handling, structured logging, "
        "environment-based configuration, graceful shutdown, observability hooks)",
        "Code Quality & Best Practices (SOLID principles, DRY, clear naming, "
        "function length, cyclomatic complexity, inline documentation)",
    ],
    "checklist": [
        "No secrets or credentials in source code",
        "All external inputs validated and sanitised",
        "Errors handled and logged with context",
        "Environment-specific config loaded from environment variables",
        "Functions have a single, clear responsibility",
        "Critical paths covered by tests or assertions",
    ],
    "best_practice_categories": [
        "SECURITY", "CODE_QUALITY", "PERFORMANCE",
        "ERROR_HANDLING", "DOCUMENTATION",
    ],
    "quality_indicators": [
        "Naming Conventions", "DRY Principle", "Single Responsibility",
        "Code Documentation", "Complexity Management",
    ],
}


def _sanitize(text: str, max_len: int = 500_000) -> str:
    """Strip control characters and truncate to prevent prompt injection."""
    import unicodedata
    cleaned = "".join(c for c in text if unicodedata.category(c) != "Cc" or c in "\n\t")
    return cleaned[:max_len]


def _get_profile(file_type: str) -> dict:
    """Return the evaluation profile that best matches the detected file type."""
    return _FILE_TYPE_PROFILES.get(file_type, _DEFAULT_CODE_PROFILE)


def _build_checklist_example(checklist: list) -> str:
    """Render checklist items as a JSON array fragment for the prompt schema."""
    items = ",\n      ".join(
        f'{{ "item": "{item}", "passed": true }}' for item in checklist
    )
    return f"[\n      {items}\n    ]"


def _build_quality_indicators_example(indicators: list) -> str:
    """Render quality indicator items as a JSON array fragment for the prompt schema."""
    items = ",\n      ".join(
        f'{{ "label": "{ind}", "passed": true, "note": "Assessed from the submitted code." }}'
        for ind in indicators
    )
    return f"[\n      {items}\n    ]"


def _build_best_practices_example(categories: list) -> str:
    """Render one example best-practice entry per category."""
    entries = []
    for cat in categories[:2]:
        entries.append(
            f'{{\n      "category": "{cat}",\n'
            f'      "practice": "Describe the specific practice for {cat}",\n'
            f'      "status": "VIOLATION",\n'
            f'      "impact": "HIGH",\n'
            f'      "recommendation": "Actionable fix for this {cat} issue."\n'
            f'    }}'
        )
    return "[\n    " + ",\n    ".join(entries) + "\n  ]"


def generate_system_prompt(file_type: str, code_content: str) -> str:
    """
    Build a fully dynamic, file-type-aware evaluation prompt for Amazon Nova Lite.

    The prompt adapts its auditor role, evaluation dimensions, production-readiness
    checklist, best-practice categories, and quality indicators based on the
    detected file type.  Nothing domain-specific is hardcoded in the template.
    """
    profile = _get_profile(file_type)

    dimensions_block = "\n".join(
        f"{i + 1}. {dim}" for i, dim in enumerate(profile["dimensions"])
    )
    checklist_example   = _build_checklist_example(profile["checklist"])
    indicators_example  = _build_quality_indicators_example(profile["quality_indicators"])
    best_practices_example = _build_best_practices_example(profile["best_practice_categories"])

    return f"""You are an advanced enterprise SaaS code auditor acting as a {profile["role"]}.
Your target artifact type is: {file_type}.

Analyze the submitted code across these FIVE evaluation dimensions specific to {file_type}:
{dimensions_block}

You MUST reply with a single valid JSON object. Escape all inner quotes within text fields properly using backslashes.
Do NOT include any text before or after the JSON object.

The output JSON structure MUST match this schema exactly:
{{
  "overallScore": 85,
  "riskScore": {{
    "score": 35,
    "level": "MEDIUM",
    "label": "Moderate Risk",
    "factors": ["Specific risk factor found in the submitted code", "Another concrete risk factor"]
  }},
  "productionReadiness": {{
    "score": 72,
    "status": "NEEDS_WORK",
    "checklist": {checklist_example}
  }},
  "codeQuality": {{
    "score": 78,
    "grade": "B",
    "indicators": {indicators_example}
  }},
  "bestPractices": {best_practices_example},
  "summary": "A concise executive summary of the audit findings for this {file_type}.",
  "metrics": {{ "security": 90, "standards": 85, "performance": 80 }},
  "issues": [
    {{
      "line": 12,
      "category": "{profile["best_practice_categories"][0]}",
      "severity": "CRITICAL",
      "errorType": "Descriptive error type relevant to {file_type}",
      "explanation": "Detailed explanation of the risk in context of {file_type}.",
      "originalCode": "the exact problematic line from the submitted code",
      "correctedCode": "the corrected version of that line"
    }}
  ]
}}

Scoring reference (apply consistently):
  Risk level    : 0-25=CRITICAL | 26-50=HIGH | 51-70=MEDIUM | 71-85=LOW | 86-100=SAFE
  Prod. status  : 0-40=NOT_READY | 41-65=NEEDS_WORK | 66-85=ALMOST_READY | 86-100=PRODUCTION_READY
  Quality grade : 0-49=F | 50-59=D | 60-69=C | 70-79=B | 80-89=A | 90-100=A+
  Practice status: PASSED | VIOLATION | WARNING
  Impact        : HIGH | MEDIUM | LOW

{file_type} source to audit:
---
{code_content}
---
"""


# ─────────────────────────────────────────────────────────────────────────────
# 🔐 AUTH ROUTES
# ─────────────────────────────────────────────────────────────────────────────

@app.post("/api/auth/signup")
@limiter.limit("5/minute;20/day")
async def signup(request: Request, user_data: UserAuthSchema):
    """
    Register a new user.
    MongoDB write: inserts one document into the 'users' collection.
    Document shape:
      { email, password(bcrypt), fullName, company, role, registeredAt }
    """
    # Check duplicate — queries users collection by email (unique index)
    existing = await db_get_user(user_data.email)
    if existing:
        raise HTTPException(status_code=400, detail="Account already registered.")

    if len(user_data.password.encode("utf-8")) > 72:
        raise HTTPException(status_code=400, detail="Password too long (max 72 bytes).")

    user_doc = {
        "email":       user_data.email,
        "password":    hash_password(user_data.password),   # bcrypt hash stored
        "fullName":    user_data.fullName.strip() if user_data.fullName and user_data.fullName.strip() else "Cloud Operator",
        "company":     "Independent Node",
        "role":        user_data.role if user_data.role else "DevOps Engineer",
        "registeredAt": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
    }
    await db_create_user(user_doc)          # → INSERT into users collection

    token = generate_token(user_data.email)
    return {"token": token, "email": user_data.email}


@app.post("/api/auth/login")
@limiter.limit("10/minute;50/day")
async def login(request: Request, user_data: UserAuthSchema):
    """
    Authenticate an existing user.
    MongoDB read: find_one on users collection by email.
    """
    if len(user_data.password.encode("utf-8")) > 72:
        raise HTTPException(status_code=400, detail="Password too long (max 72 bytes).")

    user = await db_get_user(user_data.email)   # → SELECT from users WHERE email=?
    if not user or not verify_password(user_data.password, user["password"]):
        raise HTTPException(status_code=400, detail="Invalid credentials.")

    token = generate_token(user_data.email)
    return {"token": token, "email": user_data.email}


# ─────────────────────────────────────────────────────────────────────────────
# 👤 PROFILE ROUTES
# ─────────────────────────────────────────────────────────────────────────────

@app.get("/api/auth/profile")
@limiter.limit("30/minute;200/day")
async def get_profile(request: Request,
                      current_user: str = Depends(verify_current_user)):
    """
    Fetch profile for the authenticated user.
    MongoDB read: find_one on users collection by email.
    """
    user_info = await db_get_user(current_user)  # → SELECT from users WHERE email=?
    if not user_info:
        raise HTTPException(status_code=404, detail="User not found.")
    return {
        "email":       current_user,
        "fullName":    user_info.get("fullName", "Cloud Operator"),
        "company":     user_info.get("company", "Independent Node"),
        "role":        user_info.get("role", "DevOps Engineer"),
        "registeredAt": user_info.get("registeredAt", ""),
    }


@app.post("/api/auth/profile")
@limiter.limit("15/minute;60/day")
async def update_profile(request: Request,
                         profile_data: ProfileUpdateSchema,
                         current_user: str = Depends(verify_current_user)):
    """
    Update mutable profile fields.
    MongoDB write: update_one on users collection — $set fullName, company, role.
    """
    user_info = await db_get_user(current_user)
    if not user_info:
        raise HTTPException(status_code=404, detail="User not found.")

    await db_update_user(current_user, {        # → UPDATE users SET ... WHERE email=?
        "fullName": profile_data.fullName,
        "company":  profile_data.company,
        "role":     profile_data.role,
    })
    return {"message": "Profile updated successfully."}


# ─────────────────────────────────────────────────────────────────────────────
# 📜 REVIEW HISTORY ROUTE (new — backed by MongoDB)
# ─────────────────────────────────────────────────────────────────────────────

@app.get("/api/reviews")
@limiter.limit("20/minute;100/day")
async def get_review_history(request: Request,
                             current_user: str = Depends(verify_current_user)):
    """
    Return all past reviews for the authenticated user.
    MongoDB read: find on reviews collection WHERE userEmail = current_user,
                  sorted by createdAt descending.
    """
    reviews = await db_get_reviews(current_user)
    return {"reviews": reviews}


@app.delete("/api/reviews/{review_id}")
@limiter.limit("20/minute;100/day")
async def delete_review(
    request: Request,
    review_id: str,
    current_user: str = Depends(verify_current_user),
):
    """
    Delete a single review document by reviewId for the authenticated user.
    MongoDB write: delete_one on reviews WHERE userEmail = current_user AND reviewId = review_id.
    """
    if reviews_collection is not None:
        result = await reviews_collection.delete_one(
            {"userEmail": current_user, "reviewId": review_id}
        )
        deleted = result.deleted_count > 0
    else:
        deleted = False          # in-memory fallback has no persistent reviews
    return {"deleted": deleted, "reviewId": review_id}


# ─────────────────────────────────────────────────────────────────────────────
# 🚀 CODE REVIEW ROUTE
# ─────────────────────────────────────────────────────────────────────────────

@app.post("/api/review")
@limiter.limit("10/minute;50/day")
async def review_file(
    request: Request,
    file: UploadFile = File(...),
    current_user: str = Depends(verify_current_user),
):
    """
    Upload a file → detect type → call Amazon Bedrock → return structured report.
    MongoDB write: after successful AI response, inserts one document into
                   the 'reviews' collection.
    Document shape:
      { userEmail, reviewId, fileName, fileType, overallScore, issueCount,
        createdAt, report: { ...full AI JSON... } }
    """
    filename = file.filename.lower()
    content_bytes = None

    # ── File type detection ──────────────────────────────────────────────────
    if "dockerfile" in filename:
        file_type = "Dockerfile Container Layout"
    elif filename.endswith(".tf"):
        file_type = "Terraform HCL State Script"
    elif "jenkinsfile" in filename:
        file_type = "Jenkins CI/CD Pipeline Script"
    elif filename.endswith((".yml", ".yaml")):
        content_bytes = await file.read()
        sample = content_bytes.decode("utf-8", errors="ignore").lower()
        file_type = (
            "Ansible Automation Playbook YAML"
            if ("hosts:" in sample or "tasks:" in sample)
            else "AI Code Reviewer Manifest YAML"
        )
    else:
        file_ext = filename.split(".")[-1] if "." in filename else "unknown"
        language_map = {
            "py": "Python Source Code",    "js": "JavaScript Source Code",
            "jsx": "React JSX Source Code","ts": "TypeScript Source Code",
            "tsx": "React TSX Source Code","go": "Go Lang Source Code",
            "java": "Java Source Code",    "cpp": "C++ Source Code",
            "c": "C Source Code",          "cs": "C# Source Code",
            "rb": "Ruby Source Code",      "php": "PHP Source Code",
            "html": "HTML Layout Document","css": "CSS Stylesheet",
        }
        file_type = language_map.get(
            file_ext, f"Generic Source Code (.{file_ext} extension variant)"
        )

    # ── Read file bytes ──────────────────────────────────────────────────────
    try:
        if content_bytes is None:
            content_bytes = await file.read()
        code_content = _sanitize(content_bytes.decode("utf-8"))
    except Exception:
        raise HTTPException(status_code=400,
                            detail="Cannot decode file — ensure it is UTF-8 text.")

    if len(code_content.split()) > 8000:
        raise HTTPException(status_code=413, detail="File too large — max ~8000 words.")

    # ── Build prompt ─────────────────────────────────────────────────────────
    prompt = generate_system_prompt(file_type, code_content)
    body_payload = json.dumps({
        "inferenceConfig": {"maxTokens": 6000, "temperature": 0.1},
        "messages": [{"role": "user", "content": [{"text": prompt}]}],
    })

    if not bedrock_client:
        raise HTTPException(status_code=503,
                            detail="AWS Bedrock not configured. Set AWS credentials.")

    # ── Call Amazon Bedrock ──────────────────────────────────────────────────
    try:
        response = bedrock_client.invoke_model(
            body=body_payload,
            modelId=BEDROCK_MODEL_ID,
            accept="application/json",
            contentType="application/json",
        )
        response_body = json.loads(response["body"].read().decode("utf-8"))
        raw_text = response_body["output"]["message"]["content"][0]["text"].strip()

        cleaned = clean_json_string(raw_text)
        parsed = json.loads(cleaned)

        # Safety defaults — prevent frontend crashes on missing keys
        parsed.setdefault("overallScore", 0)
        parsed.setdefault("summary", "No summary available.")
        parsed.setdefault("metrics", {"security": 0, "standards": 0, "performance": 0})
        parsed.setdefault("issues", [])
        parsed.setdefault("riskScore", None)
        parsed.setdefault("productionReadiness", None)
        parsed.setdefault("codeQuality", None)
        parsed.setdefault("bestPractices", [])

        # ── Persist review to MongoDB reviews collection ─────────────────────
        review_doc = {
            "userEmail":   current_user,
            "reviewId":    str(int(datetime.now(timezone.utc).timestamp() * 1000)),
            "fileName":    file.filename,
            "fileType":    _tab_key_from_file_type(file_type),
            "overallScore": parsed.get("overallScore", 0),
            "issueCount":  len(parsed.get("issues", [])),
            "createdAt":   datetime.now(timezone.utc),
            "report":      parsed,          # full AI JSON embedded as sub-document
        }
        await db_save_review(review_doc)    # → INSERT into reviews collection

        return parsed

    except Exception as e:
        raise HTTPException(status_code=500,
                            detail=f"Bedrock processing failure: {e}")


def _tab_key_from_file_type(file_type: str) -> str:
    """Map verbose file_type string back to the short tab key used by the frontend."""
    mapping = {
        "Dockerfile Container Layout":       "docker",
        "Terraform HCL State Script":        "terraform",
        "Jenkins CI/CD Pipeline Script":     "jenkins",
        "Ansible Automation Playbook YAML":  "ansible",
        "AI Code Reviewer Manifest YAML":    "yaml",
    }
    for key, val in mapping.items():
        if key == file_type:
            return val
    return "code"


# ─────────────────────────────────────────────────────────────────────────────
# 🗂️  RAG ROUTES
# ─────────────────────────────────────────────────────────────────────────────

class RagIndexRequest(BaseModel):
    sessionId: str
    content: str          # raw file text sent from frontend
    fileName: str


class RagChatRequest(BaseModel):
    sessionId: str
    question: str


@app.post("/api/rag/index")
@limiter.limit("10/minute;30/day")
async def rag_index(
    request: Request,
    body: RagIndexRequest,
    current_user: str = Depends(verify_current_user),
):
    """
    Chunk the uploaded file text, embed each chunk via Bedrock Titan,
    and store chunks + vectors in MongoDB rag_chunks collection.
    """
    # Clear any previous session chunks first
    await db_delete_chunks(current_user, body.sessionId)

    content = _sanitize(body.content, max_len=200_000)
    if not content.strip():
        raise HTTPException(400, "No content to index.")

    chunks = chunk_text(content)

    docs = []
    for idx, chunk in enumerate(chunks):
        embedding = get_embedding(chunk)
        docs.append({
            "userEmail": current_user,
            "sessionId": body.sessionId,
            "fileName":  body.fileName,
            "chunkIndex": idx,
            "text":      chunk,
            "embedding": embedding,
            "createdAt": datetime.now(timezone.utc),
        })

    await db_save_chunks(docs)
    return {"indexed": len(docs), "sessionId": body.sessionId}


@app.post("/api/rag/chat")
@limiter.limit("15/minute;100/day")
async def rag_chat(
    request: Request,
    body: RagChatRequest,
    current_user: str = Depends(verify_current_user),
):
    """
    Embed the question, retrieve top-K similar chunks from MongoDB,
    then send them + the question to Nova Lite for a grounded answer.
    """
    all_chunks = await db_get_chunks(current_user, body.sessionId)
    if not all_chunks:
        raise HTTPException(404, "No indexed content found. Upload and index a file first.")

    question = _sanitize(body.question, max_len=1000)
    if not question.strip():
        raise HTTPException(400, "Question cannot be empty.")

    q_vec = get_embedding(question)

    # Score every chunk and pick top-K
    scored = [
        (cosine_similarity(q_vec, c["embedding"]), c["text"])
        for c in all_chunks
    ]
    scored.sort(key=lambda x: x[0], reverse=True)
    top_chunks = [text for _, text in scored[:RAG_TOP_K]]

    context = "\n\n---\n\n".join(top_chunks)
    prompt = (
        f"You are a code assistant. Answer the question using ONLY the context below.\n\n"
        f"CONTEXT:\n{context}\n\nQUESTION: {question}\n\nANSWER:"
    )

    body_payload = json.dumps({
        "inferenceConfig": {"maxTokens": 1024, "temperature": 0.2},
        "messages": [{"role": "user", "content": [{"text": prompt}]}],
    })

    if not bedrock_client:
        raise HTTPException(503, "Bedrock not configured.")

    try:
        resp = bedrock_client.invoke_model(
            body=body_payload,
            modelId=BEDROCK_MODEL_ID,
            accept="application/json",
            contentType="application/json",
        )
        raw = json.loads(resp["body"].read().decode())
        answer = raw["output"]["message"]["content"][0]["text"].strip()
        return {"answer": answer, "chunksUsed": len(top_chunks)}
    except Exception as e:
        raise HTTPException(500, f"Bedrock error: {e}")


@app.delete("/api/rag/session/{session_id}")
@limiter.limit("20/minute;100/day")
async def rag_delete_session(
    request: Request,
    session_id: str,
    current_user: str = Depends(verify_current_user),
):
    """
    Delete all chunks for a RAG session owned by the current user.
    Called when the user clicks 'New File' to clean up stale MongoDB data.
    """
    await db_delete_chunks(current_user, session_id)
    return {"deleted": True, "sessionId": session_id}


# ─────────────────────────────────────────────────────────────────────────────
# 🔄 CODE CONVERTER ROUTE
# ─────────────────────────────────────────────────────────────────────────────

class ConvertRequest(BaseModel):
    code: str
    sourceLang: str
    targetLang: str

    def clean(self) -> "ConvertRequest":
        allowed_langs = {
            "Python", "JavaScript", "TypeScript", "Java", "Go",
            "C++", "C#", "Rust", "PHP", "Ruby",
        }
        if self.sourceLang not in allowed_langs or self.targetLang not in allowed_langs:
            raise ValueError(f"Language must be one of: {', '.join(sorted(allowed_langs))}")
        # ── Prevent pointless same-language conversions ──────────────────────
        if self.sourceLang == self.targetLang:
            raise ValueError("Source and target language must be different.")
        return self


@app.post("/api/convert")
@limiter.limit("10/minute;40/day")
async def convert_code(
    request: Request,
    body: ConvertRequest,
    current_user: str = Depends(verify_current_user),
):
    """
    Convert code from sourceLang to targetLang using Amazon Nova Lite.
    Returns { convertedCode, explanation }.
    """
    if not bedrock_client:
        raise HTTPException(503, "Bedrock not configured.")

    try:
        body.clean()
    except ValueError as e:
        raise HTTPException(400, str(e))

    code = _sanitize(body.code, max_len=50_000)
    if not code.strip():
        raise HTTPException(400, "Source code cannot be empty.")

    prompt = (
        f"You are an expert polyglot programmer. Convert the following "
        f"{body.sourceLang} code to {body.targetLang}.\n"
        f"Reply with a JSON object with exactly two keys:\n"
        f'  "convertedCode": the full converted code as a string,\n'
        f'  "explanation": a brief explanation of key changes made.\n'
        f"Do NOT include any text outside the JSON object.\n\n"
        f"SOURCE ({body.sourceLang}):\n```\n{code}\n```"
    )

    body_payload = json.dumps({
        "inferenceConfig": {"maxTokens": 4096, "temperature": 0.1},
        "messages": [{"role": "user", "content": [{"text": prompt}]}],
    })

    try:
        resp = bedrock_client.invoke_model(
            body=body_payload,
            modelId=BEDROCK_MODEL_ID,
            accept="application/json",
            contentType="application/json",
        )
        raw_text = json.loads(resp["body"].read().decode())["output"]["message"]["content"][0]["text"]
        parsed = json.loads(clean_json_string(raw_text))
        return {
            "convertedCode": parsed.get("convertedCode", ""),
            "explanation":   parsed.get("explanation", ""),
        }
    except Exception as e:
        raise HTTPException(500, f"Conversion failed: {e}")


@app.post("/api/convert/file")
@limiter.limit("10/minute;40/day")
async def convert_file(
    request: Request,
    file: UploadFile = File(...),
    sourceLang: str = "Python",
    targetLang: str = "JavaScript",
    current_user: str = Depends(verify_current_user),
):
    """Upload a source file and convert it to targetLang via Nova Lite."""
    try:
        raw = await file.read()
        code_text = raw.decode("utf-8")
    except Exception:
        raise HTTPException(400, "Cannot decode file — ensure it is UTF-8 text.")

    body = ConvertRequest(code=code_text, sourceLang=sourceLang, targetLang=targetLang)
    # Reuse the same handler logic via internal call
    return await convert_code(request, body, current_user)


# ─────────────────────────────────────────────────────────────────────────────
# 🔑 ADMIN CONFIGURATION
# ─────────────────────────────────────────────────────────────────────────────
ADMIN_EMAIL    = os.getenv("ADMIN_EMAIL", "admin@codereview.dev")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD")          # must be set in .env — no default

ADMIN_TOKEN_EXPIRE_MINUTES = 480   # 8-hour admin session

def generate_admin_token(email: str) -> str:
    """Issue a signed HS256 JWT for admin with role claim."""
    expire = datetime.now(timezone.utc) + timedelta(minutes=ADMIN_TOKEN_EXPIRE_MINUTES)
    return jwt.encode(
        {"sub": email, "role": "admin", "exp": expire},
        JWT_SECRET, algorithm=ALGORITHM,
    )

def verify_admin_user(request: Request) -> str:
    """FastAPI dependency — validates Bearer JWT AND checks role == admin."""
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="Missing or invalid authorization header.")
    try:
        token = auth_header.split(" ")[1]
        payload = jwt.decode(token, JWT_SECRET, algorithms=[ALGORITHM])
        if payload.get("role") != "admin":
            raise HTTPException(status.HTTP_403_FORBIDDEN, detail="Admin access required.")
        email: str = payload.get("sub")
        if not email:
            raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="Token missing sub claim.")
        return email
    except jwt.ExpiredSignatureError:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="Admin session expired.")
    except jwt.InvalidTokenError as e:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail=f"Invalid token: {e}")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail=f"Token validation failed: {e}")


# ─────────────────────────────────────────────────────────────────────────────
# 🔐 ADMIN AUTH ROUTE
# ─────────────────────────────────────────────────────────────────────────────

class AdminLoginSchema(BaseModel):
    email: EmailStr
    password: str

@app.post("/api/admin/login")
@limiter.limit("5/minute;20/day")
async def admin_login(request: Request, body: AdminLoginSchema):
    """
    Admin-only login. Credentials are env-var driven — not stored in MongoDB.
    Returns a JWT with role=admin that is required for all /api/admin/* routes.
    """
    if not ADMIN_PASSWORD:
        raise HTTPException(503, detail="Admin access is not configured on this server.")

    if body.email != ADMIN_EMAIL or body.password != ADMIN_PASSWORD:
        raise HTTPException(401, detail="Invalid admin credentials.")

    token = generate_admin_token(body.email)
    return {"token": token, "email": body.email, "role": "admin"}


# ─────────────────────────────────────────────────────────────────────────────
# 📊 ADMIN ANALYTICS ROUTES
# ─────────────────────────────────────────────────────────────────────────────

@app.get("/api/admin/stats")
@limiter.limit("30/minute")
async def admin_stats(
    request: Request,
    _admin: str = Depends(verify_admin_user),
):
    """
    Platform-wide aggregate statistics.
    Returns: totalUsers, totalReviews, totalBugsCaught, activeToday, reviewsByType,
             avgScore, recentSignups (last 7 days), scoreDistribution.
    """
    if users_collection is None or reviews_collection is None:
        raise HTTPException(503, "Database not available.")

    total_users   = await users_collection.count_documents({})
    total_reviews = await reviews_collection.count_documents({})

    # Bugs caught = sum of issueCount across all reviews
    pipeline_bugs = [{"$group": {"_id": None, "total": {"$sum": "$issueCount"}}}]
    bugs_result = await reviews_collection.aggregate(pipeline_bugs).to_list(1)
    total_bugs = bugs_result[0]["total"] if bugs_result else 0

    # Reviews by file type
    pipeline_type = [{"$group": {"_id": "$fileType", "count": {"$sum": 1}}}]
    type_result = await reviews_collection.aggregate(pipeline_type).to_list(20)
    reviews_by_type = {r["_id"]: r["count"] for r in type_result}

    # Average overall score
    pipeline_score = [{"$group": {"_id": None, "avg": {"$avg": "$overallScore"}}}]
    score_result = await reviews_collection.aggregate(pipeline_score).to_list(1)
    avg_score = round(score_result[0]["avg"], 1) if score_result else 0

    # Active today (users who submitted a review today UTC)
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    active_today = await reviews_collection.distinct("userEmail", {"createdAt": {"$gte": today_start}})

    # Signups per day for the last 7 days
    seven_days_ago = datetime.now(timezone.utc) - timedelta(days=7)
    pipeline_signups = [
        {"$match": {"registeredAt": {"$gte": seven_days_ago.strftime("%Y-%m-%d")}}},
        {"$group": {"_id": "$registeredAt", "count": {"$sum": 1}}},
        {"$sort": {"_id": 1}},
    ]
    signup_result = await users_collection.aggregate(pipeline_signups).to_list(7)
    recent_signups = [{"date": r["_id"], "count": r["count"]} for r in signup_result]

    # Score distribution buckets
    pipeline_dist = [
        {"$bucket": {
            "groupBy": "$overallScore",
            "boundaries": [0, 20, 40, 60, 80, 101],
            "default": "Other",
            "output": {"count": {"$sum": 1}},
        }}
    ]
    dist_result = await reviews_collection.aggregate(pipeline_dist).to_list(10)
    score_dist = [{"range": f"{r['_id']}–{r['_id']+19}", "count": r["count"]}
                  for r in dist_result if isinstance(r["_id"], int)]

    return {
        "totalUsers":     total_users,
        "totalReviews":   total_reviews,
        "totalBugsCaught": total_bugs,
        "activeToday":    len(active_today),
        "reviewsByType":  reviews_by_type,
        "avgScore":       avg_score,
        "recentSignups":  recent_signups,
        "scoreDistribution": score_dist,
    }


@app.get("/api/admin/users")
@limiter.limit("20/minute")
async def admin_list_users(
    request: Request,
    page: int = 1,
    limit: int = 20,
    search: str = "",
    _admin: str = Depends(verify_admin_user),
):
    """
    Paginated user list with optional email search.
    Each user includes: email, fullName, role, company, registeredAt, reviewCount.
    """
    if users_collection is None:
        raise HTTPException(503, "Database not available.")

    skip = (page - 1) * limit
    query: dict = {}
    if search:
        query["email"] = {"$regex": search, "$options": "i"}

    cursor = users_collection.find(query, {"_id": 0, "password": 0}).skip(skip).limit(limit)
    users = await cursor.to_list(length=limit)
    total = await users_collection.count_documents(query)

    # Attach review count per user
    if reviews_collection is not None and users:
        emails = [u["email"] for u in users]
        pipeline = [
            {"$match": {"userEmail": {"$in": emails}}},
            {"$group": {"_id": "$userEmail", "count": {"$sum": 1}}},
        ]
        counts = {r["_id"]: r["count"] for r in await reviews_collection.aggregate(pipeline).to_list(len(emails))}
        for u in users:
            u["reviewCount"] = counts.get(u["email"], 0)

    return {"users": users, "total": total, "page": page, "pages": -(-total // limit)}


@app.get("/api/admin/reviews")
@limiter.limit("20/minute")
async def admin_list_reviews(
    request: Request,
    page: int = 1,
    limit: int = 20,
    email: str = "",
    _admin: str = Depends(verify_admin_user),
):
    """
    Paginated review list, optionally filtered by user email.
    Strips the full report blob to keep response size small.
    """
    if reviews_collection is None:
        raise HTTPException(503, "Database not available.")

    skip = (page - 1) * limit
    query: dict = {}
    if email:
        query["userEmail"] = {"$regex": email, "$options": "i"}

    cursor = reviews_collection.find(
        query,
        {"_id": 0, "report": 0},   # exclude heavy report blob
    ).sort("createdAt", -1).skip(skip).limit(limit)

    reviews = await cursor.to_list(length=limit)
    total   = await reviews_collection.count_documents(query)

    # Serialise datetime fields to ISO strings
    for r in reviews:
        if isinstance(r.get("createdAt"), datetime):
            r["createdAt"] = r["createdAt"].isoformat()

    return {"reviews": reviews, "total": total, "page": page, "pages": -(-total // limit)}


@app.delete("/api/admin/users/{email}")
@limiter.limit("10/minute")
async def admin_delete_user(
    request: Request,
    email: str,
    _admin: str = Depends(verify_admin_user),
):
    """Hard-delete a user and all their associated reviews and RAG chunks."""
    if users_collection is None:
        raise HTTPException(503, "Database not available.")
    if email == ADMIN_EMAIL:
        raise HTTPException(400, "Cannot delete the admin account.")

    await users_collection.delete_one({"email": email})
    if reviews_collection is not None:
        await reviews_collection.delete_many({"userEmail": email})
    if rag_collection is not None:
        await rag_collection.delete_many({"userEmail": email})

    return {"deleted": True, "email": email}
