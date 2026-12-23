# ADR-08 — Banco de dados

- **Status:** Aceito
- **Origem:** `.specs/01-sdd-biztrip.md`, seção 2

## Decisão

**Banco de dados:** **PostgreSQL 16** via Docker (compatível também com SQLite em memória ou PostgreSQL nos testes).

## Justificativa / Impacto

`ILIKE` nativo para filtros case-insensitive e excelente aderência a Laravel moderno. Em MySQL usar `LIKE` (já case-insensitive em collation padrão). Usar `mb_strtolower`/`LOWER(...)` para portabilidade entre Postgres/MySQL/SQLite.
