#!/bin/bash
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

if [ -f "$PROJECT_ROOT/.env" ]; then
    set -a
    source "$PROJECT_ROOT/.env"
    set +a
fi

if [ $# -ne 1 ]; then
    echo "Usage: $0 <backup-file.sql>"
    exit 1
fi

BACKUP_FILE="$1"

if [ ! -f "$BACKUP_FILE" ]; then
    echo "❌ Error: Backup file not found: $BACKUP_FILE"
    exit 1
fi

# 👇 Confirmation (destructive operation)
echo "⚠️  WARNING: This will OVERWRITE database '$MYSQL_DATABASE'."
echo "📁 Backup file: $BACKUP_FILE"
read -p "Continue? [y/N] " confirm
if [[ "$confirm" != "y" && "$confirm" != "Y" ]]; then
    echo "Aborted."
    exit 1
fi

# 👇 MYSQL_PWD pattern (same as backup.sh)
docker compose exec -T -e MYSQL_PWD="$MYSQL_PASSWORD" mysql \
    mysql -u"$MYSQL_USER" "$MYSQL_DATABASE" < "$BACKUP_FILE"

echo "✅ Database restore completed!"