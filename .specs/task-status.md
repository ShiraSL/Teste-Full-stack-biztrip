# Task Status — Desafio Full Stack Biztrip

Atualize este arquivo ao iniciar e concluir cada fase. Só marque `[x]` após rodar o gate correspondente com saída `exit code 0`.

## Fases
- [x] **F0 — Bootstrap & Harness** (`api/`, `web/`, `contracts/openapi.yaml`, `docker-compose.yml`, `docs/adr/`)
- [x] **F1 — Banco & Seed** (migrations com UUIDs únicos/indexados, `provider_service_types`, `DatabaseSeeder` idempotente 2x)
- [x] **F2 — API REST (Req 0–9)** (Sanctum, wrapping literal, `POST` `parameters` vs `PUT` `credentials`, validação dinâmica, `DB::transaction`, criptografia+máscara `password`, Swagger/OpenAPI)
- [x] **F3 — Testes & Gates da API** (`pint --test`, `phpstan`, `artisan test`, `gate-contract.sh`, `gate-dynamic.sh`)
- [x] **F4 — Front-end Base** (React 18 + TS + Vite + Stitches + Radix + Query v4 + RHF + Yup, Login + Listagem fiel a `wireframe_1.png`)
- [x] **F5 — Modal Dinâmico CRUIA** (criação/edição fiel a `wireframe_2.png`, Yup dinâmico, erros `422` -> `setError`, Toasts)
- [x] **F6 — Testes Front, Storybook, README & Rubrica Final** (`eslint`, `tsc --noEmit`, `vitest`, `vite build`, `build-storybook`, `verify-all.sh`); deploy no ar

## Log de Evidências
| Data | Fase | Comando / Gate | Resultado | Observações |
| --- | --- | --- | --- | --- |
| 2026-12-23 | F0 | `docker compose up -d --build --wait` | exit 0 | `api` e `db` healthy; `GET :3000/up` -> 200; 4 migrations aplicadas no PostgreSQL |
| 2026-12-23 | F0 | `npx @redocly/cli lint contracts/openapi.yaml` | exit 0 | Válido, 3 avisos (localhost e rotas ambíguas exigidas pelo desafio) |
| 2026-12-23 | F0 | `php artisan test` e `pint --test` no container | verdes | Apenas os 2 testes de exemplo do Laravel |
| 2026-12-23 | F0 | `npm run build` em `web/` | exit 0 | Inclui `tsc --noEmit`; stack de UI, lint e testes entram nas Fases 4 a 6 |
| 2026-12-23 | F0 | `.harness/gate-contract.sh` | corrigido, não executado | Precedência do `jq` nos passos 8 e 11 reprovava respostas corretas; depende dos endpoints da F2 e de `jq` no host |
| 2026-12-23 | F1 | `php artisan migrate:fresh --seed` 2x + `db:seed` | exit 0 | PostgreSQL: 1 usuário, 3 fornecedores, 3 tipos de serviço, 8 parâmetros, sem duplicatas |
| 2026-12-23 | F2 | `.harness/gate-contract.sh` | exit 0 | 12 verificações OK. `jq` executado via container, pois falta no host. Gate ajustado para 3 valores (ADR-07 revisado) |
| 2026-12-23 | F2 | `.harness/gate-dynamic.sh` | exit 0 | Fornecedor inserido só no banco, sem alterar código |
| 2026-12-23 | F2 | `php artisan test` no container e `pint --test` | exit 0 | 36 testes, 246 assertions (SQLite em memória) |
| 2026-12-23 | F2 | `GET /api/documentation` | 200 | Swagger UI servindo `contracts/openapi.yaml`; contrato válido no Redocly |
| 2026-12-23 | F3 | `php artisan test` no container | exit 0 | 53 testes, 303 assertions; mesma suíte verde também em um PostgreSQL temporário |
| 2026-12-23 | F3 | `pint --test` e `phpstan analyse` no container | exit 0 | Larastan nível 8 em app, database, routes e tests, sem baseline |
| 2026-12-23 | F3 | `gate-contract.sh` e `gate-dynamic.sh` | exit 0 | `jq` executado via container, pois falta no host |
| 2026-12-23 | F4 | `npm run typecheck`, `lint`, `test -- --run`, `build` em `web/` | exit 0 | 13 testes (login e listagem) |
| 2026-12-23 | F4 | Fluxo no Chrome contra a API real | OK | Login 401/200, paginação, filtros, switch, sessão após recarregar, sair; 1907, 820 e 390 px sem rolagem lateral |
| 2026-12-23 | F4 | `.harness/verify-all.sh` | alterado, não executado | Contrato OpenAPI inválido agora reprova; o script completo depende do Storybook (F6) |
| 2026-12-23 | F5 | `npm run typecheck`, `lint`, `test -- --run`, `build` em `web/` | exit 0 | 33 testes, incluindo troca de fornecedor, Yup, payloads `parameters`/`credentials` e erros `422` |
| 2026-12-23 | F5 | Criar e editar no Chrome contra a API real | OK | Segredo preservado e criptografado no PostgreSQL; LocaFast inserida só no banco funcionou no formulário |
| 2026-12-23 | F6 | `.harness/verify-all.sh` | exit 0 | Todos os gates; `jq` executado via container, pois falta no host |
| 2026-12-23 | F6 | Storybook no Chrome | OK | 29 stories renderizadas sem erro |
| 2026-12-23 | F6 | Instalação do zero em cópia limpa | exit 0 | `docker compose up --build --wait`, login 200, `npm ci` e build do front |
| 2026-12-23 | F6 | Deploy na Vercel, Render e Neon | OK | Login, criar, editar, inativar, ativar e buscar conferidos no Chrome no site publicado |
