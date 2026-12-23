# ADR-02 — Identificador :provider nas rotas

- **Status:** Aceito
- **Origem:** `.specs/01-sdd-biztrip.md`, seção 2

## Decisão

**Identificador `:provider` nas rotas:** Sempre o `uuid` do fornecedor (`providers.uuid`).

## Justificativa / Impacto

Alinha com o exemplo de payload onde `provider.uuid` é o identificador público; evita expor IDs auto-incremento. Retornar `404` se UUID inválido ou inexistente.
