# ADR-01 — Estrutura do repositório

- **Status:** Aceito
- **Origem:** `.specs/01-sdd-biztrip.md`, seção 2

## Decisão

**Estrutura do repositório:** Monorepo com `api/` e `web/` + `docker-compose.yml` na raiz + `contracts/openapi.yaml`.

## Justificativa / Impacto

Facilita execução com 1 comando e verificação de contrato entre back-end e front-end.
