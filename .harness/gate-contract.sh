#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${API_BASE_URL:-http://localhost:3000/api/v1}"
EMAIL="${TEST_EMAIL:-teste@biztrip.com.br}"
PASSWORD="${TEST_PASSWORD:-password}"

require_cmd() {
  command -v "$1" >/dev/null 2>&1 || { echo "ERRO: comando '$1' não encontrado." >&2; exit 1; }
}

require_cmd curl
require_cmd jq

fail() {
  echo "FAIL: $1" >&2
  exit 1
}

echo "==> [gate-contract] Testando API em $BASE_URL"

# 1. Rota protegida sem token -> 401
STATUS=$(curl -s -o /dev/null -w "%{http_code}" -H "Accept: application/json" "$BASE_URL/providers")
[[ "$STATUS" == "401" ]] || fail "GET /providers sem token deveria retornar 401, retornou $STATUS"
echo "  OK: GET /providers sem token -> 401"

# 2. Login -> 200 sem wrapper 'data'
LOGIN_TMP=$(mktemp)
trap 'rm -f "$LOGIN_TMP"' EXIT
STATUS=$(curl -s -o "$LOGIN_TMP" -w "%{http_code}" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}" \
  "$BASE_URL/login")
[[ "$STATUS" == "200" ]] || fail "POST /login deveria retornar 200, retornou $STATUS ($(cat "$LOGIN_TMP"))"
jq -e 'has("data") | not' "$LOGIN_TMP" >/dev/null || fail "POST /login NÃO deve ter wrapper 'data'"
jq -e '.token.type == "Bearer" and (.token.value | length > 0) and (.token.created_at | length > 0) and (.user.uuid | length > 0)' "$LOGIN_TMP" >/dev/null || fail "Shape inválido em POST /login"
TOKEN=$(jq -r '.token.value' "$LOGIN_TMP")
AUTH=(-H "Accept: application/json" -H "Content-Type: application/json" -H "Authorization: Bearer $TOKEN")
echo "  OK: POST /login -> 200 (sem wrapper data)"

# 3. GET /providers -> 200 com wrapper 'data'
PROVIDERS_TMP=$(mktemp)
STATUS=$(curl -s -o "$PROVIDERS_TMP" -w "%{http_code}" "${AUTH[@]}" "$BASE_URL/providers")
[[ "$STATUS" == "200" ]] || fail "GET /providers -> esperado 200, veio $STATUS"
jq -e '.data | type == "array" and length >= 3' "$PROVIDERS_TMP" >/dev/null || fail "GET /providers deve retornar data[] com >= 3 fornecedores"
HOTEL_UUID=$(jq -r '.data[] | select(.slug == "hotel-prime") | .uuid' "$PROVIDERS_TMP")
AIRWAY_UUID=$(jq -r '.data[] | select(.slug == "voa-brasil") | .uuid' "$PROVIDERS_TMP")
[[ -n "$HOTEL_UUID" && -n "$AIRWAY_UUID" ]] || fail "Seed deve conter hotel-prime e voa-brasil"
echo "  OK: GET /providers -> 200 (data[] com seed)"

# 4. Filtro ?service_type=hotel
FILTER_TMP=$(mktemp)
STATUS=$(curl -s -o "$FILTER_TMP" -w "%{http_code}" "${AUTH[@]}" "$BASE_URL/providers?service_type=hotel")
[[ "$STATUS" == "200" ]] || fail "GET /providers?service_type=hotel -> $STATUS"
jq -e '.data | all(.service_type == "hotel")' "$FILTER_TMP" >/dev/null || fail "Filtro service_type=hotel retornou outros tipos"
rm -f "$FILTER_TMP"
echo "  OK: GET /providers?service_type=hotel"

# 5. GET parameters (Hotel Prime & Voa Brasil)
PARAMS_TMP=$(mktemp)
STATUS=$(curl -s -o "$PARAMS_TMP" -w "%{http_code}" "${AUTH[@]}" "$BASE_URL/credentials/providers/$HOTEL_UUID/parameters")
[[ "$STATUS" == "200" ]] || fail "GET parameters hotel-prime -> $STATUS"
jq -e '(.data.service_types | index("hotel")) != null and (.data.parameters | length >= 3)' "$PARAMS_TMP" >/dev/null || fail "Shape inválido em GET parameters"
API_KEY_PARAM=$(jq -r '.data.parameters[] | select(.input_type == "text") | .uuid' "$PARAMS_TMP" | head -n1)
SECRET_PARAM=$(jq -r '.data.parameters[] | select(.input_type == "password") | .uuid' "$PARAMS_TMP" | head -n1)

AIR_PARAMS_TMP=$(mktemp)
curl -s "${AUTH[@]}" "$BASE_URL/credentials/providers/$AIRWAY_UUID/parameters" > "$AIR_PARAMS_TMP"
FOREIGN_PARAM=$(jq -r '.data.parameters[0].uuid' "$AIR_PARAMS_TMP")
rm -f "$PARAMS_TMP" "$AIR_PARAMS_TMP"
echo "  OK: GET /credentials/providers/:provider/parameters -> 200"

# 6. Rejeitar parâmetro de outro fornecedor -> 422
STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST "${AUTH[@]}" \
  -d "{\"description\":\"Inválida\",\"service_type\":\"hotel\",\"parameters\":[{\"credential_parameter_uuid\":\"$FOREIGN_PARAM\",\"value\":\"x\"}]}" \
  "$BASE_URL/credentials/providers/$HOTEL_UUID")
