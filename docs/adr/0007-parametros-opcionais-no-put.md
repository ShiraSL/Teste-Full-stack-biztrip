# ADR-07 — Parâmetros opcionais no PUT

- **Status:** Aceito, revisado em 2026-12-23
- **Origem:** `.specs/01-sdd-biztrip.md`, seção 2

## Decisão

**Parâmetros opcionais no `PUT`:** No `POST`, apenas parâmetros enviados (obrigatórios + opcionais preenchidos) criam linhas em `credential_values` — ou, melhor ainda, criar/permitir `upsert` seguro se um parâmetro opcional vier vazio ou ausente. **Decisão:** No `POST`, criar linha em `credential_values` para cada parâmetro enviado com valor; se um parâmetro opcional for omitido, não criar linha vazia (ou armazenar `null` — adotar *não criar linha* para manter paridade com o exemplo do Req 4, que omite `URL de callback`). Documentar no OpenAPI. Para permitir editar um opcional ainda não preenchido via `PUT`, disponibilizar também um modo opcional via `parameters`? **Não**, respeitar Req 7 (`credentials: [{uuid, value}]`) e, se necessário pré-criar linhas `null` no `POST` ou permitir edição de opcionais existentes: **preferência SDD:** no `POST`, criar `credential_values` para todos os parâmetros **enviados**; na UI de edição, exibir os campos presentes em `credential_values` com indicação clara de quais parâmetros pertencem ao fornecedor. (Ver *Perguntas em Aberto* na entrega final para decidir se pré-criar opcionais com `value: null`.)

## Justificativa / Impacto

Evita conflito com o payload de exemplo do Req 4 (`Hotel Prime` sem `URL de callback`) e evita bugs ao editar credencial antiga.

## Revisão (2026-12-23)

Decidido com o responsável pelo projeto: o `POST` cria uma linha em `credential_values` para **todos** os
parâmetros do fornecedor. Opcionais omitidos ficam com `value: null` e, por terem `uuid`, podem ser
preenchidos depois via `PUT`. Esta revisão prevalece sobre o texto original acima.

A resposta do `POST` passa a incluir os opcionais vazios, o que difere do exemplo do Req 4. Um parâmetro
acrescentado ao fornecedor depois do cadastro continua sem linha nas credenciais já existentes.
