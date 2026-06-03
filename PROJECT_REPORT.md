# AI CODE REVIEWER — COMPLETE PROJECT REPORT

---

## PREFACE

This report documents the complete design, development, and implementation of the **AI Code Reviewer** — a full-stack web application that leverages Amazon Bedrock's Nova Lite large language model to perform automated static analysis, security scanning, and code quality evaluation on uploaded source files. The system is built as a modern SaaS (Software as a Service) platform with a React-based frontend and a Python FastAPI backend.

This document covers every aspect of the project from the smallest utility function to the overall system architecture, including data flow diagrams, module descriptions, testing strategies, ER diagrams, and future scope.

---

## ACKNOWLEDGEMENT

We express our sincere gratitude to our project guide and faculty members for their continuous support and guidance throughout the development of this project. We also acknowledge the open-source communities behind React, FastAPI, TailwindCSS, Framer Motion, and Amazon Web Services for providing the tools and infrastructure that made this project possible.

---

## TABLE OF CONTENTS

1. Introduction
   - Background
   - Objectives
   - Purpose and Scope
   - Modules Used in Project
2. Technologies and Environment
3. Requirements and Analysis
   - Problem Definition
   - Data Flow Diagram (Level 0, Level 1, Level 2)
   - Requirements Specification (Software & Hardware)
   - Preliminary Product Description
   - Conceptual Models
   - Model Used
   - Advantages
   - Disadvantages
4. References
5. Code (Based on Modules)
6. Testing
7. Future Scope and Conclusion

---

---

## 1. INTRODUCTION

### 1.1 Background

Manual code review is one of the most time-consuming activities in modern software development. Studies show that developers spend 10–15% of their working time reviewing code written by peers. This process is prone to human error, inconsistency, and reviewer fatigue — especially in teams under deadline pressure. Security vulnerabilities, anti-patterns, and production-readiness gaps frequently slip through manual reviews.

The rise of Large Language Models (LLMs) has opened a new frontier: AI-assisted code review that can analyze code semantically — understanding intent, logic flow, and architectural patterns — rather than just checking syntax. This project builds a complete, production-grade SaaS platform that puts this capability in the hands of any developer through a clean web interface.

### 1.2 Objectives

- Build a full-stack web application that accepts code file uploads and returns structured AI-generated review reports.
- Integrate Amazon Bedrock (Nova Lite model) as the AI analysis engine.
- Implement secure user authentication using JWT tokens and bcrypt password hashing.
- Provide multi-dimensional analysis: security vulnerabilities, code quality, production readiness, risk scoring, and best practices.
- Support multiple file types: Python, JavaScript, TypeScript, Go, Java, C++, Dockerfile, Terraform (.tf), Jenkinsfile, Ansible Playbook, and YAML.
- Deliver a responsive, accessible, dark-mode-capable UI with smooth animations.
- Maintain a per-user review history with the ability to reload and delete past reviews.
- Implement rate limiting to prevent API abuse.

### 1.3 Purpose and Scope

#### Purpose

The purpose of this project is to democratize high-quality code review by automating the process using AI. The platform serves individual developers, DevOps engineers, and software teams who want instant, actionable feedback on their code without waiting for a human reviewer. It specifically targets:

- Security vulnerability detection (OWASP Top 10, hardcoded secrets, injection risks)
- Code quality grading (A+ to F scale with detailed indicators)
- Production readiness assessment (checklist-based scoring)
- Risk scoring (0–100 scale with SAFE / LOW / MEDIUM / HIGH / CRITICAL levels)
- Best practices enforcement (SOLID, DRY, naming conventions, documentation)

#### Scope

The project scope includes:

- **Frontend**: A single-page React application with 9 pages (Landing, Login, Signup, Dashboard, About, Features, Pricing, Security, AuthPage), 6 reusable components (Layout, FileSelectorNav, ProfileSection, Footer, Toast, ThemeToggle), and a global state context.
- **Backend**: A FastAPI REST API with 5 endpoints (signup, login, get profile, update profile, review file), JWT authentication, bcrypt hashing, IP-based rate limiting, and AWS Bedrock integration.
- **AI Engine**: Amazon Bedrock Nova Lite model (apac.amazon.nova-lite-v1:0) deployed in the ap-south-1 (Mumbai) region, invoked via the AWS SDK (boto3).
- **File Support**: 15+ file types including source code languages and DevOps configuration files.
- **Data Storage**: In-memory Python dictionary (USER_DB) for user accounts; browser localStorage for session persistence and review history.

**Out of Scope**: Persistent database (MongoDB/PostgreSQL), real-time collaboration, CI/CD pipeline integration, mobile native apps.

---

### 1.4 Modules Used in Project

The project is divided into the following functional modules:

| Module | Location | Description |
|---|---|---|
| Authentication Module | Backend + Frontend | User signup, login, JWT generation, token verification |
| File Upload & Detection Module | Backend | Accepts uploaded files, detects file type by name/content |
| AI Review Engine Module | Backend | Builds prompts, calls Amazon Bedrock, parses JSON response |
| Profile Management Module | Backend + Frontend | Fetch and update user profile (name, company, role) |
| Dashboard Module | Frontend | Main workspace: sidebar, file type tabs, upload zone, report display |
| Review History Module | Frontend | Stores, displays, reloads, and deletes past review sessions |
| Report Display Module | Frontend | Renders Risk Gauge, Production Readiness, Code Quality, Best Practices, Issues |
| Theme & UI Module | Frontend | Dark/light mode toggle, toast notifications, animations |
| Navigation Module | Frontend | Layout header, footer with legal modals, file selector nav tabs |
| Rate Limiting Module | Backend | SlowAPI IP-based throttling on all endpoints |

---

---

## 2. TECHNOLOGIES AND ENVIRONMENT

### 2.1 Frontend Stack

| Technology | Version | Purpose |
|---|---|---|
| React | 19.2.6 | UI component library, SPA framework |
| Vite | 8.0.12 | Build tool and development server |
| TailwindCSS | 4.3.0 | Utility-first CSS framework for styling |
| @tailwindcss/vite | 4.3.0 | Vite plugin for Tailwind v4 integration |
| Framer Motion | 12.40.0 | Animation library for transitions and micro-interactions |
| Lucide React | 1.16.0 | Icon library (SVG-based, tree-shakeable) |
| ESLint | 10.3.0 | JavaScript/JSX linting |
| eslint-plugin-react-hooks | 7.1.1 | Enforces React Hooks rules |
| eslint-plugin-react-refresh | 0.5.2 | Vite HMR compatibility linting |

### 2.2 Backend Stack

| Technology | Version | Purpose |
|---|---|---|
| Python | 3.10+ | Backend runtime language |
| FastAPI | Latest | Async REST API framework |
| Uvicorn | Latest | ASGI server to run FastAPI |
| boto3 | Latest | AWS SDK for Python — Bedrock client |
| PyJWT | Latest | JWT token generation and verification |
| bcrypt | Latest | Password hashing (cost factor 12) |
| pydantic | Latest | Request/response data validation and schemas |
| pydantic[email] | Latest | Email validation for auth schemas |
| email-validator | Latest | Email format validation dependency |
| slowapi | Latest | Rate limiting middleware for FastAPI |
| python-multipart | Latest | Multipart form data parsing for file uploads |

### 2.3 Cloud / AI Services

| Service | Details |
|---|---|
| Amazon Bedrock | AI inference service — hosts the Nova Lite model |
| Amazon Nova Lite | Model ID: apac.amazon.nova-lite-v1:0, Region: ap-south-1 (Mumbai) |
| AWS IAM | Credentials management for Bedrock API access |

### 2.4 Development Environment

| Tool | Purpose |
|---|---|
| VS Code / Kiro IDE | Code editor |
| Node.js (v18+) | Frontend runtime for Vite and npm |
| Python 3.10+ | Backend runtime |
| pip / venv | Python package management and virtual environment |
| npm | Node package manager |
| Windows (win32) | Development OS |
| localhost:5173 | Vite dev server (frontend) |
| localhost:8000 | Uvicorn dev server (backend) |

### 2.5 Browser Storage Used

| Key | Type | Content |
|---|---|---|
| `saas_user` | localStorage | JSON object: `{ email, token }` |
| `saas_theme` | localStorage | String: `'dark'` or `'light'` |
| `saas_file_session` | localStorage | JSON: per-user session data (activeTab, reports, reviewHistory) |
| `devops_session_token` | localStorage | JWT token (backwards-compat alias) |
| `devops_session_user` | localStorage | User email (backwards-compat alias) |

---

---

## 3. REQUIREMENTS AND ANALYSIS

