#!/bin/sh
set -e

export SERVER_NAME=":${PORT}"

php artisan package:discover --no-interaction
php artisan optimize --no-interaction

php artisan migrate --force --no-interaction
php artisan db:seed --force --no-interaction

exec "$@"
