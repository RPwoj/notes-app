#!/bin/sh
set -eu

mysql_cmd() {
    mysql --protocol=tcp --skip-ssl-verify-server-cert \
        --host="$MYSQL_HOST" --user="$MYSQL_USER" \
        --password="$MYSQL_PASSWORD" "$@" "$MYSQL_DATABASE"
}

if ! mysql_cmd --batch --skip-column-names --execute \
    "SELECT 1 FROM \`user\` WHERE LOWER(email) = LOWER('test@ytq.pl') LIMIT 1" | grep -q 1; then
    echo "Refusing to delete users because test@ytq.pl does not exist." >&2
    exit 1
fi

mysql_cmd <<'SQL'
START TRANSACTION;

DELETE FROM `note`
WHERE owner_id IN (
    SELECT id
    FROM `user`
    WHERE LOWER(email) <> LOWER('test@ytq.pl')
      AND created_at <= UTC_TIMESTAMP() - INTERVAL 1 HOUR
);

DELETE FROM `user`
WHERE LOWER(email) <> LOWER('test@ytq.pl')
  AND created_at <= UTC_TIMESTAMP() - INTERVAL 1 HOUR;

COMMIT;
SQL