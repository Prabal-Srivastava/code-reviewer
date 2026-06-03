# Production Deployment Guide
**Stack:** React (Vite) · FastAPI (Uvicorn) · PM2 · Nginx · MongoDB
**OS:** Ubuntu 22.04 / 24.04
**Project path on server:** `/home/ubuntu/code-reviewer/`

---

## STEP 1 — Update the system

```bash
sudo apt update
```

```bash
sudo apt upgrade -y
```

---

## STEP 2 — Install build dependencies

```bash
sudo apt install -y build-essential
```

```bash
sudo apt install -y libssl-dev zlib1g-dev libbz2-dev libreadline-dev libsqlite3-dev
```

```bash
sudo apt install -y wget curl git
```

```bash
sudo apt install -y llvm libncurses5-dev libncursesw5-dev xz-utils
```

```bash
sudo apt install -y tk-dev libffi-dev liblzma-dev
```

---

## STEP 3 — Create swap space (needed to compile Python on small instances)

```bash
sudo fallocate -l 2G /swapfile
```

```bash
sudo chmod 600 /swapfile
```

```bash
sudo mkswap /swapfile
```

```bash
sudo swapon /swapfile
```

```bash
free -h
```

---

## STEP 4 — Install pyenv

```bash
curl https://pyenv.run | bash
```

Add pyenv to your shell — run these 4 commands one by one:

```bash
echo 'export PYENV_ROOT="$HOME/.pyenv"' >> ~/.bashrc
```

```bash
echo '[[ -d $PYENV_ROOT/bin ]] && export PATH="$PYENV_ROOT/bin:$PATH"' >> ~/.bashrc
```

```bash
echo 'eval "$(pyenv init -)"' >> ~/.bashrc
```

```bash
echo 'eval "$(pyenv virtualenv-init -)"' >> ~/.bashrc
```

Apply the changes:

```bash
source ~/.bashrc
```

Verify pyenv is working:

```bash
pyenv --version
```

---

## STEP 5 — Install Python 3.11

```bash
pyenv install 3.11.9
```

> This compiles from source — takes 5–10 minutes. Normal on small instances.

```bash
pyenv global 3.11.9
```

```bash
source ~/.bashrc
```

Verify:

```bash
python3 --version
```

```bash
python3 -m pip --version
```

---

## STEP 6 — Install Nginx

```bash
sudo apt install -y nginx
```

```bash
sudo systemctl enable nginx
```

```bash
sudo systemctl start nginx
```

```bash
sudo systemctl status nginx
```

---

