# ADR-05 — Nomenclatura assimétrica POST vs PUT

- **Status:** Aceito
- **Origem:** `.specs/01-sdd-biztrip.md`, seção 2

## Decisão

**Nomenclatura assimétrica `POST` vs `PUT`:** No `POST`, o array se chama `parameters` com `{ credential_parameter_uuid, value }`. No `PUT`, o array se chama `credentials` com `{ uuid, value }` onde `uuid` é `credential_values.uuid`.

## Justificativa / Impacto

Fidelidade literal aos Requisitos 4 e 7 do Notion. **Proibido** unificar/renomear esses campos sem atualizar a spec e o OpenAPI.