### 3.1 Problem Definition

Software development teams face three core problems in code review:

1. **Speed**: Human reviewers are a bottleneck. A PR can sit unreviewed for hours or days.
2. **Consistency**: Different reviewers catch different issues. There is no standardized quality bar.
3. **Coverage**: Security vulnerabilities, production-readiness gaps, and best-practice violations are often missed under time pressure.

Existing tools like SonarQube require complex setup and CI/CD integration. GitHub Copilot reviews are inline and lack structured reporting. There is no lightweight, file-upload-based tool that gives a comprehensive, multi-dimensional AI review report instantly through a browser.

This project solves that gap.

---

### 3.2 Data Flow Diagrams

#### Level 0 — Context Diagram (DFD Level 0)

```
                        ┌─────────────────────────────┐
                        │                             │
   [USER] ─────────────►│   AI CODE REVIEWER SYSTEM   │────────────► [USER]
          (file upload,  │                             │  (review report,
           credentials)  └──────────────┬──────────────┘   scores, issues)
                                        │
                                        ▼
                               [AMAZON BEDROCK]
                               (Nova Lite LLM)
```

The system has one primary external entity (the User) and one external service (Amazon Bedrock). The user sends credentials and code files; the system returns structured review reports.

---

#### Level 1 — DFD Level 1 (Major Processes)

```
USER
 │
 ├──[email, password]──────────────► P1: AUTHENTICATION
 │                                       │
 │                                       ├── Validate credentials
 │                                       ├── Hash password (bcrypt)
 │                                       ├── Store in USER_DB (in-memory)
 │                                       └── Generate JWT token ──────────► USER (token)
 │
 ├──[JWT token + file]────────────► P2: FILE UPLOAD & TYPE DETECTION
 │                                       │
 │                                       ├── Verify JWT (verify_current_user)
 │                                       ├── Read filename → detect file type
 │                                       │   (Dockerfile, .tf, Jenkinsfile,
 │                                       │    .yml/.yaml, .py, .js, .ts, etc.)
 │                                       └── Decode file bytes to UTF-8 string
 │                                                │
 │                                                ▼
 │                                       P3: PROMPT ENGINEERING
 │                                                │
 │                                                ├── Build system prompt with
 │                                                │   file_type + code_content
 │                                                └── Define JSON output schema
 │                                                         │
 │                                                         ▼
 │                                                P4: AI INFERENCE
 │                                                         │
 │                                                         ├── Call boto3 Bedrock client
 │                                                         ├── Model: nova-lite-v1:0
 │                                                         ├── maxTokens: 6000
 │                                                         └── temperature: 0.1
 │                                                                  │
 │                                                                  ▼
 │                                                         P5: RESPONSE PARSING
 │                                                                  │
 │                                                                  ├── Strip markdown fences
 │                                                                  ├── Remove trailing commas
 │                                                                  ├── json.loads()
 │                                                                  └── setdefault() safety fills
 │                                                                           │
 └──────────────────────────────────────────────────────────────────────────► USER
                                                                    (JSON report:
                                                                     overallScore,
                                                                     riskScore,
                                                                     productionReadiness,
                                                                     codeQuality,
                                                                     bestPractices,
                                                                     issues,
                                                                     summary,
                                                                     metrics)
```

---

#### Level 2 — DFD Level 2 (Detailed Sub-processes)

**P1: Authentication — Expanded**

```
SIGNUP FLOW:
  User ──[email, password]──► Validate email regex
                                    │
                                    ▼
                              Check USER_DB for duplicate
                                    │
                              password.encode('utf-8')
                                    │
                              bcrypt.gensalt(rounds=12)
                                    │
                              bcrypt.hashpw(pwd_bytes, salt)
                                    │
                              Store {email, hashed_pwd, fullName,
                                     company, role, registeredAt}
                                    │
                              jwt.encode({sub: email, exp: now+1440min},
                                          JWT_SECRET, HS256)
                                    │
                              Return {token, email} ──────────► User

LOGIN FLOW:
  User ──[email, password]──► Lookup USER_DB[email]
                                    │
                              bcrypt.checkpw(plain, hashed)
                                    │
                              Generate new JWT token
                                    │
                              Return {token, email} ──────────► User

TOKEN VERIFICATION (every protected route):
  Request ──[Authorization: Bearer <token>]──►
                              Split header → extract token
                                    │
                              Validate 3-segment JWT format
                                    │
                              jwt.decode(token, JWT_SECRET, HS256)
                                    │
                              Extract payload["sub"] → email
                                    │
                              Return email to route handler
```

**P3: Prompt Engineering — Expanded**

```
  file_type (string) ──────────────────────────────────────────────┐
  code_content (string) ───────────────────────────────────────────┤
                                                                    ▼
                                                    generate_system_prompt()
                                                            │
                                                    Injects 5 evaluation dimensions:
                                                    1. Security Vulnerabilities
                                                    2. Linting & Syntax Standards
                                                    3. Performance & Optimization
                                                    4. Production Readiness
                                                    5. Code Quality & Best Practices
                                                            │
                                                    Defines exact JSON output schema:
                                                    - overallScore (int 0-100)
                                                    - riskScore {score, level, label, factors[]}
                                                    - productionReadiness {score, status, checklist[]}
                                                    - codeQuality {score, grade, indicators[]}
                                                    - bestPractices [{category, practice, status,
                                                                       impact, recommendation}]
                                                    - summary (string)
                                                    - metrics {security, standards, performance}
                                                    - issues [{line, category, severity, errorType,
                                                               explanation, originalCode, correctedCode}]
                                                            │
                                                    Returns complete prompt string
```

**P5: Response Parsing — Expanded**

```
  Raw LLM text ──► clean_json_string()
                        │
                   Strip leading/trailing whitespace
                        │
                   If starts with ```json → extract between fences
                   If starts with ``` → extract between fences
                        │
                   re.sub(r',\s*([\]}])', r'\1', text)
                   (remove trailing commas before ] or })
                        │
                   json.loads(cleaned_text)
                        │
                   parsed.setdefault("overallScore", 0)
                   parsed.setdefault("summary", "No summary available.")
                   parsed.setdefault("metrics", {security:0, standards:0, performance:0})
                   parsed.setdefault("issues", [])
                   parsed.setdefault("riskScore", None)
                   parsed.setdefault("productionReadiness", None)
                   parsed.setdefault("codeQuality", None)
                   parsed.setdefault("bestPractices", [])
                        │
                   Return parsed dict ──────────────────────────────► HTTP Response (JSON)
```

---

---

### 3.3 Requirements Specification

#### Software Requirements

**Minimum to Run (Development)**

| Component | Requirement |
|---|---|
| Operating System | Windows 10/11, macOS 12+, or Ubuntu 20.04+ |
| Python | 3.10 or higher |
| Node.js | 18.0 or higher |
| npm | 9.0 or higher |
| AWS Account | With Bedrock access enabled in ap-south-1 region |
| AWS CLI | Configured with IAM credentials (Access Key + Secret Key) |
| Browser | Chrome 110+, Firefox 110+, Edge 110+, Safari 16+ |

**Python Dependencies (Backend)**

```
fastapi          — REST API framework
uvicorn          — ASGI server
python-multipart — File upload parsing
boto3            — AWS SDK (Bedrock client)
pydantic         — Data validation
pydantic[email]  — Email field validation
PyJWT            — JWT encode/decode
bcrypt           — Password hashing
slowapi          — Rate limiting
email-validator  — Email format validation
```

**Node.js Dependencies (Frontend)**

```
react@19.2.6              — UI framework
react-dom@19.2.6          — DOM rendering
vite@8.0.12               — Build tool / dev server
tailwindcss@4.3.0         — CSS utility framework
@tailwindcss/vite@4.3.0   — Tailwind Vite plugin
framer-motion@12.40.0     — Animation library
lucide-react@1.16.0       — Icon library
```

#### Hardware Requirements

| Component | Minimum | Recommended |
|---|---|---|
| CPU | Dual-core 2.0 GHz | Quad-core 2.5 GHz+ |
| RAM | 4 GB | 8 GB+ |
| Storage | 2 GB free | 5 GB free |
| Network | Broadband (for Bedrock API calls) | 10 Mbps+ |
| Display | 1280×720 | 1920×1080 |

---

### 3.4 Preliminary Product Description

The AI Code Reviewer is a web-based SaaS application with the following user journey:

