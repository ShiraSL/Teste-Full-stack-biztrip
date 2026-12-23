# ADR-04 — Wrapping JSON assimétrico (fidelidade estrita)

- **Status:** Aceito
- **Origem:** `.specs/01-sdd-biztrip.md`, seção 2

## Decisão

**Wrapping JSON assimétrico (fidelidade estrita):** `POST /login`, `POST /credentials/providers/:provider`, `GET /credentials/:credential` e `PUT /credentials/:credential` **NÃO** são embrulhados em `data`. Apenas `GET /providers`, `GET .../parameters` e `GET /credentials` usam `data`.

## Justificativa / Impacto

Laravel `JsonResource` embrulha em `data` por padrão. Usar `JsonResource::withoutWrapping()` ou `response()->json(...)` explícito para respeitar literalmente o contrato do Notion.
