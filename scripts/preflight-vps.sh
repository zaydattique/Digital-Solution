#!/usr/bin/env bash
# Read-only checks for an existing HavocX VPS; never print secret values.
set -uo pipefail
[[ "$(id -u)" == 0 ]] || { echo "Run with sudo on the HavocX VPS."; exit 1; }
failures=0
pass() { printf 'OK: %s\n' "$1"; }
fail() { printf 'FAIL: %s\n' "$1"; failures=$((failures+1)); }
runtime=/opt/havocx-node/bin/node
if [[ -x "$runtime" ]] && "$runtime" -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a===22&&b>=13?0:1)'; then pass "Dedicated Node 22 runtime"; else fail "Dedicated Node 22.13+ runtime"; fi
for envfile in /etc/havocx/frontend.env /etc/havocx/backend.env; do
  if [[ -r "$envfile" ]] && [[ "$(grep -c '^SITE_URL=' "$envfile" || true)" == 1 ]] && grep -qx 'SITE_URL=https://havocxagency.site' "$envfile"; then pass "$envfile canonical origin"; else fail "$envfile missing or incorrect SITE_URL"; fi
done
for unit in havocx-frontend havocx-backend; do
  if systemctl is-active --quiet "$unit"; then pass "$unit active"; else fail "$unit not active"; fi
  if systemctl show "$unit" -p ExecStart --value | grep -Fq /opt/havocx-node/bin/node; then pass "$unit isolated runtime"; else fail "$unit runtime does not match approved layout"; fi
done
if nginx -t >/dev/null 2>&1; then pass "Nginx configuration syntax"; else fail "Nginx configuration syntax"; fi
if curl -fsS --max-time 8 http://127.0.0.1:4312/api/health >/dev/null; then pass "Private API health"; else fail "Private API health"; fi
if curl -fsS --max-time 12 http://127.0.0.1:4311/ >/dev/null; then pass "Private frontend health"; else fail "Private frontend health"; fi
if [[ -d /var/lib/havocx/media ]] && runuser -u havocx -- test -w /var/lib/havocx/media; then pass "Persistent media writable"; else fail "Persistent media directory"; fi
printf '%s finding(s). No configuration changes made.\n' "$failures"
[[ "$failures" == 0 ]]
