#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${API_BASE_URL:-http://localhost:3000/api/v1}"
EMAIL="${TEST_EMAIL:-teste@biztrip.com.br}"
PASSWORD="${TEST_PASSWORD:-password}"
RUN_ID="$(date +%s)"
SLUG="locafast-gate-${RUN_ID}"

require_cmd() {
  command -v "$1" >/dev/null 2>&1 || { echo "ERRO: comando '$1' não encontrado." >&2; exit 1; }
}

require_cmd curl
require_cmd jq
require_cmd docker

fail() {
  echo "FAIL: $1" >&2
  exit 1
}

cleanup() {
  echo "==> [gate-dynamic] Limpando fornecedor temporário ($SLUG)"
  docker compose exec -T api php artisan tinker --execute="
    \$p = \\App\\Models\\Provider::where('slug', '$SLUG')->first();
    if (\$p) {
      foreach (\$p->credentials as \$c) { \$c->credentialValues()->delete(); \$c->delete(); }
      \$p->parameters()->delete();
      if (method_exists(\$p, 'serviceTypes')) { \$p->serviceTypes()->delete(); }
      \$p->delete();
    }
  " >/dev/null 2>&1 || true
}
trap cleanup EXIT

echo "==> [gate-dynamic] Inserindo 4º fornecedor temporário ($SLUG) sem alterar código"
PROVIDER_UUID=$(docker compose exec -T api php artisan tinker --execute="
  \$p = \\App\\Models\\Provider::create([
    'uuid' => (string) \\Illuminate\\Support\\Str::uuid(),
    'name' => 'LocaFast Gate $RUN_ID',
    'slug' => '$SLUG',
    'logo' => 'https://example.com/locafast.png',
    'service_type' => 'rental',
    'active' => true,
  ]);
  if (method_exists(\$p, 'serviceTypes')) {
    \$p->serviceTypes()->create(['service_type' => 'rental']);
  }
  \$p->parameters()->create([
    'uuid' => (string) \\Illuminate\\Support\\Str::uuid(),
    'title' => 'Código Locadora',
    'description' => 'Código numérico da locadora',
    'input_type' => 'number',
    'required' => true,
    'sort_order' => 1,
  ]);
  \$p->parameters()->create([
    'uuid' => (string) \\Illuminate\\Support\\Str::uuid(),
    'title' => 'Site de suporte',
    'description' => 'URL opcional de suporte',
    'input_type' => 'url',
    'required' => false,
    'sort_order' => 2,
  ]);
  echo \$p->uuid;
" | tr -d '\r\n' | tail -n1)

[[ -n "$PROVIDER_UUID" ]] || fail "Falha ao inserir fornecedor temporário no DB"

TOKEN=$(curl -s -H "Accept: application/json" -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}" \
  "$BASE_URL/login" | jq -r '.token.value')
AUTH=(-H "Accept: application/json" -H "Content-Type: application/json" -H "Authorization: Bearer $TOKEN")

# 1. Listagem filtrando novo service_type=rental
curl -sf "${AUTH[@]}" "$BASE_URL/providers?service_type=rental" | jq -e ".data[] | select(.uuid == \"$PROVIDER_UUID\")" >/dev/null || fail "Novo fornecedor não apareceu em GET /providers?service_type=rental"

# 2. Parâmetros dinâmicos
NUM_PARAM=$(curl -sf "${AUTH[@]}" "$BASE_URL/credentials/providers/$PROVIDER_UUID/parameters" | jq -r '.data.parameters[] | select(.input_type == "number") | .uuid')
[[ -n "$NUM_PARAM" ]] || fail "Parâmetro dinâmico 'number' não retornou na API"

# 3. Validação dinâmica number -> 422
STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST "${AUTH[@]}" \
  -d "{\"description\":\"LocaFast inválida\",\"service_type\":\"rental\",\"parameters\":[{\"credential_parameter_uuid\":\"$NUM_PARAM\",\"value\":\"nao-numero\"}]}" \
  "$BASE_URL/credentials/providers/$PROVIDER_UUID")
[[ "$STATUS" == "422" ]] || fail "Deveria rejeitar string não numérica com 422, veio $STATUS"

# 4. Criação dinâmica válida -> 201
CREATE_OUT=$(curl -s -w "\n%{http_code}" -X POST "${AUTH[@]}" \
  -d "{\"description\":\"LocaFast principal\",\"service_type\":\"rental\",\"parameters\":[{\"credential_parameter_uuid\":\"$NUM_PARAM\",\"value\":\"12345\"}]}" \
  "$BASE_URL/credentials/providers/$PROVIDER_UUID")
STATUS=$(echo "$CREATE_OUT" | tail -n1)
BODY=$(echo "$CREATE_OUT" | sed '$d')
[[ "$STATUS" == "201" ]] || fail "POST dinâmico deveria retornar 201, veio $STATUS ($BODY)"
CRED_UUID=$(echo "$BODY" | jq -r '.credential_uuid')

# 5. Inativar e ativar -> 204
[[ "$(curl -s -o /dev/null -w "%{http_code}" -X PATCH "${AUTH[@]}" "$BASE_URL/credentials/$CRED_UUID/inactive")" == "204" ]] || fail "PATCH inactive falhou"
[[ "$(curl -s -o /dev/null -w "%{http_code}" -X PATCH "${AUTH[@]}" "$BASE_URL/credentials/$CRED_UUID/active")" == "204" ]] || fail "PATCH active falhou"

echo "==> [gate-dynamic] PASS (zero hardcode comprovado!)"
