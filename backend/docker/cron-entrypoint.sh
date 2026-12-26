#!/bin/sh
set -eu

{
    printf 'MYSQL_HOST=%s\n' "$MYSQL_HOST"
    printf 'MYSQL_DATABASE=%s\n' "$MYSQL_DATABASE"
    printf 'MYSQL_USER=%s\n' "$MYSQL_USER"
    printf 'MYSQL_PASSWORD=%s\n' "$MYSQL_PASSWORD"
    cat /usr/local/etc/users-cleanup.cron
} > /etc/cron.d/users-cleanup.new

chown root:root /etc/cron.d/users-cleanup.new
chmod 0600 /etc/cron.d/users-cleanup.new
mv /etc/cron.d/users-cleanup.new /etc/cron.d/users-cleanup

exec /usr/sbin/cron -f
