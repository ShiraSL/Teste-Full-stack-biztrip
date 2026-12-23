#!/bin/sh
set -e

[ -f .env ] || cp .env.example .env
[ -f vendor/autoload.php ] || composer install --no-interaction --prefer-dist --no-progress
grep -q '^APP_KEY=base64:' .env || php artisan key:generate --no-interaction --force

php artisan migrate --force --no-interaction
php artisan db:seed --force --no-interaction

exec "$@"
