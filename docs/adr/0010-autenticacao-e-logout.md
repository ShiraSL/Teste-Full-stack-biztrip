# ADR-10 — Autenticação e Logout

- **Status:** Aceito
- **Origem:** `.specs/01-sdd-biztrip.md`, seção 2

## Decisão

**Autenticação e Logout:** Laravel Sanctum (`personal_access_tokens`). Token enviado em `Authorization: Bearer <token>`. Rota extra opcional `POST /api/v1/logout` e `GET /api/v1/me` (marcadas como extras/bônus no OpenAPI).

O token expira 480 minutos após o login, prazo ajustável em `SANCTUM_EXPIRATION`. O front-end volta ao login quando a API
responde `401`.

## Justificativa / Impacto

Requisito 1 especifica formato `1|q8XzN2...`, assinatura nativa do Sanctum.
