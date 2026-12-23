# AGENTS.md — Desafio Full Stack Biztrip (CRUIA de Credenciais)

## Fonte de Verdade
- Spec: `.specs/01-sdd-biztrip.md`
- Contrato: `contracts/openapi.yaml`
- Wireframes: `docs/wireframes/wireframe_1.png` e `docs/wireframes/wireframe_2.png`
- Estado das tarefas: `.specs/task-status.md`
- Guia do Harness: `.harness/README.md`

## Hard Guardrails (Proibições Absolutas)
1. **Zero hardcode de fornecedores ou campos:** Nunca escreva `if` por nome/slug de fornecedor ou lista fixa de campos na API ou no front-end. Tudo vem do banco (`credential_parameters`).
2. **Porta e prefixo:** A API DEVE responder em `http://localhost:3000/api/v1`.
3. **Wrapping JSON exato (NÃO padronizar à força):**
   - SEM wrapper `data`: `POST /login`, `POST /credentials/providers/:provider`, `GET /credentials/:credential`, `PUT /credentials/:credential`.
   - COM wrapper `data`: `GET /providers`, `GET /credentials/providers/:provider/parameters`, `GET /credentials` (+ `meta`).
4. **Payload assimétrico `POST` vs `PUT`:**
   - `POST /api/v1/credentials/providers/:provider` usa `parameters: [{ credential_parameter_uuid, value }]`.
   - `PUT /api/v1/credentials/:credential` usa `credentials: [{ uuid, value }]` (`uuid` = `credential_values.uuid`).
5. **Status HTTP exatos:** Login `200`, List/Show/Params/Update `200`, Create `201`, Inactive/Active `204` (body vazio), Auth `401`, Not found `404`, Validation `422`.
6. **Segurança de senhas:** `input_type === 'password'` criptografado no DB (`Crypt::encryptString`/cast `encrypted`) e mascarado (`"••••••••"`) nas respostas. No `PUT`, sentinel de máscara preserva o valor atual.
7. **Stack Front-end fixa:** React 18 + TS strict + Vite + `@stitches/react` + Radix UI + `@tanstack/react-query` v4 + `react-hook-form` + `yup` + Vitest/RTL + Storybook. Não substituir Stitches por Tailwind ou React Query v4 por v5 sem autorização explícita.
8. **Sem edição de contratos sem atualizar spec:** Se uma decisão exigir alterar shape de resposta, pare e registre ADR em `docs/adr/`.

## Comandos Canônicos
- Subir ambiente: `docker compose up -d --build`
- Migrations + Seed: `docker compose exec api php artisan migrate:fresh --seed`
- Testes API: `docker compose exec api php artisan test`
- Qualidade API: `docker compose exec api ./vendor/bin/pint --test && docker compose exec api ./vendor/bin/phpstan analyse`
- Dev Web: `cd web && npm run dev`
- Qualidade Web: `cd web && npm run lint && npm run typecheck`
- Testes Web: `cd web && npm test -- --run`
- Build Web & Storybook: `cd web && npm run build && npm run build-storybook`
- Todos os gates: `./.harness/verify-all.sh`

## Regra de Conclusão
Nenhuma tarefa é marcada como `done` em `.specs/task-status.md` sem:
1. Comandos de verificação relevantes executados com código de saída `0`.
2. Saída real confirmada (nunca presumida).
3. Zero arquivos temporários ou segredos deixados no repo.
