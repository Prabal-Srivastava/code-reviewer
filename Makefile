# ═══════════════════════════════════════════════════════════════════════════════
# Makefile — AI DevOps Code Reviewer
# Usage:  make <target>
# ═══════════════════════════════════════════════════════════════════════════════

.PHONY: help install dev build start stop restart logs deploy

PYTHON   := Backend/venv/bin/python
PIP      := Backend/venv/bin/pip
UVICORN  := Backend/venv/bin/uvicorn

help:                      ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*##' $(MAKEFILE_LIST) | \
	  awk 'BEGIN {FS = ":.*##"}; {printf "  \033[36m%-14s\033[0m %s\n", $$1, $$2}'

# ── Local development ────────────────────────────────────────────────────────

install:                   ## Install all dependencies (backend + frontend)
	python3.11 -m venv Backend/venv
	$(PIP) install --upgrade pip
	$(PIP) install -r Backend/requirements.txt
	cd Frontend && npm install

dev-api:                   ## Start FastAPI dev server (hot-reload)
	cd Backend && ../$(UVICORN) main:app --reload --host 127.0.0.1 --port 8000

dev-ui:                    ## Start Vite dev server
	cd Frontend && npm run dev

# ── Production ───────────────────────────────────────────────────────────────

build:                     ## Build frontend for production
	cd Frontend && npm run build

start:                     ## Start backend via PM2
	pm2 start ecosystem.config.cjs
	pm2 save

stop:                      ## Stop backend via PM2
	pm2 stop code-reviewer-api

restart:                   ## Restart backend via PM2
	pm2 restart code-reviewer-api

logs:                      ## Tail PM2 logs
	pm2 logs code-reviewer-api --lines 50

deploy:                    ## Full production deploy (build + restart)
	cd Frontend && npm install && npm run build
	cd Backend && $(PIP) install -r requirements.txt
	pm2 restart code-reviewer-api
	@echo "✅  Deploy complete"
