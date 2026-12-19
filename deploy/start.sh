#!/bin/sh
# Render gives the port in $PORT. Create the tables on first start (only when the database is empty).
export PORT="${PORT:-10000}"
sed -i "s/Listen 80/Listen ${PORT}/" /etc/apache2/ports.conf
php /var/www/backend/deploy-init.php || echo "Database setup did not finish: check the DB_* settings."
exec apache2-foreground
