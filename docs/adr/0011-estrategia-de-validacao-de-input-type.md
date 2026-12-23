# ADR-11 — Estratégia de Validação de input_type

- **Status:** Aceito
- **Origem:** `.specs/01-sdd-biztrip.md`, seção 2

## Decisão

**Estratégia de Validação de `input_type`:** Suportar explicitamente `text`, `password`, `number`, `email`, `url`. Regras centralizadas em um `ParameterValueValidator` / `Rule` dinâmico no Laravel e em um `buildDynamicSchema(parameters)` com Yup no Front-end.

## Justificativa / Impacto

Garante paridade entre validação client-side e server-side e permite adicionar novos tipos em um único ponto.