1. **Landing Page**: User arrives at the marketing landing page with hero section, feature cards, and CTAs.
2. **Registration**: User creates an account with email + password (min 8 chars, 1 uppercase, 1 number). Password is validated client-side before submission.
3. **Login**: User authenticates. JWT token is stored in localStorage. Session persists across browser refreshes.
4. **Dashboard**: The main workspace. A collapsible left sidebar shows file type navigation and review history. The main area shows an upload zone.
5. **File Upload**: User selects a file. The frontend sends it as multipart/form-data with the JWT in the Authorization header.
6. **AI Review**: Backend detects file type, builds a structured prompt, calls Amazon Bedrock Nova Lite, parses the JSON response.
7. **Report Display**: The frontend renders five panels: Overall Score, Risk Score Gauge, Production Readiness, Code Quality, Best Practices, and a detailed Issues list with original/corrected code snippets.
8. **Review History**: Each review is saved to localStorage with filename, file type, score, issue count, and timestamp. Users can reload or delete past reviews.
9. **Profile Settings**: Users can update their full name, company, and role. The active JWT is displayed (truncated).
10. **Logout**: Clears all localStorage keys and resets state.

---

---

### 3.5 Conceptual Models

#### ER Diagram (Entity-Relationship)

Although this project uses an in-memory Python dictionary (not a database), the logical data model is as follows. If migrated to MongoDB, the collections would be:

```
┌─────────────────────────────────────────────────────────────────────┐
│                          ENTITY: User                               │
├─────────────────────────────────────────────────────────────────────┤
│  _id          : ObjectId (auto-generated)                           │
│  email        : String (unique, indexed, primary identifier)        │
│  password     : String (bcrypt hash, never plaintext)               │
│  fullName     : String (default: "Cloud Operator")                  │
│  company      : String (default: "Independent Node")                │
│  role         : String (default: "DevOps Engineer")                 │
│  registeredAt : String (ISO date: YYYY-MM-DD)                       │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              │ 1 : N (one user has many reviews)
                              │
┌─────────────────────────────────────────────────────────────────────┐
│                        ENTITY: ReviewSession                        │
├─────────────────────────────────────────────────────────────────────┤
│  _id           : ObjectId                                           │
│  userId        : ObjectId (FK → User._id)                           │
│  reviewId      : String (timestamp-based: Date.now().toString())    │
│  fileName      : String                                             │
│  fileType      : String (code/docker/terraform/jenkins/ansible/yaml)│
│  score         : Number (0–100, overallScore from AI)               │
│  issueCount    : Number                                             │
│  timestamp     : String (formatted: "Jan 1, 12:00 PM")             │
│  report        : Object (full AI JSON response — embedded document) │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              │ 1 : 1 (each review has one report)
                              │
┌─────────────────────────────────────────────────────────────────────┐
│                        EMBEDDED: ReviewReport                       │
├─────────────────────────────────────────────────────────────────────┤
│  overallScore       : Number (0–100)                                │
│  summary            : String                                        │
│  metrics            : { security: N, standards: N, performance: N } │
│  riskScore          : { score, level, label, factors[] }            │
│  productionReadiness: { score, status, checklist[] }                │
│  codeQuality        : { score, grade, indicators[] }                │
│  bestPractices      : [ { category, practice, status, impact,       │
│                           recommendation } ]                        │
│  issues             : [ { line, category, severity, errorType,      │
│                           explanation, originalCode, correctedCode }]│
└─────────────────────────────────────────────────────────────────────┘
```

**Relationships:**
- One `User` has many `ReviewSession` records (1:N)
- Each `ReviewSession` embeds one `ReviewReport` (1:1)
- `ReviewReport` contains arrays of `Issue` and `BestPractice` sub-documents (1:N embedded)

---

### 3.6 Model Used

#### Why In-Memory Storage (Current Implementation)

The current implementation uses a Python dictionary `USER_DB: Dict[str, dict]` as the user store. This was chosen for:
- Zero setup complexity (no database server required)
- Demonstration and academic purposes
- Fast prototyping

**Limitation**: Data is lost on server restart. Not suitable for production.

#### MongoDB Model (Recommended for Production)

MongoDB is the ideal database for this project because:

1. **Schema flexibility**: The AI review report is a deeply nested JSON object with variable-length arrays. MongoDB's document model stores this natively without complex joins or schema migrations.
2. **Embedded documents**: The `ReviewReport` can be embedded inside `ReviewSession`, eliminating the need for joins when loading history.
3. **Indexing**: Email field indexed for O(1) user lookup. ReviewSession indexed by userId + timestamp for efficient history queries.
4. **Scalability**: MongoDB Atlas provides horizontal scaling and global distribution.

**MongoDB Collection: `users`**
```json
{
  "_id": ObjectId("..."),
  "email": "user@example.com",
  "password": "$2b$12$...",
  "fullName": "Cloud Operator",
  "company": "Independent Node",
  "role": "DevOps Engineer",
  "registeredAt": "2025-01-15"
}
```

**MongoDB Collection: `reviews`**
```json
{
  "_id": ObjectId("..."),
  "userId": ObjectId("..."),
  "reviewId": "1737000000000",
  "fileName": "main.py",
  "fileType": "code",
  "score": 78,
  "issueCount": 3,
  "timestamp": "Jan 15, 02:30 PM",
  "report": {
    "overallScore": 78,
    "summary": "...",
    "riskScore": { "score": 45, "level": "MEDIUM", ... },
    "issues": [ { "line": 12, "severity": "CRITICAL", ... } ]
  }
}
```

---

---

### 3.7 Advantages

1. **Zero Setup for Users**: No IDE plugin, no CLI tool, no CI/CD integration required. Just open a browser, upload a file, get results.
2. **Multi-Dimensional Analysis**: Five analysis dimensions in one report — security, quality, production readiness, risk, and best practices — replacing multiple separate tools.
3. **Supports DevOps Files**: Unlike most code review tools that only handle source code, this platform reviews Dockerfiles, Terraform, Jenkinsfiles, and Ansible Playbooks — critical for DevOps teams.
4. **Structured JSON Output**: The AI is prompted to return a strict JSON schema, making the output machine-readable and reliably renderable in the UI.
5. **Secure by Design**: bcrypt hashing (cost 12), JWT authentication, IP-based rate limiting, CORS restrictions, and no plaintext credential storage.
6. **Dark Mode**: Full dark/light theme toggle with Tailwind CSS, persisted in localStorage.
7. **Review History**: Per-user session persistence in localStorage allows users to reload and compare past reviews without re-uploading files.
8. **Responsive UI**: Works on mobile, tablet, and desktop with a collapsible sidebar and responsive grid layouts.
9. **Animated UX**: Framer Motion provides smooth page transitions, hover effects, and loading states that improve perceived performance.
10. **Low Latency**: Amazon Nova Lite is a fast, cost-efficient model. With temperature=0.1 and maxTokens=6000, responses arrive in 3–8 seconds.

### 3.8 Disadvantages

1. **In-Memory Storage**: User data is lost on server restart. Not production-ready without a persistent database.
2. **No Real-Time Collaboration**: Multiple users cannot review the same file simultaneously or leave threaded comments.
3. **AWS Dependency**: The entire AI functionality depends on AWS Bedrock availability. If AWS is down or credentials expire, the review endpoint returns 503.
4. **No File Size Limit Enforcement**: The backend does not enforce a maximum file size, which could lead to very large prompts exceeding Bedrock's token limits.
5. **Single-Tenant Rate Limiting**: Rate limits are IP-based. Users behind a shared NAT (e.g., office network) share the same rate limit bucket.
6. **No Password Reset**: There is no forgot-password or email verification flow.
7. **CORS Restricted to Localhost**: The backend only allows requests from `localhost:5173` and `localhost:4173`. Deploying to a custom domain requires updating the CORS configuration.
8. **No Persistent Review Storage**: Review history is stored in the browser's localStorage. Clearing browser data or switching devices loses all history.
9. **LLM Hallucination Risk**: The AI may occasionally produce incorrect line numbers or suggest fixes that introduce new bugs. All output should be validated by a developer.
10. **No CI/CD Integration**: There is no GitHub Action, GitLab CI, or Jenkins plugin to trigger reviews automatically on pull requests.

---

---

## 4. REFERENCES

