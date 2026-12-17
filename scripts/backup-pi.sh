#!/usr/bin/env bash
# Backup nocturno de las bases de datos de ambas plataformas en la Pi.
# Uso: bash scripts/backup-pi.sh [--install]   (--install añade el cron diario 03:00)
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-$HOME/backups}"
mkdir -p "$BACKUP_DIR"
STAMP="$(date +%Y%m%d-%H%M%S)"

dump_db() {
  local container="$1" name="$2"
  if ! docker ps --format '{{.Names}}' | grep -qx "$container"; then
    echo "SKIP $container (no está corriendo)"
    return 0
  fi
  local user dbname
  user="$(docker exec "$container" printenv POSTGRES_USER)"
  dbname="$(docker exec "$container" printenv POSTGRES_DB)"
  docker exec "$container" pg_dump -U "$user" -d "$dbname" | gzip > "$BACKUP_DIR/${name}-${STAMP}.sql.gz"
  echo "OK $BACKUP_DIR/${name}-${STAMP}.sql.gz ($(du -h "$BACKUP_DIR/${name}-${STAMP}.sql.gz" | cut -f1))"
}

dump_db "nihongo-db" "nihongo"
dump_db "english-db" "english"

# Retención: 7 días
find "$BACKUP_DIR" -name '*-20*.sql.gz' -mtime +7 -delete

if [ "${1:-}" = "--install" ]; then
  LINE="0 3 * * * $HOME/Plataforma-Japones/scripts/backup-pi.sh >> $HOME/backups/backup.log 2>&1"
  if ! crontab -l 2>/dev/null | grep -q "backup-pi.sh"; then
    (crontab -l 2>/dev/null; echo "$LINE") | crontab -
    echo "Cron instalado: $LINE"
  else
    echo "Cron ya estaba instalado."
  fi
fi
