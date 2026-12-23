#!/bin/sh
set -e

export SERVER_NAME=":${PORT}"

php artisan package:discover --no-interaction
php artisan optimize --no-interaction

# O plano gratuito do Render não tem etapa de pré-deploy; as duas operações são idempotentes.
php artisan migrate --force --no-interaction
php artisan db:seed --force --no-interaction

exec "$@"