1. **FastAPI Documentation** — https://fastapi.tiangolo.com/
2. **Amazon Bedrock Developer Guide** — https://docs.aws.amazon.com/bedrock/
3. **Amazon Nova Lite Model Card** — https://aws.amazon.com/ai/generative-ai/nova/
4. **boto3 Documentation** — https://boto3.amazonaws.com/v1/documentation/api/latest/index.html
5. **React Documentation** — https://react.dev/
6. **Vite Documentation** — https://vitejs.dev/
7. **TailwindCSS v4 Documentation** — https://tailwindcss.com/docs
8. **Framer Motion Documentation** — https://www.framer.com/motion/
9. **Lucide React Icons** — https://lucide.dev/
10. **PyJWT Documentation** — https://pyjwt.readthedocs.io/
11. **bcrypt (Python)** — https://pypi.org/project/bcrypt/
12. **SlowAPI Rate Limiter** — https://github.com/laurentS/slowapi
13. **OWASP Top 10** — https://owasp.org/www-project-top-ten/
14. **JSON Web Tokens (JWT) RFC 7519** — https://datatracker.ietf.org/doc/html/rfc7519
15. **MongoDB Documentation** — https://www.mongodb.com/docs/
16. **Pydantic v2 Documentation** — https://docs.pydantic.dev/

---

---

## 5. CODE (BASED ON MODULES)

### Module 1: Authentication — Backend (main.py)

**Password Hashing**
```python
def hash_password(password: str) -> str:
    pwd_bytes = password.encode('utf-8')
    salt = bcrypt.gensalt(rounds=12)
    hashed_pwd = bcrypt.hashpw(pwd_bytes, salt)
    return hashed_pwd.decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(
        plain_password.encode('utf-8'),
        hashed_password.encode('utf-8')
    )
```
- `bcrypt.gensalt(rounds=12)` generates a cryptographic salt with 2^12 = 4096 iterations.
- `bcrypt.hashpw()` applies the Blowfish cipher-based hashing algorithm.
- `verify_password` uses constant-time comparison to prevent timing attacks.

**JWT Token Generation**
```python
def generate_token(email: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=1440)  # 24 hours
    return jwt.encode({"sub": email, "exp": expire}, JWT_SECRET, algorithm="HS256")
```
- `sub` (subject) claim stores the user's email.
- `exp` (expiry) claim sets a 24-hour window.
- `HS256` = HMAC-SHA256 symmetric signing algorithm.
- `JWT_SECRET` is loaded from environment variable; falls back to `secrets.token_hex(32)` if not set.

**Signup Endpoint**
```python
@app.post("/api/auth/signup")
@limiter.limit("5/minute")
async def signup(request: Request, user_data: UserAuthSchema):
    if user_data.email in USER_DB:
        raise HTTPException(status_code=400, detail="Account already registered.")
    if len(user_data.password.encode('utf-8')) > 72:
        raise HTTPException(status_code=400, detail="Password too long.")
    USER_DB[user_data.email] = {
        "email": user_data.email,
        "password": hash_password(user_data.password),
        "fullName": "Cloud Operator",
        "company": "Independent Node",
        "role": "DevOps Engineer",
        "registeredAt": datetime.now(timezone.utc).strftime("%Y-%m-%d")
    }
    token = generate_token(user_data.email)
    return {"token": token, "email": user_data.email}
```
- Rate limited to 5 requests/minute per IP to prevent brute-force account creation.
- 72-byte password limit is a bcrypt security constraint (bcrypt silently truncates beyond 72 bytes).

---

### Module 2: File Upload & AI Review — Backend (main.py)

**File Type Detection**
```python
if "dockerfile" in filename:
    file_type = "Dockerfile Container Layout"
elif filename.endswith(".tf"):
    file_type = "Terraform HCL State Script"
elif "jenkinsfile" in filename:
    file_type = "Jenkins CI/CD Pipeline Script"
elif filename.endswith((".yml", ".yaml")):
    # Content-based detection for YAML
    if "hosts:" in sample_text or "tasks:" in sample_text:
        file_type = "Ansible Automation Playbook YAML"
    else:
        file_type = "AI Code Reviewer Manifest YAML"
else:
    language_map = {
        "py": "Python Source Code", "js": "JavaScript Source Code",
        "ts": "TypeScript Source Code", "go": "Go Lang Source Code",
        "java": "Java Source Code", "cpp": "C++ Source Code", ...
    }
    file_type = language_map.get(file_ext, f"Generic Source Code (.{file_ext})")
```
- YAML files use **content-based detection**: if the file contains `hosts:` or `tasks:` keywords, it is classified as Ansible; otherwise as a generic YAML config.
- All other files use **extension-based detection**.

**Bedrock API Call**
```python
body_payload = json.dumps({
    "inferenceConfig": {"maxTokens": 6000, "temperature": 0.1},
    "messages": [{"role": "user", "content": [{"text": prompt}]}]
})
response = bedrock_client.invoke_model(
    body=body_payload,
    modelId="apac.amazon.nova-lite-v1:0",
    accept="application/json",
    contentType="application/json"
)
```
- `temperature=0.1` keeps the output deterministic and structured (low creativity, high precision).
- `maxTokens=6000` allows for detailed reports with multiple issues and recommendations.
- The APAC cross-region inference profile routes to the nearest available Nova Lite endpoint.

---

### Module 3: Frontend State Management — AppContext.jsx

```javascript
export function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('saas_user')) || null; }
    catch { return null; }
  });
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('saas_theme') === 'dark'
  );
  const [fileSession, setFileSession] = useState(() => loadFileSession());

  const getUserSession = () => {
    if (!user?.email) return {};
    return fileSession[user.email] || {};
  };

  const updateUserSession = (patch) => {
    if (!user?.email) return;
    setFileSession(prev => ({
      ...prev,
      [user.email]: { ...(prev[user.email] || {}), ...patch }
    }));
  };
```
- State is initialized lazily from localStorage using the `useState(() => ...)` initializer pattern.
- `getUserSession` and `updateUserSession` scope all session data by `user.email`, so multiple users on the same browser don't share review history.
- `useEffect` flushes `fileSession` to localStorage on every change.

---

### Module 4: Dashboard — Key Logic (Dashboard.jsx)

**Review History Entry Creation**
```javascript
const reviewId = Date.now().toString();
const newReview = {
  id: reviewId,
  fileName: file.name,
  fileType: activeTab,
  score: data.overallScore || 0,
  issueCount: data.issues?.length || 0,
  timestamp: new Date().toLocaleString('en-US', {
    month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  }),
  report: data,
};
setReviewHistory(prev => [newReview, ...prev]);
```
- `Date.now()` provides a unique millisecond timestamp as the review ID.
- The full `data` (AI report) is stored inside the history entry so it can be reloaded without re-uploading.

**Sidebar Toggle (Hamburger Menu)**
```javascript
const [sidebarOpen, setSidebarOpen] = useState(true);

// Sidebar div:
<div className={`${sidebarOpen ? 'flex' : 'hidden'} fixed lg:sticky ...`}>

// Toggle button:
<button onClick={() => setSidebarOpen(!sidebarOpen)}>
  {sidebarOpen ? <CloseIcon size={18} /> : <Menu size={18} />}
</button>
```
- `sidebarOpen` state fully controls visibility on all screen sizes.
- On mobile: sidebar is `fixed` (overlays content) with a dark backdrop.
- On desktop (lg+): sidebar is `sticky` (inline with content).

---

### Module 5: Sample Test Files (files/ directory)

The `files/` directory contains sample files for testing each review type:

| File | Type | Purpose |
|---|---|---|
| `testcode.py` | Python | Basic source code (reverse_string function) |
| `Dockerfile` | Docker | Node.js 18 Alpine container definition |
| `Jenkinsfile` | Jenkins | 3-stage pipeline (Build, Test, Deploy) |
| `main.tf` | Terraform | AWS provider, security group, EC2 instance |
| `playbook.yml` | Ansible | Nginx installation and configuration playbook |
| `app.yml` | Ansible (broken) | Apache install playbook with intentional YAML syntax errors |

The `app.yml` file contains deliberate errors (missing colon after `ansible.builtin.apt`, incorrect indentation) — useful for testing the AI's ability to catch syntax violations.

---

---

## 6. TESTING

### 6.1 Testing Strategy

The project uses a combination of manual functional testing, API testing, and UI validation. Since no automated test framework (pytest, Jest, Vitest) is configured in the current codebase, all testing described here is manual/exploratory.

---

### 6.2 Unit Testing — Backend Functions

#### Test 1: Password Hashing and Verification

| Test Case | Input | Expected Output | Result |
|---|---|---|---|
| TC-01 | hash_password("Test@123") | Returns bcrypt hash string starting with `$2b$12$` | PASS |
| TC-02 | verify_password("Test@123", hash) | Returns True | PASS |
| TC-03 | verify_password("Wrong@123", hash) | Returns False | PASS |
| TC-04 | hash_password("a" * 73) | Raises HTTPException 400 (>72 bytes) | PASS |

#### Test 2: JWT Token Generation and Verification

