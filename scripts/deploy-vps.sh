#!/usr/bin/env bash
set -euo pipefail
# First installation only. An existing installation needs a staged release and backup.
cd /opt/havocx
[[ "$(id -u)" == 0 ]] || { echo "Run with sudo."; exit 1; }
for unit in havocx-backend havocx-frontend; do
  if systemctl is-active --quiet "$unit"; then echo "Existing installation: use a staged release."; exit 1; fi
done
for port in 4311 4312; do
  if ss -H -ltn "sport = :$port" | grep -q .; then echo "Port $port is occupied."; exit 1; fi
done
if [[ "${1:-}" == "--configure" ]]; then
  [[ -t 0 ]] || { echo "Interactive configuration requires a terminal."; exit 1; }
  for file in /etc/havocx/backend.env /etc/havocx/frontend.env /etc/havocx/smtp-password /var/lib/havocx/.msmtprc; do
    [[ ! -e "$file" ]] || { echo "Configuration already exists; refusing overwrite."; exit 1; }
  done
  if ! id havocx >/dev/null 2>&1; then useradd --system --create-home --home-dir /var/lib/havocx --shell /usr/sbin/nologin havocx; fi
  [[ "$(runuser -u postgres -- psql -XAtqc "SELECT count(*) FROM pg_roles WHERE rolname='havocx'")" == 0 ]] || { echo "Database role already exists; configure manually."; exit 1; }
  [[ "$(runuser -u postgres -- psql -XAtqc "SELECT count(*) FROM pg_database WHERE datname='havocx'")" == 0 ]] || { echo "Database already exists; configure manually."; exit 1; }
  read -r -p 'Verified Manan contact number in +international format (blank to add in CMS later): ' phone
  [[ -z "$phone" || "$phone" =~ ^\+[1-9][0-9]{7,14}$ ]] || { echo "Invalid phone format."; exit 1; }
  read -rs -p 'Spacemail mailbox SMTP password (hidden): ' mailbox_password; echo
  [[ -n "$mailbox_password" ]] || { echo "Mailbox password is required."; exit 1; }
  db_password=$(openssl rand -hex 32)
  cms_token=$(openssl rand -hex 32)
  admin_password=$(openssl rand -hex 24)
  checkout_secret=$(openssl rand -hex 32)
  # Only generated hexadecimal values are interpolated into SQL.
  runuser -u postgres -- psql -X -v ON_ERROR_STOP=1 -q <<SQL
CREATE ROLE havocx LOGIN PASSWORD '$db_password';
CREATE DATABASE havocx OWNER havocx;
SQL
  install -d -o root -g havocx -m 0750 /etc/havocx
  chmod 0755 /var/lib/havocx
  umask 027
  cat > /etc/havocx/backend.env <<ENV
NODE_ENV=production
DEPLOYMENT_MODE=vps
BIND_HOST=127.0.0.1
PORT=4312
DATABASE_URL=postgresql://havocx:$db_password@127.0.0.1:5432/havocx
DATABASE_SSL_MODE=disable
INTERNAL_CMS_TOKEN=$cms_token
ADMIN_EMAIL=manan@havocxagency.site
EMAIL_FROM=manan@havocxagency.site
EMAIL_TRANSPORT=msmtp
SITE_URL=https://havocxagency.site
CORS_ORIGINS=https://havocxagency.site
MEDIA_STORAGE_DIR=/var/lib/havocx/media
CONTACT_RATE_LIMIT_MAX=5
ENV
  cat > /etc/havocx/frontend.env <<ENV
NODE_ENV=production
SITE_URL=https://havocxagency.site
BACKEND_URL=http://127.0.0.1:4312
INTERNAL_CMS_TOKEN=$cms_token
ADMIN_PASSWORD=$admin_password
CHECKOUT_LINK_SECRET=$checkout_secret
CONTACT_PHONE=$phone
NEXT_TELEMETRY_DISABLED=1
ENV
  printf '%s\n' "$mailbox_password" > /etc/havocx/smtp-password
  chown root:havocx /etc/havocx/backend.env /etc/havocx/frontend.env /etc/havocx/smtp-password
  chmod 0640 /etc/havocx/backend.env /etc/havocx/frontend.env /etc/havocx/smtp-password
  install -o havocx -g havocx -m 0600 deploy/msmtprc /var/lib/havocx/.msmtprc
  unset mailbox_password db_password cms_token admin_password checkout_secret
  chown -R havocx:havocx /opt/havocx
fi
id havocx >/dev/null
for file in /etc/havocx/backend.env /etc/havocx/frontend.env /etc/havocx/smtp-password /var/lib/havocx/.msmtprc; do
  [[ -s "$file" ]] || { echo "Missing required configuration: $file"; exit 1; }
done
[[ -z "$(runuser -u havocx -- git status --porcelain)" ]] || { echo "Working tree is not clean."; exit 1; }
[[ -x /opt/havocx-node/bin/node && -x /opt/havocx-node/bin/npm && -x /usr/bin/msmtp ]] || { echo "Install isolated Node 22 runtime and msmtp; do not replace system Node."; exit 1; }
export PATH=/opt/havocx-node/bin:/usr/bin:/bin
/opt/havocx-node/bin/node -e 'const [major,minor]=process.versions.node.split(".").map(Number);if(major!==22||minor<13)process.exit(1)' || { echo "Node 22.13+ required."; exit 1; }
for file in /etc/havocx/backend.env /etc/havocx/frontend.env; do
  grep -qx 'SITE_URL=https://havocxagency.site' "$file" || { echo "Incorrect SITE_URL in $file"; exit 1; }
done
mkdir -p /var/lib/havocx/media
chown havocx:www-data /var/lib/havocx/media
chmod 2750 /var/lib/havocx/media
# Root-owned environment files must use shell-compatible KEY=value entries.
runuser -u havocx -- bash -c 'set -euo pipefail; export PATH=/opt/havocx-node/bin:/usr/bin:/bin; set -a; source /etc/havocx/backend.env; set +a; cd /opt/havocx/backend; npm ci --include=dev; npm run lint; npm run typecheck; npm run build; npm audit --omit=dev --audit-level=moderate; npm run db:migrate'
runuser -u havocx -- bash -c 'set -euo pipefail; export PATH=/opt/havocx-node/bin:/usr/bin:/bin; set -a; source /etc/havocx/frontend.env; set +a; cd /opt/havocx/frontend; npm ci --include=dev; npm run lint; npm run typecheck; npm run build; npm audit --omit=dev --audit-level=moderate; mkdir -p .next/cache'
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
