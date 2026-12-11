#!/usr/bin/env bash
set -euo pipefail
# First installation only. An existing installation needs a staged release and backup.
cd /opt/havocx
[[ "$(id -u)" == 0 ]] || { echo "Run with sudo."; exit 1; }
id havocx >/dev/null
for unit in havocx-backend havocx-frontend; do
  if systemctl is-active --quiet "$unit"; then echo "Existing installation: use a staged release."; exit 1; fi
done
for port in 4311 4312; do
  if ss -H -ltn "sport = :$port" | grep -q .; then echo "Port $port is occupied."; exit 1; fi
done
for file in /etc/havocx/backend.env /etc/havocx/frontend.env /etc/havocx/smtp-password /var/lib/havocx/.msmtprc; do
  [[ -s "$file" ]] || { echo "Missing required configuration: $file"; exit 1; }
done
[[ -z "$(git status --porcelain)" ]] || { echo "Working tree is not clean."; exit 1; }
[[ -x /usr/bin/node && -x /usr/bin/npm && -x /usr/bin/msmtp ]] || { echo "Install system Node, npm and msmtp."; exit 1; }
mkdir -p /var/lib/havocx/media
chown havocx:www-data /var/lib/havocx/media
chmod 2750 /var/lib/havocx/media
# Root-owned environment files must use shell-compatible KEY=value entries.
runuser -u havocx -- bash -c 'set -euo pipefail; set -a; source /etc/havocx/backend.env; set +a; cd /opt/havocx/backend; npm ci --include=dev; npm run check; npm audit --omit=dev --audit-level=high; npm run db:migrate'
runuser -u havocx -- bash -c 'set -euo pipefail; set -a; source /etc/havocx/frontend.env; set +a; cd /opt/havocx/frontend; npm ci --include=dev; npm run check; npm audit --omit=dev --audit-level=moderate; mkdir -p .next/cache'
install -m 0644 deploy/havocx-backend.service /etc/systemd/system/
install -m 0644 deploy/havocx-frontend.service /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now havocx-backend havocx-frontend
for attempt in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:4312/api/health >/dev/null && curl -fsS http://127.0.0.1:4311/ >/dev/null; then
    echo "Loopback health checks passed. Configure HTTPS and verify the full enquiry workflow before launch."
    exit 0
  fi
  sleep 1
done
echo "Health checks failed. Inspect systemctl status and journalctl."
exit 1