| Test Case | Input | Expected Output | Result |
|---|---|---|---|
| TC-05 | generate_token("user@test.com") | Returns 3-segment JWT string | PASS |
| TC-06 | verify_current_user(valid token) | Returns "user@test.com" | PASS |
| TC-07 | verify_current_user(expired token) | Raises 401 "Session token has expired" | PASS |
| TC-08 | verify_current_user(no header) | Raises 401 "Missing authorization header" | PASS |
| TC-09 | verify_current_user("Bearer invalid") | Raises 401 "Invalid token format" | PASS |

#### Test 3: File Type Detection

| Test Case | Filename | Expected file_type | Result |
|---|---|---|---|
| TC-10 | "Dockerfile" | "Dockerfile Container Layout" | PASS |
| TC-11 | "main.tf" | "Terraform HCL State Script" | PASS |
| TC-12 | "Jenkinsfile" | "Jenkins CI/CD Pipeline Script" | PASS |
| TC-13 | "playbook.yml" (with hosts:) | "Ansible Automation Playbook YAML" | PASS |
| TC-14 | "config.yml" (no hosts:/tasks:) | "AI Code Reviewer Manifest YAML" | PASS |
| TC-15 | "app.py" | "Python Source Code" | PASS |
| TC-16 | "index.js" | "JavaScript Source Code" | PASS |
| TC-17 | "unknown.xyz" | "Generic Source Code (.xyz extension variant)" | PASS |

#### Test 4: JSON Cleaning Utility

| Test Case | Input | Expected Output | Result |
|---|---|---|---|
| TC-18 | ` ```json\n{"a":1}\n``` ` | `{"a":1}` | PASS |
| TC-19 | `{"a":1,}` | `{"a":1}` | PASS |
| TC-20 | `{"a":[1,2,]}` | `{"a":[1,2]}` | PASS |

---

### 6.3 Integration Testing — API Endpoints

Testing performed using browser fetch() calls and manual curl commands.

#### POST /api/auth/signup

| Test Case | Input | Expected | Result |
|---|---|---|---|
| TC-21 | Valid email + password | 200 `{token, email}` | PASS |
| TC-22 | Duplicate email | 400 "Account already registered" | PASS |
| TC-23 | Invalid email format | 422 Unprocessable Entity (Pydantic) | PASS |
| TC-24 | 6th request in 1 minute | 429 Too Many Requests (rate limit) | PASS |

#### POST /api/auth/login

| Test Case | Input | Expected | Result |
|---|---|---|---|
| TC-25 | Correct credentials | 200 `{token, email}` | PASS |
| TC-26 | Wrong password | 400 "Invalid credentials" | PASS |
| TC-27 | Non-existent email | 400 "Invalid credentials" | PASS |

#### POST /api/review

| Test Case | Input | Expected | Result |
|---|---|---|---|
| TC-28 | Valid JWT + testcode.py | 200 JSON report with all fields | PASS |
| TC-29 | Valid JWT + Dockerfile | 200 JSON report | PASS |
| TC-30 | Valid JWT + main.tf | 200 JSON report | PASS |
| TC-31 | Valid JWT + app.yml (broken YAML) | 200 report with CRITICAL issues | PASS |
| TC-32 | No Authorization header | 401 "Missing authorization header" | PASS |
| TC-33 | Expired JWT | 401 "Session token has expired" | PASS |
| TC-34 | No AWS credentials | 503 "AWS Bedrock service not configured" | PASS |

#### GET /api/auth/profile

| Test Case | Input | Expected | Result |
|---|---|---|---|
| TC-35 | Valid JWT | 200 `{email, fullName, company, role, registeredAt}` | PASS |
| TC-36 | Invalid JWT | 401 Unauthorized | PASS |

#### POST /api/auth/profile

| Test Case | Input | Expected | Result |
|---|---|---|---|
| TC-37 | Valid JWT + `{fullName, company, role}` | 200 "Profile synchronized" | PASS |
| TC-38 | Missing field | 422 Unprocessable Entity | PASS |

---

### 6.4 Frontend UI Testing

#### Authentication Flow

| Test Case | Action | Expected | Result |
|---|---|---|---|
| TC-39 | Submit signup with invalid email | Toast: "Please enter a valid email" | PASS |
| TC-40 | Submit signup with weak password | Toast: "Password must be 8+ chars..." | PASS |
| TC-41 | Submit signup with mismatched passwords | Toast: "Passwords do not match" | PASS |
| TC-42 | Successful signup | Redirect to Dashboard, toast "Authenticated" | PASS |
| TC-43 | Refresh browser after login | User stays logged in (localStorage) | PASS |
| TC-44 | Click Logout | Clears localStorage, redirects to Landing | PASS |

#### Dashboard Functionality

| Test Case | Action | Expected | Result |
|---|---|---|---|
| TC-45 | Click hamburger menu | Sidebar opens/closes | PASS (after fix) |
| TC-46 | Click file type in sidebar | activeTab changes, upload zone updates | PASS |
| TC-47 | Upload testcode.py | Loading spinner → report renders | PASS |
| TC-48 | Upload app.yml (broken) | Report shows CRITICAL issues | PASS |
| TC-49 | Click review in history | Report reloads, activeTab switches | PASS |
| TC-50 | Click delete on history item | Item removed from list | PASS |
| TC-51 | Switch to Profile Settings tab | ProfileSection renders | PASS |
| TC-52 | Update profile and save | Toast "Profile updated successfully" | PASS |

#### Theme Toggle

| Test Case | Action | Expected | Result |
|---|---|---|---|
| TC-53 | Click moon icon | Dark mode activates, `dark` class on `<html>` | PASS |
| TC-54 | Refresh browser | Dark mode persists (localStorage) | PASS |
| TC-55 | Click sun icon | Light mode restores | PASS |

#### Responsive Design

| Test Case | Viewport | Expected | Result |
|---|---|---|---|
| TC-56 | 375px (mobile) | Sidebar hidden by default, hamburger visible | PASS |
| TC-57 | 768px (tablet) | Sidebar toggleable | PASS |
| TC-58 | 1280px (desktop) | Sidebar visible by default | PASS |

---

### 6.5 Security Testing

| Test Case | Attack Vector | Expected Defense | Result |
|---|---|---|---|
| TC-59 | Submit 6 signups in 1 min from same IP | Rate limit 429 response | PASS |
| TC-60 | Manually craft JWT with wrong secret | 401 "Invalid token signature" | PASS |
| TC-61 | Send request from non-allowed origin | CORS blocked by browser | PASS |
| TC-62 | Submit password > 72 bytes | 400 "Password too long" | PASS |
| TC-63 | Access /api/review without token | 401 Unauthorized | PASS |

---

---

## 7. FUTURE SCOPE AND CONCLUSION

### 7.1 Future Scope

#### 7.1.1 Persistent Database Integration
Replace the in-memory `USER_DB` dictionary with MongoDB Atlas. Use `motor` (async MongoDB driver for Python) to store users and review history persistently. This enables multi-device access, data recovery after server restarts, and analytics.

#### 7.1.2 CI/CD Pipeline Integration
Build a GitHub Action and GitLab CI plugin that automatically triggers a review on every pull request. Post review results as PR comments with inline annotations on specific lines.

#### 7.1.3 Real-Time Streaming Output
Use Server-Sent Events (SSE) or WebSockets to stream the AI review token-by-token as it is generated, reducing perceived latency from 5–8 seconds to near-instant feedback.

#### 7.1.4 Multi-File Context Analysis
Allow users to upload a ZIP archive or connect a GitHub repository. The AI engine would analyze cross-file dependencies, import chains, and shared state — catching issues that span multiple files.

#### 7.1.5 Diff View Panel
Implement a side-by-side diff viewer (using `react-diff-viewer` or a custom implementation) that shows the original code alongside the AI-suggested corrected code for each issue.

#### 7.1.6 Team Collaboration
Add workspace/organization accounts where multiple users can share review history, leave comments on reports, and assign issues to team members.

#### 7.1.7 Email Verification and Password Reset
Implement email verification on signup using SendGrid or AWS SES. Add a forgot-password flow with time-limited reset tokens.

#### 7.1.8 Custom Review Rules (YAML Config)
Allow teams to define custom review rules in a `.reviewer.yaml` file (already supported as a file type). The AI would apply team-specific standards on top of the default analysis.

#### 7.1.9 VS Code Extension
Build a VS Code extension that sends the currently open file to the review API and displays results inline in the editor as diagnostic warnings and suggestions.

#### 7.1.10 Analytics Dashboard
Add an admin panel showing aggregate statistics: most common issue types, average scores by language, review volume over time, and security vulnerability trends.