## STEP 7 — Install Node.js 20 LTS

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
```

```bash
sudo apt install -y nodejs
```

```bash
node --version
```

```bash
npm --version
```

---

## STEP 8 — Install PM2

```bash
sudo npm install -g pm2
```

```bash
pm2 --version
```

---

## STEP 9 — Install MongoDB 7

```bash
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor
```

```bash
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
```

```bash
sudo apt update
```

```bash
sudo apt install -y mongodb-org
```

```bash
sudo systemctl enable mongod
```

```bash
sudo systemctl start mongod
```

```bash
sudo systemctl status mongod
```

---

## STEP 10 — Upload the project

Run this from your **local Windows machine** (Git Bash or WSL):

```bash
rsync -avz --exclude node_modules --exclude venv --exclude __pycache__ "d:/code review/" ubuntu@YOUR_SERVER_IP:/home/ubuntu/code-reviewer/
```

> Replace `YOUR_SERVER_IP` with your actual server IP.
> If rsync is not available, use WinSCP or FileZilla to copy the files.

---

## STEP 11 — Fix Nginx permission (one-time)

Nginx runs as `www-data` and cannot read `/home/ubuntu/` by default. This causes 403 errors.

```bash
chmod 755 /home/ubuntu
```

---

## STEP 12 — Backend setup

```bash
cd /home/ubuntu/code-reviewer/Backend
```

```bash
python3 -m venv venv
```

```bash
source venv/bin/activate
```

```bash
pip install --upgrade pip
```

```bash
pip install -r requirements.txt
```

```bash
cp .env.production .env
```

```bash
nano .env
```

> Fill in: `JWT_SECRET`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `ALLOWED_ORIGINS`, `MONGO_URI`

Generate a strong JWT_SECRET and paste it into .env:

```bash
python3 -c "import secrets; print(secrets.token_hex(64))"
```

```bash
deactivate
```

---

## STEP 13 — Frontend build

```bash
cd /home/ubuntu/code-reviewer/Frontend
```

```bash
npm install
```

```bash
npm run build
```

> Output goes to `/home/ubuntu/code-reviewer/Frontend/dist/` — served by Nginx.

---

## STEP 14 — PM2 log directory

```bash
sudo mkdir -p /var/log/pm2
```

```bash
sudo chown $USER:$USER /var/log/pm2
```

---

## STEP 15 — Start the backend with PM2

```bash
cd /home/ubuntu/code-reviewer
```

```bash
pm2 start ecosystem.config.cjs
```

```bash
pm2 status
```

```bash
pm2 logs code-reviewer-api --lines 30
```

Save and enable auto-start on reboot:

```bash
pm2 save
```

```bash
pm2 startup
```

> Copy-paste the `sudo` command that PM2 prints and run it.

---

## STEP 16 — Nginx configuration

```bash
sudo cp /home/ubuntu/code-reviewer/nginx.conf /etc/nginx/sites-available/code-reviewer
```

```bash
sudo ln -s /etc/nginx/sites-available/code-reviewer /etc/nginx/sites-enabled/
```

```bash
sudo rm -f /etc/nginx/sites-enabled/default
```

```bash
sudo nginx -t
```

```bash
sudo systemctl reload nginx
```

---

## STEP 17 — Firewall

```bash
sudo ufw allow OpenSSH
```

```bash
sudo ufw allow 'Nginx Full'
```

```bash
sudo ufw enable
```

```bash
sudo ufw status
```

---

## STEP 18 — Verify everything is working

```bash
pm2 status
```

```bash
sudo systemctl status nginx
```

```bash
sudo systemctl status mongod
```

Test the API (expect HTTP 400, not 502/504):

```bash
curl http://code-review.ddns.net/api/auth/login -H "Content-Type: application/json" -d '{"email":"test@test.com","password":"wrong"}' -w "\nHTTP %{http_code}\n"
```

---

## STEP 19 — Updating the app later

From your local machine:

```bash
rsync -avz --exclude node_modules --exclude venv --exclude __pycache__ "d:/code review/" ubuntu@YOUR_SERVER_IP:/home/ubuntu/code-reviewer/
```

Rebuild frontend:

```bash
cd /home/ubuntu/code-reviewer/Frontend
```

```bash
npm install
```

```bash
npm run build
```

Restart backend:

```bash
pm2 restart code-reviewer-api
```

Reload Nginx if config changed:

```bash
sudo nginx -t && sudo systemctl reload nginx
```

---

## Directory layout on server

```
/home/ubuntu/code-reviewer/
├── Backend/
│   ├── main.py
│   ├── .env                  ← production secrets (not in git)
│   ├── requirements.txt
│   └── venv/                 ← Python venv (uvicorn lives here)
├── Frontend/
│   ├── dist/                 ← served by Nginx
│   └── ...
├── ecosystem.config.cjs      ← PM2 config
└── nginx.conf                ← copied to /etc/nginx/sites-available/
```

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `pyenv: command not found` | Run `source ~/.bashrc` and retry |
| Python install takes long | Normal — compiles from source, wait 5–10 mins |
| `python3 --version` shows wrong version | Run `pyenv global 3.11.9` then `source ~/.bashrc` |
| 403 Forbidden | Run `chmod 755 /home/ubuntu` (Step 11) |
| 502 Bad Gateway | Backend not running — check `pm2 logs code-reviewer-api` |
| `Script not found: .../uvicorn` | venv not created — redo Step 12 |
| MongoDB not connecting | Check `sudo systemctl status mongod` and your `.env` MONGO_URI |
| Port 8000 not reachable | Check `pm2 status` and `sudo ufw status` |
