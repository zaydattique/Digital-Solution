#!/usr/bin/env bash
# Keep retired public identity out of active tracked text, without rewriting migrations.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
retired='havocx'
retired+='.agency'
status=0
git grep -I -n -i -F "$retired" -- . \
  ':!backend/src/db/migrations/0001_havocx_site_settings.sql' \
  ':!backend/src/db/migrations/0008_public_identity.sql' || status=$?
if [[ "$status" == 0 ]]; then
  echo "Retired domain found in active tracked text." >&2
  exit 1
elif [[ "$status" != 1 ]]; then
  echo "Domain audit failed to run." >&2
  exit "$status"
fi
echo "Canonical domain guard passed for tracked text."