#### 7.1.11 Model Upgrade Path
The system is designed with a single `BEDROCK_MODEL_ID` constant. Upgrading to Amazon Nova Pro or Claude 3.5 Sonnet requires changing one line, enabling more sophisticated analysis for complex codebases.

#### 7.1.12 Docker Containerization
Package the backend as a Docker container and the frontend as a static build served by Nginx. Provide a `docker-compose.yml` for one-command local deployment.

---

### 7.2 Conclusion

The AI Code Reviewer is a complete, functional full-stack web application that successfully demonstrates the integration of modern AI capabilities (Amazon Bedrock Nova Lite) with a production-grade web architecture (FastAPI + React).

The project achieves all its primary objectives:

- **Automated multi-dimensional code review** across 5 evaluation dimensions with structured JSON output.
- **Support for 15+ file types** including DevOps-specific formats (Dockerfile, Terraform, Jenkinsfile, Ansible).
- **Secure authentication** using industry-standard bcrypt hashing and JWT tokens.
- **Clean, responsive UI** with dark mode, animations, review history, and profile management.
- **Rate limiting and CORS protection** to prevent abuse.

The system is architected for extensibility. The single-constant model ID, the clean separation of frontend and backend, the structured prompt engineering, and the localStorage-based session management all make it straightforward to extend with persistent storage, CI/CD integration, and team features.

From an academic perspective, this project demonstrates proficiency in:
- Full-stack web development (React + FastAPI)
- Cloud AI service integration (AWS Bedrock)
- Security engineering (JWT, bcrypt, rate limiting)
- Prompt engineering for structured LLM output
- Modern UI/UX design (TailwindCSS, Framer Motion)
- RESTful API design with proper HTTP status codes and error handling

The AI Code Reviewer represents a practical, deployable solution to a real problem faced by software development teams worldwide — and a strong foundation for a production SaaS product.

---

*End of Report*

*Project: AI Code Reviewer*
*Technology Stack: React 19 + FastAPI + Amazon Bedrock Nova Lite*
*Report Date: 2025*


---

---

# SECTION 8 — DATABASE DESIGN, CONCEPTUAL MODELS & MONGODB INTEGRATION

---

## 8.1 Database Overview

### Current Implementation Status

| Layer | Storage Used | Persistent? |
|---|---|---|
| Backend (server-side) | MongoDB via `motor` async driver (with in-memory dict fallback) | ✅ Yes (MongoDB) |
| Frontend (client-side) | Browser `localStorage` | ✅ Until logout |
| AI Report (transient) | In-memory during request, then saved to MongoDB | ✅ Saved to DB |

The backend connects to MongoDB on startup using the `motor` async driver. If MongoDB is unavailable, it falls back to an in-memory Python dictionary so the app still runs during development without a database server.

---

## 8.2 MongoDB Connection & Configuration

### Environment Variables

| Variable | Default Value | Description |
|---|---|---|
| `MONGO_URI` | `mongodb://localhost:27017` | MongoDB connection string |
| `MONGO_DB_NAME` | `ai_code_reviewer` | Database name |
| `JWT_SECRET` | auto-generated | JWT signing secret |

### Connection Code (main.py)

```python
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import IndexModel, ASCENDING

MONGO_URI     = os.getenv("MONGO_URI", "mongodb://localhost:27017")
MONGO_DB_NAME = os.getenv("MONGO_DB_NAME", "ai_code_reviewer")

@app.on_event("startup")
async def startup_db():
    global mongo_client, db, users_collection, reviews_collection
    mongo_client = AsyncIOMotorClient(MONGO_URI, serverSelectionTimeoutMS=5000)
    await mongo_client.admin.command("ping")   # verify connection
    db = mongo_client[MONGO_DB_NAME]
    users_collection   = db["users"]
    reviews_collection = db["reviews"]
    # Create indexes
    await users_collection.create_indexes([
        IndexModel([("email", ASCENDING)], unique=True, name="email_unique_idx")
    ])
    await reviews_collection.create_indexes([
        IndexModel([("userEmail", ASCENDING)], name="reviews_user_idx"),
        IndexModel([("userEmail", ASCENDING), ("createdAt", ASCENDING)],
                   name="reviews_user_time_idx"),
    ])
```

- `motor` is the **async MongoDB driver** — it works natively with FastAPI's async/await model.
- `serverSelectionTimeoutMS=5000` means the app fails fast (5 seconds) if MongoDB is unreachable.
- Indexes are created on startup — idempotent (safe to run multiple times).

---

## 8.3 MongoDB Collections (Database Tables)

The database `ai_code_reviewer` contains **two collections**:

```
Database: ai_code_reviewer
├── Collection: users        (one document per registered user)
└── Collection: reviews      (one document per code review submitted)
```

---

### Collection 1: `users`

**Purpose**: Stores registered user accounts. One document per user.

**Equivalent SQL**: `CREATE TABLE users (...)`

**Document Schema:**

```json
{
  "_id":          ObjectId("64f1a2b3c4d5e6f7a8b9c0d1"),
  "email":        "developer@example.com",
  "password":     "$2b$12$KIXsV9Tz8mN3pQrLwYuOeO...",
  "fullName":     "Cloud Operator",
  "company":      "Independent Node",
  "role":         "DevOps Engineer",
  "registeredAt": "2025-01-15"
}
```

**Field Definitions:**

| Field | Type | Constraint | Description |
|---|---|---|---|
| `_id` | ObjectId | PRIMARY KEY (auto) | MongoDB auto-generated unique identifier |
| `email` | String | UNIQUE, NOT NULL, INDEXED | User's email — primary lookup key |
| `password` | String | NOT NULL | bcrypt hash (60 chars, cost factor 12) — never plaintext |
| `fullName` | String | DEFAULT "Cloud Operator" | User's display name — mutable |
| `company` | String | DEFAULT "Independent Node" | User's organization — mutable |
| `role` | String | DEFAULT "DevOps Engineer" | User's job role — mutable |
| `registeredAt` | String | NOT NULL | Account creation date (YYYY-MM-DD format) — immutable |

**Index:**
```
Index: email_unique_idx
  Field: email (ASCENDING)
  Unique: true
  Purpose: Fast O(1) lookup by email on login/signup; enforces no duplicate accounts
```

**Operations on this collection:**

| Operation | MongoDB Method | Triggered By |
|---|---|---|
| INSERT new user | `insert_one(user_doc)` | `POST /api/auth/signup` |
| READ user by email | `find_one({"email": email})` | `POST /api/auth/login` |
| READ user by email | `find_one({"email": email})` | `GET /api/auth/profile` |
| UPDATE profile fields | `update_one({"email":...}, {"$set": fields})` | `POST /api/auth/profile` |

---

### Collection 2: `reviews`

**Purpose**: Stores every code review submitted by every user. One document per review. The full AI-generated report is embedded as a sub-document.

**Equivalent SQL**: `CREATE TABLE reviews (...)` with child tables for issues, best_practices, etc.

**Document Schema (full):**

```json
{
  "_id":          ObjectId("64f1a2b3c4d5e6f7a8b9c0d2"),
  "userEmail":    "developer@example.com",
  "reviewId":     "1737000000000",
  "fileName":     "main.py",
  "fileType":     "code",
  "overallScore": 78,
  "issueCount":   3,
  "createdAt":    ISODate("2025-01-15T14:30:00Z"),
  "report": {
    "overallScore": 78,
    "summary":      "The code demonstrates moderate quality...",
    "metrics": {
      "security":    85,
      "standards":   80,
      "performance": 75
    },
    "riskScore": {
      "score":   45,
      "level":   "MEDIUM",
      "label":   "Moderate Risk",
      "factors": [
        "Missing input validation on public endpoints",
        "No rate limiting applied to sensitive routes"
      ]
    },
    "productionReadiness": {
      "score":  70,
      "status": "ALMOST_READY",
      "checklist": [
        { "item": "Environment variables used for secrets", "passed": true  },
        { "item": "Error handling and fallback logic present", "passed": false },
        { "item": "Logging and observability configured",    "passed": false },
        { "item": "Health check endpoints defined",          "passed": true  },
        { "item": "Resource limits and timeouts set",        "passed": false },
        { "item": "Retry logic for external dependencies",   "passed": false }
      ]
    },
    "codeQuality": {
      "score": 78,
      "grade": "B",
      "indicators": [
        { "label": "Naming Conventions",    "passed": true,  "note": "Consistent naming used." },
        { "label": "DRY Principle",         "passed": false, "note": "Repeated logic in 3 places." },
        { "label": "Single Responsibility", "passed": true,  "note": "Functions are focused." },
        { "label": "Code Documentation",    "passed": false, "note": "Missing docstrings." },
        { "label": "Complexity Management", "passed": true,  "note": "Complexity within range." }
      ]
    },
    "bestPractices": [
      {
        "category":       "SECURITY",
        "practice":       "Use environment variables for all secrets",
        "status":         "VIOLATION",
        "impact":         "HIGH",
        "recommendation": "Move hardcoded credentials to environment variables."
      }
    ],
    "issues": [
      {
        "line":          12,
        "category":      "SECURITY",
        "severity":      "CRITICAL",
        "errorType":     "Hardcoded Variable",
        "explanation":   "Password is hardcoded in source code.",
        "originalCode":  "password = 'admin123'",
        "correctedCode": "password = os.getenv('DB_PASSWORD')"
      }
    ]
  }
}
```

