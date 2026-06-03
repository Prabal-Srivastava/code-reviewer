# AI DevOps Code Reviewer

An AI-powered code review platform that audits Dockerfiles, Terraform, Jenkins pipelines, Ansible playbooks, Kubernetes manifests, and general source code using Amazon Bedrock (Nova Lite).

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, Tailwind CSS 4 |
| Backend | FastAPI, Uvicorn, Python 3.11 |
| AI | Amazon Bedrock — Nova Lite (`apac.amazon.nova-lite-v1:0`) |
| Database | MongoDB 7 (Motor async driver) |
| Process mgr | PM2 |
| Web server | Nginx + Certbot (Let's Encrypt) |

---

## Local development

### Prerequisites
- Python 3.11
- Node.js 20+
- MongoDB running on `localhost:27017`
- AWS credentials with Bedrock access (`ap-south-1`)

### Setup

```bash
# 1. Clone and enter the repo
git clone <repo-url>
cd "code review"

# 2. Backend
cd Backend
python3.11 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.production .env         # then fill in your real values
cd ..

# 3. Frontend
cd Frontend
npm install
cd ..
```

### Run

```bash
# Backend  (terminal 1)
cd Backend && source venv/bin/activate
uvicorn main:app --reload --host 127.0.0.1 --port 8000

# Frontend  (terminal 2)
cd Frontend && npm run dev
```

Open `http://localhost:5173` in your browser.

Or with Make (Linux/macOS):
```bash
make install
make dev-api   # terminal 1
make dev-ui    # terminal 2
```

---

## Production deployment

See **[DEPLOY.md](./DEPLOY.md)** for the full step-by-step guide covering:
- Server provisioning
- Python venv + pinned dependencies
- `npm run build` → Nginx static serving
- PM2 process management
- Nginx reverse proxy config
- Certbot / Let's Encrypt TLS

Quick reference:
```bash
make build    # build frontend
make deploy   # build + pip install + pm2 restart
make logs     # tail backend logs
```

---

## Environment variables

### Backend (`Backend/.env`)

| Variable | Required | Description |
|---|---|---|
| `JWT_SECRET` | ✅ | 64-char hex secret — generate with `python -c "import secrets; print(secrets.token_hex(64))"` |
| `MONGO_URI` | ✅ | MongoDB connection string |
| `MONGO_DB_NAME` | ✅ | Database name |
| `AWS_ACCESS_KEY_ID` | ✅ | AWS IAM key with Bedrock access |
| `AWS_SECRET_ACCESS_KEY` | ✅ | AWS IAM secret |
| `AWS_DEFAULT_REGION` | ✅ | Must be `ap-south-1` for Nova Lite APAC |
| `BEDROCK_MODEL_ID` | | Defaults to `apac.amazon.nova-lite-v1:0` |
| `ALLOWED_ORIGINS` | ✅ (prod) | Comma-separated allowed origins e.g. `https://yourdomain.com` |

### Frontend (`Frontend/.env`)

| Variable | Description |
|---|---|
| `VITE_API_URL` | API base URL. Leave empty in production (Nginx proxies `/api/`). Set to `http://localhost:8000` for local dev. |

---

## Project structure

```
.
├── Backend/
│   ├── main.py              # FastAPI app — all routes
│   ├── requirements.txt     # Pinned Python dependencies
│   ├── .env.production      # Env template (no real secrets)
│   └── venv/                # (gitignored)
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── utils/apiFetch.js
│   ├── .env                 # Local dev env
│   ├── .env.production      # Production env (empty VITE_API_URL)
│   └── dist/                # (gitignored — built by npm run build)
├── ecosystem.config.cjs     # PM2 config
├── nginx.conf               # Nginx site config
├── Makefile                 # Dev/deploy shortcuts
├── DEPLOY.md                # Full production deploy guide
└── .gitignore
```
