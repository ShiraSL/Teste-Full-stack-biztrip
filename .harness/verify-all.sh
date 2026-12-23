#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "=========================================="
echo " Harness verify-all — Desafio Biztrip"
echo "=========================================="

if [[ -d api ]]; then
  echo "==> [1/4] Backend (qualidade + testes)"
  docker compose exec -T api ./vendor/bin/pint --test
  if docker compose exec -T api test -f vendor/bin/phpstan; then
    docker compose exec -T api ./vendor/bin/phpstan analyse
  fi
  docker compose exec -T api php artisan test
else
  echo "==> [1/4] SKIP: pasta api/ ainda não existe."
fi

if [[ -f contracts/openapi.yaml ]]; then
  echo "==> [2/4] Contrato OpenAPI"
  npx --yes @redocly/cli lint contracts/openapi.yaml
else
  echo "==> [2/4] SKIP: contracts/openapi.yaml ainda não existe."
fi

if [[ -d api ]]; then
  echo "==> [3/4] Runtime Gates (contrato + dinamismo)"
  ./.harness/gate-contract.sh
  ./.harness/gate-dynamic.sh
else
  echo "==> [3/4] SKIP: runtime gates aguardam api/."
fi

if [[ -d web ]]; then
  echo "==> [4/4] Frontend (lint + typecheck + testes + build + storybook)"
  (
    cd web
    npm run lint
    npm run typecheck
    npm test -- --run
    npm run build
    npm run build-storybook
  )
else
  echo "==> [4/4] SKIP: pasta web/ ainda não existe."
fi

echo "=========================================="
echo " Concluído!"
echo "=========================================="