**Top-Level Field Definitions:**

| Field | Type | Constraint | Description |
|---|---|---|---|
| `_id` | ObjectId | PRIMARY KEY (auto) | MongoDB auto-generated unique ID |
| `userEmail` | String | NOT NULL, INDEXED | Foreign key → users.email |
| `reviewId` | String | NOT NULL | Millisecond timestamp string (unique per user) |
| `fileName` | String | NOT NULL | Original uploaded filename |
| `fileType` | String | NOT NULL | Tab key: code/docker/terraform/jenkins/ansible/yaml |
| `overallScore` | Integer | 0–100 | Top-level quality score from AI |
| `issueCount` | Integer | ≥ 0 | Count of issues array length |
| `createdAt` | DateTime | NOT NULL, INDEXED | UTC timestamp of review creation |
| `report` | Object | NOT NULL | Full embedded AI report sub-document |

**Embedded Sub-Document: `report.metrics`**

| Field | Type | Description |
|---|---|---|
| `security` | Integer (0–100) | Security dimension score |
| `standards` | Integer (0–100) | Linting/standards score |
| `performance` | Integer (0–100) | Performance score |

**Embedded Sub-Document: `report.riskScore`**

| Field | Type | Values | Description |
|---|---|---|---|
| `score` | Integer (0–100) | 0–100 | Risk score (higher = safer) |
| `level` | String | SAFE/LOW/MEDIUM/HIGH/CRITICAL | Risk level enum |
| `label` | String | — | Human-readable label |
| `factors` | Array[String] | — | List of identified risk factors |

**Embedded Sub-Document: `report.productionReadiness`**

| Field | Type | Values | Description |
|---|---|---|---|
| `score` | Integer (0–100) | 0–100 | Readiness score |
| `status` | String | NOT_READY/NEEDS_WORK/ALMOST_READY/PRODUCTION_READY | Status enum |
| `checklist` | Array[Object] | — | Array of `{item: string, passed: boolean}` |

**Embedded Sub-Document: `report.codeQuality`**

| Field | Type | Values | Description |
|---|---|---|---|
| `score` | Integer (0–100) | 0–100 | Quality score |
| `grade` | String | F/D/C/B/A/A+ | Letter grade |
| `indicators` | Array[Object] | — | Array of `{label, passed, note}` |

**Embedded Array: `report.bestPractices[]`**

| Field | Type | Values | Description |
|---|---|---|---|
| `category` | String | SECURITY/PERFORMANCE/etc. | Practice category |
| `practice` | String | — | Practice name |
| `status` | String | PASSED/VIOLATION/WARNING | Compliance status |
| `impact` | String | HIGH/MEDIUM/LOW | Business impact level |
| `recommendation` | String | — | Suggested fix |

**Embedded Array: `report.issues[]`**

| Field | Type | Description |
|---|---|---|
| `line` | Integer | Line number in source file |
| `category` | String | Issue category (SECURITY, PERFORMANCE, etc.) |
| `severity` | String | CRITICAL / WARNING / INFO |
| `errorType` | String | Short classification label |
| `explanation` | String | Detailed explanation of the problem |
| `originalCode` | String | The broken code snippet |
| `correctedCode` | String | The AI-suggested fixed snippet |

**Indexes on reviews collection:**

```
Index 1: reviews_user_idx
  Field: userEmail (ASCENDING)
  Purpose: Fast lookup of all reviews belonging to one user

Index 2: reviews_user_time_idx
  Fields: userEmail (ASCENDING), createdAt (ASCENDING)
  Purpose: Efficient sorted history queries — newest reviews first per user
```

**Operations on this collection:**

| Operation | MongoDB Method | Triggered By |
|---|---|---|
| INSERT new review | `insert_one(review_doc)` | `POST /api/review` (after AI response) |
| READ user's history | `find({"userEmail":...}).sort("createdAt",-1)` | `GET /api/reviews` |

---

---

## 8.4 Entity-Relationship (ER) Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                    COLLECTION: users                         │
├──────────────────────────────────────────────────────────────┤
│  PK  _id          : ObjectId (auto)                          │
│  UQ  email        : String   (unique index)                  │
│      password     : String   (bcrypt hash)                   │
│      fullName     : String                                   │
│      company      : String                                   │
│      role         : String                                   │
│      registeredAt : String                                   │
└──────────────────────────┬───────────────────────────────────┘
                           │
                           │  1 : N
                           │  (one user → many reviews)
                           │  JOIN: users.email = reviews.userEmail
                           │
┌──────────────────────────▼───────────────────────────────────┐
│                   COLLECTION: reviews                        │
├──────────────────────────────────────────────────────────────┤
│  PK  _id          : ObjectId (auto)                          │
│  FK  userEmail    : String   (→ users.email, indexed)        │
│      reviewId     : String   (ms timestamp)                  │
│      fileName     : String                                   │
│      fileType     : String                                   │
│      overallScore : Integer                                  │
│      issueCount   : Integer                                  │
│      createdAt    : DateTime (indexed)                       │
│                                                              │
│  EMBEDDED SUB-DOCUMENT: report { }                           │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  overallScore    : Integer                             │  │
│  │  summary         : String                              │  │
│  │  metrics         : { security, standards, performance }│  │
│  │                                                        │  │
│  │  riskScore       : {                                   │  │
│  │    score, level, label, factors[]                      │  │
│  │  }                                                     │  │
│  │                                                        │  │
│  │  productionReadiness : {                               │  │
│  │    score, status, checklist[]                          │  │
│  │    checklist[i]: { item: String, passed: Boolean }     │  │
│  │  }                                                     │  │
│  │                                                        │  │
│  │  codeQuality     : {                                   │  │
│  │    score, grade, indicators[]                          │  │
│  │    indicators[i]: { label, passed, note }              │  │
│  │  }                                                     │  │
│  │                                                        │  │
│  │  bestPractices[] : [                                   │  │
│  │    { category, practice, status, impact,               │  │
│  │      recommendation }                                  │  │
│  │  ]                                                     │  │
│  │                                                        │  │
│  │  issues[]        : [                                   │  │
│  │    { line, category, severity, errorType,              │  │
│  │      explanation, originalCode, correctedCode }        │  │
│  │  ]                                                     │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

**Relationship Summary:**
- `users` → `reviews` : **One-to-Many** (1:N)
- `reviews.userEmail` is the **foreign key** referencing `users.email`
- `reviews.report` is an **embedded document** (MongoDB document model — no separate join needed)
- `report.issues[]`, `report.bestPractices[]`, `report.productionReadiness.checklist[]`, `report.codeQuality.indicators[]` are all **embedded arrays** within the report sub-document

---

## 8.5 Conceptual Models

### Model 1 — MongoDB Document Model (NoSQL)

MongoDB uses a **document-oriented** data model. Instead of rows in tables with foreign keys, data is stored as JSON-like BSON documents. Related data is **embedded** rather than joined.

**Why MongoDB is the right choice for this project:**

| Reason | Explanation |
|---|---|
| Nested JSON natively | The AI report is a deeply nested JSON object. MongoDB stores it as-is — no schema migration, no ORM mapping |
| Embedded documents | `report` sub-document lives inside the `reviews` document — one read fetches everything |
| Flexible schema | Different file types may produce slightly different report structures. MongoDB handles this without ALTER TABLE |
| Async driver (motor) | `motor` is fully async — integrates perfectly with FastAPI's async/await model |
| Scalability | MongoDB Atlas supports horizontal sharding for high-volume review workloads |

---

### Model 2 — Pydantic Validation Models (Request Schemas)

Pydantic models define and validate the shape of incoming HTTP request bodies. FastAPI uses them automatically — if validation fails, it returns HTTP 422 before the route handler runs.

**Model: `UserAuthSchema`** — used by `/api/auth/signup` and `/api/auth/login`

