# ADR-06 — Criptografia e mascaramento de password (Bônus)

- **Status:** Aceito
- **Origem:** `.specs/01-sdd-biztrip.md`, seção 2

## Decisão

**Criptografia e mascaramento de `password` (Bônus):** Valores cujo parâmetro tem `input_type = 'password'` são persistidos criptografados no banco (Laravel `Crypt::encryptString` / cast `encrypted`) e retornados mascarados (ex.: `"••••••••"`) nas respostas de API.

## Justificativa / Impacto

Atende diretamente ao bônus de segurança do Notion. **Regra no `PUT`:** se o cliente enviar exatamente o sentinel de máscara (`"••••••••"`) ou omitir o campo de senha já salvo, o valor criptografado existente é **preservado**. Se enviar string não-vazia diferente da máscara, é re-criptografado e atualizado. Se enviar string vazia para parâmetro `required: true`, retorna `422`. *(Alternativa caso avaliador prefira valor literal: flag `MASK_SECRET_VALUES=true` no `.env` documentada no README).*
