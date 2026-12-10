# Deploying Khabri Dost on a VPS

For a Linux VPS (Ubuntu 24.04 or similar) with nginx in front of the Node server. Nothing here has been run
against the production server by the developers; follow it once on a staging copy first if you can.

## 1. What runs where

| Piece | Where |
|---|---|
| Node server (`server.ts`): pages with head tags, sitemaps, RSS, API, scheduler | systemd service `khabri-dost`, port 3000, localhost only |
| nginx: HTTPS, compression, request size limits | ports 80/443, proxies to 127.0.0.1:3000 |
| Firestore + Auth | Firebase (Google); rules and indexes are deployed from this repo |
| Uploaded e-paper PDFs | `UPLOAD_DIR` on the server disk (back it up, see section 7) |

## 2. One-time server set-up

```bash
sudo apt update && sudo apt install -y nginx git
# Node 22 LTS (https://nodejs.org/en/download/package-manager)
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs
sudo useradd --system --create-home --home-dir /srv/khabri-dost kd
sudo mkdir -p /etc/khabri-dost /var/lib/khabri-dost/uploads && sudo chown kd:kd /var/lib/khabri-dost/uploads
sudo -u kd git clone https://github.com/webtechroshan/khabri-dost-claude.git /srv/khabri-dost/app
```

## 3. Configuration (`/etc/khabri-dost/env`, mode 600, owner root)

```bash
NODE_ENV=production
PORT=3000
HOST=127.0.0.1
SITE_URL=https://example.com        # required: this site's public address
OWNER_EMAILS=owner@example.com     # required: owner Google accounts, comma-separated (also needed for npm run build)
TRUST_PROXY=loopback
UPLOAD_DIR=/var/lib/khabri-dost/uploads
# Optional:
# GEMINI_API_KEY=...            (AI suggestions in the editor)
# GEMINI_MODEL=...              (check the current model id in Google AI Studio)
# FIREBASE_SERVICE_ACCOUNT_FILE=/etc/khabri-dost/service-account.json   (scheduled publishing)
```

Service account (only for scheduled publishing): Firebase console → Project settings → Service accounts →
Generate new private key. Copy it to `/etc/khabri-dost/service-account.json`, then
`sudo chown root:kd /etc/khabri-dost/service-account.json && sudo chmod 640 /etc/khabri-dost/service-account.json`.
Never commit it or paste it into the newsroom. Details: `docs/design-blueprint/25_SCHEDULED_PUBLISHING.md`.

## 4. Build and start

```bash
cd /srv/khabri-dost/app
sudo -u kd npm ci
# The browser app needs the owner list at build time (same value as in /etc/khabri-dost/env):
sudo -u kd env OWNER_EMAILS="$(sudo grep -oP '^OWNER_EMAILS=\K.*' /etc/khabri-dost/env)" npm run build
```

`npm start` runs `node app.mjs`, which loads `server.ts` through `tsx` (a runtime dependency). On hosts that start a Node app from an entry file (Hostinger Business/Cloud "Web Apps"), set the entry file to `app.mjs` and the build command to `npm run build`.

`/etc/systemd/system/khabri-dost.service`:

```ini
[Unit]
Description=Khabri Dost web server
After=network-online.target

[Service]
User=kd
WorkingDirectory=/srv/khabri-dost/app
EnvironmentFile=/etc/khabri-dost/env
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=3
NoNewPrivileges=true
ProtectSystem=full
ReadWritePaths=/var/lib/khabri-dost/uploads

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload && sudo systemctl enable --now khabri-dost
curl -s http://127.0.0.1:3000/api/health     # {"status":"ok",...,"scheduler":"on"|"off"}
```

PM2 instead of systemd also works: `pm2 start npm --name khabri-dost -- start` with the same environment, then
`pm2 save && pm2 startup`. Use one of the two, not both.

## 5. nginx

`/etc/nginx/sites-available/khabri-dost` (then link it into `sites-enabled` and `sudo nginx -t && sudo systemctl reload nginx`):

```nginx
server {
    listen 80;
    server_name khabridost.com www.khabridost.com;
    client_max_body_size 45m;          # e-paper PDFs up to 40 MB
    gzip on;
    gzip_types text/css application/javascript application/json application/xml image/svg+xml;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
    }
}
```

HTTPS: `sudo apt install -y certbot python3-certbot-nginx && sudo certbot --nginx -d khabridost.com -d www.khabridost.com`.
The server already sends CSP, HSTS and the other security headers; do not add a second CSP in nginx.

## 6. Firebase (from any machine with the Firebase CLI, signed in as the owner)

```bash
npm run deploy:firestore
```

The project keeps its data in a **named** database (`firestoreDatabaseId` in `firebase-applet-config.json`), so a
plain `firebase deploy` would target `(default)`. The script reads the project and database from that file.
Only one part: `npm run deploy:firestore -- rules` or `-- indexes`. Deploy the rules together with the new server:
they are stricter than older versions of the site expect.

Run this after every merge that changes `firestore.rules` or `firestore.indexes.json`. Also restrict the
browser API key to your domains in Google Cloud console, and watch Firestore usage for the first days.

## 7. Backups

| What | How | When |
|---|---|---|
| Firestore | `gcloud firestore export gs://<bucket>/backups/$(date +%F) --database=<databaseId>` (needs a Cloud Storage bucket and the Blaze plan) | daily (cron or Cloud Scheduler) |
| Uploaded PDFs | `rsync -a /var/lib/khabri-dost/uploads/ <backup-host>:/backups/khabri-dost/uploads/` | daily |
| Configuration | copy `/etc/khabri-dost/` to a safe place (it holds secrets: encrypt it) | after each change |

Test a restore once: `gcloud firestore import gs://<bucket>/backups/<date>` into a **separate test project**.

## 8. Updating and rolling back

Update:

```bash
cd /srv/khabri-dost/app
sudo -u kd git fetch --tags && sudo -u kd git checkout <release-tag-or-commit>
sudo -u kd npm ci && sudo -u kd npm run build && sudo systemctl restart khabri-dost
curl -s http://127.0.0.1:3000/api/health
```

Roll back: the same commands with the previous tag or commit. Write the deployed commit down before every
update (`git rev-parse HEAD`). If a rules change caused the problem, deploy the previous `firestore.rules`
with the command in section 6.

## 9. Monitoring

- **Errors**: browser errors and server crashes are written to the service log as JSON lines:
  `journalctl -u khabri-dost --since today | grep -E 'client-error|server-uncaught|server-unhandled'`.
- **Uptime**: add `https://khabridost.com/api/health` to an uptime checker (for example a free UptimeRobot
  account) with an alert to your email or phone.
- **Firestore usage and cost**: Firebase console → Usage and billing.
- A hosted error tracker (such as Sentry) can be added later; it needs an account and a privacy review.
