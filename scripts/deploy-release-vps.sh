#!/usr/bin/env bash
# Operator-run upgrade for the documented systemd topology. Builds in a separate checkout.
set -euo pipefail
[[ "$(id -u)" == 0 ]] || { echo "Run with sudo."; exit 1; }
sha="${1:-}"
[[ "$sha" =~ ^[a-f0-9]{40}$ ]] || { echo "Supply the full reviewed main SHA."; exit 1; }
base=/opt/havocx
release=/opt/havocx-releases/$sha
nodebin=/opt/havocx-node/bin
[[ -d "$base/.git" && -x "$nodebin/node" && -x "$nodebin/npm" ]] || { echo "Expected checkout or runtime missing."; exit 1; }
"$nodebin/node" -e 'const [a,b]=process.versions.node.split(".").map(Number);if(a!==22||b<13)process.exit(1)'
for unit in havocx-backend havocx-frontend; do
 systemctl is-active --quiet "$unit" || { echo "$unit is inactive."; exit 1; }
 systemctl show "$unit" -p ExecStart --value | grep -Fq "$nodebin/node" || { echo "Unexpected runtime for $unit."; exit 1; }
done
nginx -t >/dev/null 2>&1
runuser -u havocx -- git -C "$base" fetch origin main
runuser -u havocx -- git -C "$base" merge-base --is-ancestor "$sha" origin/main
[[ ! -e "$release" ]] || { echo "Release directory already exists; inspect it before retrying."; exit 1; }
install -d -o havocx -g havocx -m 0750 /opt/havocx-releases
runuser -u havocx -- git clone --no-hardlinks --no-checkout "$base" "$release"
runuser -u havocx -- git -C "$release" checkout --detach "$sha"
runuser -u havocx -- bash -c 'set -euo pipefail
 export PATH=/opt/havocx-node/bin:/usr/bin:/bin
 (set -a; source /etc/havocx/backend.env; set +a; cd "$1/backend"; npm ci --include=dev; npm run lint; npm run typecheck; npm run build)
 (set -a; source /etc/havocx/frontend.env; set +a; cd "$1/frontend"; npm ci --include=dev; npm run lint; npm run typecheck; npm run build; mkdir -p .next/cache)' _ "$release"
umask 077
backup="/var/backups/havocx/$(date -u +%Y%m%dT%H%M%SZ)-$sha"
mkdir -p "$backup"
# Read the protected environment locally and pass database credentials via the environment.
set -a; source /etc/havocx/backend.env; set +a
python3 - "$backup" <<'PY'
import os, subprocess, sys
from urllib.parse import urlsplit, unquote
u=urlsplit(os.environ["DATABASE_URL"])
if u.scheme not in ("postgres", "postgresql") or not u.hostname or not u.path:
    raise SystemExit("Invalid database configuration")
env=os.environ.copy()
env.update(PGHOST=u.hostname, PGPORT=str(u.port or 5432), PGUSER=unquote(u.username or ""),
           PGPASSWORD=unquote(u.password or ""), PGDATABASE=unquote(u.path[1:]),
           PGSSLMODE="disable" if os.environ.get("DATABASE_SSL_MODE")=="disable" else "require")
subprocess.run(["pg_dump","--format=custom","--file="+sys.argv[1]+"/database.dump"],env=env,check=True)
PY
unset DATABASE_URL
tar -C /var/lib/havocx -czf "$backup/media.tar.gz" media
pg_restore --list "$backup/database.dump" >/dev/null
for unit in havocx-backend havocx-frontend; do
 dir="/etc/systemd/system/$unit.service.d"
 install -d -m 0755 "$dir"
 file="$dir/90-havocx-release.conf"
 if [[ -e "$file" ]]; then cp -p "$file" "$backup/$unit.conf"; fi
done
runuser -u havocx -- bash -c 'set -euo pipefail; export PATH=/opt/havocx-node/bin:/usr/bin:/bin; set -a; source /etc/havocx/backend.env; set +a; cd "$1/backend"; npm run db:migrate' _ "$release"
restore_units() {
 for unit in havocx-backend havocx-frontend; do
  file="/etc/systemd/system/$unit.service.d/90-havocx-release.conf"
  if [[ -e "$backup/$unit.conf" ]]; then cp -p "$backup/$unit.conf" "$file"; else rm -f "$file"; fi
 done
 systemctl daemon-reload
 systemctl restart havocx-backend || true
 systemctl restart havocx-frontend || true
}
trap 'echo "Promotion failed. Restoring service overrides; database backup is in $backup."; restore_units' ERR
cat > /etc/systemd/system/havocx-backend.service.d/90-havocx-release.conf <<CONF
[Service]
WorkingDirectory=$release/backend
ExecStart=
ExecStart=$nodebin/node $release/backend/dist/index.js
CONF
cat > /etc/systemd/system/havocx-frontend.service.d/90-havocx-release.conf <<CONF
[Service]
WorkingDirectory=$release/frontend
ExecStart=
ExecStart=$nodebin/node $release/frontend/node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 4311
ReadWritePaths=$release/frontend/.next/cache
CONF
systemctl daemon-reload
systemctl restart havocx-backend
systemctl restart havocx-frontend
ready=0
for attempt in $(seq 1 30); do
 if curl -fsS --max-time 5 http://127.0.0.1:4312/api/health >/dev/null && curl -fsS --max-time 8 http://127.0.0.1:4311/ >/dev/null; then ready=1; break; fi
 sleep 2
done
[[ "$ready" == 1 ]]
trap - ERR
echo "Release $sha active. Backup: $backup. Verify public routes and enquiry delivery."