[[ "$STATUS" == "422" ]] || fail "POST com parâmetro de outro fornecedor deveria retornar 422, veio $STATUS"
echo "  OK: Isolamento de parâmetros entre fornecedores -> 422"

# 7. POST create válido -> 201 sem wrapper 'data'
CREATE_TMP=$(mktemp)
RAW_SECRET="super-secret-gate-$$"
STATUS=$(curl -s -o "$CREATE_TMP" -w "%{http_code}" -X POST "${AUTH[@]}" \
  -d "{\"description\":\"Gate Contract Cred\",\"service_type\":\"hotel\",\"parameters\":[{\"credential_parameter_uuid\":\"$API_KEY_PARAM\",\"value\":\"key-123\"},{\"credential_parameter_uuid\":\"$SECRET_PARAM\",\"value\":\"$RAW_SECRET\"}]}" \
  "$BASE_URL/credentials/providers/$HOTEL_UUID")
[[ "$STATUS" == "201" ]] || fail "POST create -> esperado 201, veio $STATUS ($(cat "$CREATE_TMP"))"
jq -e 'has("data") | not' "$CREATE_TMP" >/dev/null || fail "POST create NÃO deve ter wrapper 'data'"
jq -e '(.credential_uuid | length > 0) and .active == true and (.provider.uuid | length > 0) and (.credential_values | length == 3) and ([.credential_values[] | select(.value == null)] | length == 1)' "$CREATE_TMP" >/dev/null || fail "Shape inválido em POST create"
CRED_UUID=$(jq -r '.credential_uuid' "$CREATE_TMP")
KEY_VAL_UUID=$(jq -r '.credential_values[] | select(.parameter.input_type == "text") | .uuid' "$CREATE_TMP")
SECRET_RETURNED=$(jq -r '.credential_values[] | select(.parameter.input_type == "password") | .value' "$CREATE_TMP")
[[ "$SECRET_RETURNED" != "$RAW_SECRET" ]] || fail "AVISO/FAIL (ADR-06): valor password retornou em texto plano!"
rm -f "$CREATE_TMP"
echo "  OK: POST create -> 201 (sem wrapper data, password mascarado)"

# 8. GET /credentials/:credential -> 200 sem wrapper 'data'
SHOW_TMP=$(mktemp)
STATUS=$(curl -s -o "$SHOW_TMP" -w "%{http_code}" "${AUTH[@]}" "$BASE_URL/credentials/$CRED_UUID")
[[ "$STATUS" == "200" ]] || fail "GET show -> $STATUS"
jq -e '(has("data") | not) and .credential_uuid == "'"$CRED_UUID"'"' "$SHOW_TMP" >/dev/null || fail "GET show shape inválido"
rm -f "$SHOW_TMP"
echo "  OK: GET /credentials/:credential -> 200 (sem wrapper data)"

# 9. GET /credentials/uuid-inexistente -> 404
STATUS=$(curl -s -o /dev/null -w "%{http_code}" "${AUTH[@]}" "$BASE_URL/credentials/00000000-0000-0000-0000-000000000000")
[[ "$STATUS" == "404" ]] || fail "GET inexistente -> esperado 404, veio $STATUS"
echo "  OK: GET inexistente -> 404"

# 10. GET listagem com paginação e filtros -> 200 com data[] e meta
LIST_TMP=$(mktemp)
STATUS=$(curl -s -o "$LIST_TMP" -w "%{http_code}" "${AUTH[@]}" "$BASE_URL/credentials?name=Gate%20Contract&provider=hotel&page=1")
[[ "$STATUS" == "200" ]] || fail "GET list -> $STATUS"
jq -e '(.data | type == "array") and .meta.per_page == 10 and (.meta.total >= 1)' "$LIST_TMP" >/dev/null || fail "Shape inválido em GET /credentials"
rm -f "$LIST_TMP"
echo "  OK: GET /credentials (paginação/filtros) -> 200"

# 11. PUT update usando chave 'credentials' -> 200 sem wrapper 'data'
PUT_TMP=$(mktemp)
STATUS=$(curl -s -o "$PUT_TMP" -w "%{http_code}" -X PUT "${AUTH[@]}" \
  -d "{\"description\":\"Gate Contract Updated\",\"service_type\":\"hotel\",\"credentials\":[{\"uuid\":\"$KEY_VAL_UUID\",\"value\":\"key-456\"}]}" \
  "$BASE_URL/credentials/$CRED_UUID")
[[ "$STATUS" == "200" ]] || fail "PUT update -> esperado 200, veio $STATUS ($(cat "$PUT_TMP"))"
jq -e '(has("data") | not) and .description == "Gate Contract Updated"' "$PUT_TMP" >/dev/null || fail "PUT shape inválido"
rm -f "$PUT_TMP"
echo "  OK: PUT /credentials/:credential -> 200 (chave 'credentials')"

# 12. PATCH inactive/active -> 204 idempotente
for _ in 1 2; do
  STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X PATCH "${AUTH[@]}" "$BASE_URL/credentials/$CRED_UUID/inactive")
  [[ "$STATUS" == "204" ]] || fail "PATCH inactive -> esperado 204, veio $STATUS"
done
for _ in 1 2; do
  STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X PATCH "${AUTH[@]}" "$BASE_URL/credentials/$CRED_UUID/active")
  [[ "$STATUS" == "204" ]] || fail "PATCH active -> esperado 204, veio $STATUS"
done
echo "  OK: PATCH inactive/active -> 204 idempotente"

rm -f "$PROVIDERS_TMP"
echo "==> [gate-contract] PASS (todos os contratos verificados)"
