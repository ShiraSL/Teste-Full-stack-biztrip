# ADR-13 — Fornecedor inativo

- **Status:** Aceito

## Decisão

O `POST /credentials/providers/:provider` responde `422`, com o erro em `errors.provider`, quando o fornecedor está
inativo. As credenciais que já existem continuam podendo ser consultadas, editadas, inativadas e ativadas.

## Justificativa / Impacto

O enunciado devolve `active` no fornecedor, mas não define o efeito dele. O formulário já escondia os inativos, e a API
aceitava o cadastro: as duas pontas passam a seguir a mesma regra.
