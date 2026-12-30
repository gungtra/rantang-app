#!/usr/bin/env bash
# Backs up the Rantang database to ./backups on the host.
# Works with the Docker Compose deployment (default) or a local `npm run dev` install (--local).
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
mkdir -p backups
stamp="$(date +%Y%m%d-%H%M%S)"
name="rantang-${stamp}.db"

if [[ "${1:-}" == "--local" ]]; then
  node scripts/backup.mjs "backups/${name}" >/dev/null
else
  docker compose exec -T rantang node scripts/backup.mjs "/data/backups/${name}" >/dev/null
  docker compose cp "rantang:/data/backups/${name}" "backups/${name}"
  docker compose exec -T rantang rm -f "/data/backups/${name}"
fi

# Own dish photos ("Foto masakanmu") live next to the database; keep a mirror of them too.
if [[ "${1:-}" == "--local" ]]; then
  if [[ -d data/photos ]]; then mkdir -p backups/photos && cp -u data/photos/* backups/photos/ 2>/dev/null || true; fi
else
  docker compose cp rantang:/data/photos backups/ 2>/dev/null || true
fi

echo "Backup tersimpan: backups/${name}"
# Keep the 30 newest backups.
ls -1t backups/rantang-*.db 2>/dev/null | tail -n +31 | xargs -r rm -f
