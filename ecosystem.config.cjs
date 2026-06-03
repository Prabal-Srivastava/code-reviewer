// PM2 Ecosystem — AI DevOps Code Reviewer
// Usage:
//   pm2 start ecosystem.config.cjs
//   pm2 save
//   pm2 startup   ← paste the generated command as sudo to enable autostart
//
// Assumes:
//   • Python venv lives at  /var/www/code-reviewer/Backend/venv
//   • Built frontend lives at  /var/www/code-reviewer/Frontend/dist  (served by Nginx)
//   • .env file is present inside Backend/
//   • App domain: code-review.ddns.net  (Nginx handles TLS + static files)

module.exports = {
  apps: [
    {
      // ── FastAPI / Uvicorn backend ──────────────────────────────────────
      name: 'code-reviewer-api',
      script: '/home/ubuntu/code-reviewer/venv/bin/uvicorn',
      args: 'main:app --host 127.0.0.1 --port 8000 --workers 2 --loop uvloop',
      cwd: '/home/ubuntu/code-reviewer/Backend',
      interpreter: 'none',          // script IS the interpreter
      env: {
        PYTHONUNBUFFERED: '1',
        ENVIRONMENT: 'production',
      },
      // ── Process management ─────────────────────────────────────────────
      instances: 1,                 // one PM2 entry, uvicorn handles --workers
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      restart_delay: 3000,
      // ── Logging ────────────────────────────────────────────────────────
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      error_file: '/home/ubuntu/code-reviewer/logs/api-error.log',
      out_file:   '/home/ubuntu/code-reviewer/logs/api-out.log',
      merge_logs: true,
    },
  ],
}
