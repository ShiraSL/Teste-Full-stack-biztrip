# ADR-03 — service_type vs service_types

- **Status:** Aceito
- **Origem:** `.specs/01-sdd-biztrip.md`, seção 2

## Decisão

**`service_type` vs `service_types`:** A tabela `providers` mantém `service_type` (tipo principal exibido em `GET /providers`) **e** uma tabela/coluna `provider_service_types` (ex.: `['hotel']` ou `['airway', 'hotel']`) exposta em `data.service_types` no endpoint de parâmetros.

## Justificativa / Impacto

No Req 2 `provider.service_type` é `string`; no Req 3 `data.service_types` é `array<string>`. No wireframe 1, um mesmo fornecedor (`Wooba`) aparece com serviço aéreo e hotel. O seed cadastra o array com o tipo único de cada fornecedor inicial, suportando N tipos sem refatorar.