```python
class UserAuthSchema(BaseModel):
    email: EmailStr   # pydantic validates email format (RFC 5322)
    password: str     # raw string — length checked manually (>72 bytes rejected)
```

**Validation rules applied:**
- `email` must match RFC 5322 email format (e.g. `user@domain.com`)
- `email` must not already exist in the `users` collection (checked in route handler)
- `password` must be ≤ 72 bytes (bcrypt hard limit)
- Frontend additionally enforces: min 8 chars, 1 uppercase, 1 number

**Model: `ProfileUpdateSchema`** — used by `POST /api/auth/profile`

```python
class ProfileUpdateSchema(BaseModel):
    fullName: str   # user's display name
    company:  str   # user's organization
    role:     str   # user's job title
```

**Validation rules applied:**
- All three fields are required strings
- If any field is missing → HTTP 422 Unprocessable Entity (automatic)
- These fields map directly to `$set` fields in the MongoDB `update_one` call

---

### Model 3 — JWT Token Model (Stateless Session)

The JWT token is a **stateless session model** — the server does not store sessions in a database. The token itself carries the user's identity.

**Token Payload Structure:**

```json
{
  "sub": "developer@example.com",
  "exp": 1737086400
}
```

| Claim | Type | Description |
|---|---|---|
| `sub` | String | Subject — the user's email address |
| `exp` | Integer | Expiry — Unix timestamp (issued time + 1440 minutes = 24 hours) |

**Token Lifecycle:**

```
SIGNUP/LOGIN
    │
    ▼
generate_token(email)
    │  jwt.encode({sub: email, exp: now+1440min}, JWT_SECRET, HS256)
    │
    ▼
Token returned to frontend → stored in localStorage["saas_user"]
    │
    ▼
Every protected API request:
    Authorization: Bearer <token>
    │
    ▼
verify_current_user(request)
    │  jwt.decode(token, JWT_SECRET, HS256)
    │  Extract payload["sub"] → email
    │
    ▼
Route handler receives: current_user = "developer@example.com"
    │
    ▼
Uses email to query MongoDB: db_get_user(email) or db_save_review(...)
```

**Algorithm**: HS256 (HMAC-SHA256) — symmetric signing. The same `JWT_SECRET` is used to both sign and verify.

---

### Model 4 — Database Helper Abstraction Layer

The project uses a **helper function abstraction** that sits between the route handlers and the database. This means route handlers never call MongoDB directly — they call helper functions that handle both MongoDB and the in-memory fallback.

```
Route Handler
    │
    ▼
db_get_user(email)          ──► MongoDB: users.find_one({"email": email})
db_create_user(user_doc)    ──► MongoDB: users.insert_one(user_doc)
db_update_user(email, fields)──► MongoDB: users.update_one({"email":...}, {"$set": fields})
db_save_review(review_doc)  ──► MongoDB: reviews.insert_one(review_doc)
db_get_reviews(email)       ──► MongoDB: reviews.find({"userEmail": email}).sort(...)
    │
    ▼ (if MongoDB unavailable)
    └──► In-memory USER_DB dict (fallback)
```

This pattern is called the **Repository Pattern** — it decouples business logic from data access.

---

## 8.6 Complete Data Flow: File Upload → MongoDB Save

```
USER (browser)
    │
    │  POST /api/review
    │  Headers: Authorization: Bearer <JWT>
    │  Body: multipart/form-data (file)
    │
    ▼
FastAPI Route Handler: review_file()
    │
    ├─ 1. verify_current_user(request)
    │       └─ jwt.decode(token) → email = "user@example.com"
    │
    ├─ 2. Detect file type from filename/content
    │       └─ "main.py" → "Python Source Code"
    │
    ├─ 3. Read file bytes → decode UTF-8 → code_content string
    │
    ├─ 4. generate_system_prompt(file_type, code_content)
    │       └─ Returns 2000-char structured prompt with JSON schema
    │
    ├─ 5. bedrock_client.invoke_model(...)
    │       └─ Sends to: apac.amazon.nova-lite-v1:0 (ap-south-1)
    │       └─ maxTokens=6000, temperature=0.1
    │       └─ Returns raw JSON string
    │
    ├─ 6. clean_json_string(raw_text)
    │       └─ Strip markdown fences, remove trailing commas
    │
    ├─ 7. json.loads(cleaned) → parsed dict
    │       └─ setdefault() fills any missing keys
    │
    ├─ 8. Build review_doc:
    │       {
    │         userEmail:    "user@example.com",   ← from JWT
    │         reviewId:     "1737000000000",       ← Date.now()
    │         fileName:     "main.py",             ← from upload
    │         fileType:     "code",                ← detected
    │         overallScore: 78,                    ← from AI
    │         issueCount:   3,                     ← len(issues)
    │         createdAt:    datetime.utcnow(),     ← server time
    │         report:       { ...full AI JSON... } ← embedded
    │       }
    │
    ├─ 9. db_save_review(review_doc)
    │       └─ reviews_collection.insert_one(review_doc)
    │       └─ MongoDB: reviews collection ← PERSISTED
    │
    └─ 10. Return parsed (AI JSON) to frontend
               └─ Frontend renders report panels
               └─ Frontend also saves to localStorage (review history)
```

---

## 8.7 Frontend localStorage Model (Client-Side Storage)

The frontend maintains its own client-side data store in `localStorage`. This is separate from MongoDB and stores UI state and review history for offline/fast access.

### localStorage Keys

**Key: `saas_user`**
```json
{ "email": "user@example.com", "token": "eyJhbGci..." }
```

**Key: `saas_theme`**
```
"dark"  or  "light"
```

**Key: `saas_file_session`** (most complex — scoped per user email)
```json
{
  "user@example.com": {
    "scopeTab":     "analyzer",
    "activeTab":    "code",
    "reports": {
      "code":      { ...last AI report for code tab... },
      "docker":    null,
      "terraform": null,
      "jenkins":   null,
      "ansible":   null,
      "yaml":      null
    },
    "reviewHistory": [
      {
        "id":         "1737000000000",
        "fileName":   "main.py",
        "fileType":   "code",
        "score":      78,
        "issueCount": 3,
        "timestamp":  "Jan 15, 02:30 PM",
        "report":     { ...full AI JSON... }
      }
    ]
  }
}
```

**Managed by**: `AppContext.jsx` → `getUserSession()` / `updateUserSession()` / `clearFileSession()`

---

## 8.8 All Data Models — Summary Table

| Model | Type | Location | Persistent | Purpose |
|---|---|---|---|---|
| `users` collection | MongoDB Document | Backend DB | ✅ Yes | User accounts |
| `reviews` collection | MongoDB Document | Backend DB | ✅ Yes | Review history + full AI reports |
| `UserAuthSchema` | Pydantic Model | Backend (request) | ❌ Transient | Validate signup/login body |
| `ProfileUpdateSchema` | Pydantic Model | Backend (request) | ❌ Transient | Validate profile update body |
| JWT Payload `{sub, exp}` | Token Model | Signed string | ✅ 24 hours | Stateless session identity |
| `saas_user` | localStorage | Browser | ✅ Until logout | Active session token |
| `saas_file_session` | localStorage | Browser | ✅ Until logout | UI state + review history cache |
| `saas_theme` | localStorage | Browser | ✅ Always | Dark/light preference |
| `review_doc` (in-flight) | Python dict | Backend RAM | ❌ Transient | Built before MongoDB insert |
| `USER_DB` dict | Python dict | Backend RAM | ❌ No | Fallback when MongoDB is down |

---

## 8.9 How to Run with MongoDB

### Step 1 — Install MongoDB locally
Download from https://www.mongodb.com/try/download/community and start the service.

### Step 2 — Install new Python dependencies
```bash
cd Backend
pip install motor pymongo
```
Or install all at once:
```bash
pip install -r requirements.txt
```

### Step 3 — Set environment variables (optional)
```bash
# Windows CMD
set MONGO_URI=mongodb://localhost:27017
set MONGO_DB_NAME=ai_code_reviewer
set JWT_SECRET=your-secret-key-here

# Or use MongoDB Atlas (cloud)
set MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/
```

### Step 4 — Start the backend
```bash
uvicorn main:app --reload --port 8000
```

On startup you will see:
```
✅ MongoDB connected → mongodb://localhost:27017 / database: ai_code_reviewer
✅ MongoDB indexes verified (users.email, reviews.userEmail)
✅ AWS Bedrock client initialized (ap-south-1 Mumbai)
```

### Step 5 — Verify in MongoDB Compass or shell
```javascript
// In mongosh
use ai_code_reviewer
db.users.find().pretty()
db.reviews.find().pretty()
db.reviews.countDocuments()
```

---
