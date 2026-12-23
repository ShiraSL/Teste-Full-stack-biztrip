# Harness Engineering — Desafio Full Stack Biztrip

Este documento define o **harness de engenharia** que envolve o(s) agente(s) de código durante a execução do desafio, garantindo que **a spec (SDD) governe o código**, que **nenhum contrato do Notion seja quebrado silenciosamente** e que **todo avanço seja validado por gates determinísticos e executáveis**.

---

## 1. Arquitetura do Harness

```mermaid
flowchart TD
    S["Source of Truth<br/>.specs/01-sdd-biztrip.md<br/>contracts/openapi.yaml<br/>docs/wireframes/"] --> C["Context Layer<br/>AGENTS.md (regras curtas e invariantes)<br/>adr/ (decisões fechadas)"]
    C --> O["Orchestrator Agent<br/>(lê SDD, fatia tarefas, nunca edita app sem plano)"]
    O --> BE["Backend Agent<br/>escopo: api/ + contracts/"]
    O --> FE["Frontend Agent<br/>escopo: web/"]
    BE --> G["Verification & Guardrail Gates<br/>(executáveis / determinísticos)"]
    FE --> G
    G --> G1["Gate 1: Contrato & Porta 3000<br/>(OpenAPI + wrapping assimétrico + POST vs PUT)"]
    G --> G2["Gate 2: Dinamismo Zero-Hardcode<br/>(4o fornecedor no DB sem tocar código)"]
    G --> G3["Gate 3: Qualidade Estática<br/>(Pint/PHPStan + ESLint/tsc --noEmit)"]
    G --> G4["Gate 4: Testes & Segurança<br/>(Pest/PHPUnit + Vitest/RTL + máscara password)"]
    G --> G5["Gate 5: Build & Entrega<br/>(Docker up + Vite build + Storybook build + README)"]
    G1 & G2 & G3 & G4 & G5 -->|"FAIL (log compacto)"| O
    G1 & G2 & G3 & G4 & G5 -->|"ALL PASS"| R["Eval Rubric<br/>(9 critérios Biztrip) + Entrega"]
```

### Princípios do Harness
1. **Spec como Lei, Testes como Juiz:** Nenhum agente declara uma tarefa concluída apenas "lendo o código" — é obrigatório rodar o gate correspondente e capturar saída real.
2. **Progressive Disclosure (Controle de Contexto):** `AGENTS.md` permanece curto (< 120 linhas) e aponta para `docs/` e `.specs/`. Detalhes pesados (schema, payloads) ficam em arquivos lidos sob demanda.
3. **Invariantes Imutáveis:** Regras que costumam ser violadas por LLMs (wrapping `data`, `parameters` no POST vs `credentials` no PUT, porta `3000`, React 18 + Query v4, zero hardcode) viram **hard guardrails** no `AGENTS.md` **e** assertions automáticas nos testes.
4. **Feedback Rápido e Determinístico:** Falhas de gate retornam apenas o erro objetivo (não despejar milhares de linhas de log no contexto).
5. **Segurança e Higiene:** Nenhum segredo/chave real no repo, nenhum valor `password` em texto plano no banco ou em logs/respostas.

---

## 2. Estrutura de Repositório Recomendada

```text
biztrip-credentials/
├── AGENTS.md                        # Contexto curto + hard guardrails para qualquer agente
├── docker-compose.yml               # api (porta 3000) + postgres + opcional web
├── README.md                        # Guia completo de execução, decisões e arquitetura
├── contracts/
│   └── openapi.yaml                 # Fonte única do contrato HTTP/JSON
├── .specs/
│   ├── 01-sdd-biztrip.md            # SDD completo (cópia/link no repo)
│   └── task-status.md               # Checklist vivo atualizado a cada fase
├── .harness/
│   ├── verify-all.sh                # Roda todos os gates em sequência
│   ├── gate-contract.sh             # Verifica porta 3000, rotas, status HTTP e shapes JSON
│   ├── gate-dynamic.sh              # Insere 4º fornecedor no DB e prova zero hardcode
│   └── eval-checklist.md            # Rubrica dos 9 critérios Biztrip
├── docs/
│   ├── wireframes/
│   │   ├── wireframe_1.png
│   │   └── wireframe_2.png
│   └── adr/                         # ADRs extraídos do SDD (ADR-01..ADR-11)
├── api/                             # Laravel (PHP) + Sanctum + Pest/PHPUnit + OpenAPI
│   ├── app/
│   │   ├── Http/Controllers/Api/V1/
│   │   ├── Http/Requests/Api/V1/
│   │   ├── Http/Resources/Api/V1/
│   │   ├── Models/
│   │   ├── Services/                # CredentialService, ParameterValueValidator
│   │   └── Exceptions/
│   ├── database/migrations/
│   ├── database/seeders/
│   └── tests/Feature/Api/V1/
└── web/                             # React 18 + TS + Vite + Stitches + Radix + Query v4
    ├── .storybook/
    └── src/
        ├── api/                     # client HTTP, interceptors, endpoints tipados
        ├── styles/                  # stitches.config.ts, globalStyles.ts
        ├── components/              # Button, Input, Badge, Modal, Switch, Toast...
        ├── features/
        │   ├── auth/
        │   └── credentials/         # CredentialCard, CredentialFormModal, DynamicField...
        ├── hooks/                   # useProviders, useProviderParameters, useCredentials...
        ├── pages/                   # LoginPage, CredentialsPage
        └── test/                    # setup Vitest/RTL + MSW handlers
```

---

## 3. Conteúdo Pronto para `AGENTS.md`

Salve o bloco abaixo na raiz do projeto como `AGENTS.md`:

```markdown
# AGENTS.md — Desafio Full Stack Biztrip (CRUIA de Credenciais)

## Fonte de Verdade
- Spec: `.specs/01-sdd-biztrip.md`
- Contrato: `contracts/openapi.yaml`
- Wireframes: `docs/wireframes/wireframe_1.png` e `wireframe_2.png`
- Estado das tarefas: `.specs/task-status.md`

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
```

---

## 4. Topologia de Agentes & Contratos de Handoff

Quando executar com subagentes (ex.: Claude Code, Antigravity `/teamwork`, Codex multi-agent) ou em sessões separadas:

| Agente | Escopo de Escrita | Escopo de Leitura | Responsabilidade | Critério de Saída (Handoff) |
| --- | --- | --- | --- | --- |
| **Orchestrator / Architect** | `.specs/`, `docs/adr/`, `contracts/openapi.yaml`, `docker-compose.yml` | Todo o repo | Manter SDD vivo, destravar ADRs, orquestrar fases em ordem, rodar `verify-all.sh` | Checklist atualizado + aprovação final nos 9 critérios |
| **Backend Engineer** | `api/` | `.specs/`, `contracts/`, `AGENTS.md` | Migrations, Seed, Sanctum, Services, Validators dinâmicos, Resources, Swagger, Pest/PHPUnit | `artisan test` + `pint` + `gate-contract.sh` + `gate-dynamic.sh` verdes |
| **Frontend Engineer** | `web/` | `.specs/`, `contracts/`, `docs/wireframes/`, `AGENTS.md` | Tema Stitches, Radix UI, Query v4, RHF + Yup dinâmico, Storybook, Vitest/RTL | `lint` + `typecheck` + `vitest` + `build` + `build-storybook` verdes |
| **QA / Contract Verifier** | Apenas `.harness/` e relatórios de bug (nunca corrige app sozinho) | Todo o repo | Testar cenários negativos, N+1, isolamento de UUID entre fornecedores/credenciais, fidelidade visual aos wireframes | Relatório `PASS/FAIL` com evidências HTTP (`curl`/Pest) e checklist visual |

> **Dica de paralelização:** Após `contracts/openapi.yaml` estar fechado na **Fase 0**, o **Frontend Engineer** pode construir a UI usando handlers **MSW (Mock Service Worker)** idênticos ao OpenAPI **em paralelo** ao **Backend Engineer**. No fim, basta desligar o MSW e apontar `VITE_API_URL=http://localhost:3000/api/v1`.

---

## 5. Guardrails Executáveis (Verification Gates)

### 5.1 `./.harness/gate-dynamic.sh` (O Teste Anti-Hardcode)
Este script prova o requisito mais valioso do desafio — **zero hardcode**:

1. Garante que a API está de pé em `http://localhost:3000/api/v1` e obtém token via `POST /login` com `teste@biztrip.com.br` / `password`.
2. Insere via `php artisan tinker` um **4º fornecedor temporário** (`LocaFast`, `service_type: rental`, parâmetros: `Código Locadora` (`number`, obrigatório) e `Site de suporte` (`url`, opcional)).
3. Chama `GET /api/v1/providers?service_type=rental` -> valida `200` e presença de `LocaFast`.
4. Chama `GET /api/v1/credentials/providers/{uuid}/parameters` -> valida `200`, `service_types: ["rental"]` e os 2 parâmetros.
5. Chama `POST /api/v1/credentials/providers/{uuid}` com `Código Locadora: "nao-numero"` -> valida `422`.
6. Chama `POST /api/v1/credentials/providers/{uuid}` com `Código Locadora: "12345"` -> valida `201` e `credential_uuid` presente na raiz (sem wrapper `data`).
7. Chama `PATCH /api/v1/credentials/{credential_uuid}/inactive` -> valida `204` e body vazio.
8. Chama `PATCH /api/v1/credentials/{credential_uuid}/active` -> valida `204` e body vazio.
9. Limpa os registros temporários em `trap EXIT` (ou roda contra banco de teste).

### 5.2 `./.harness/gate-contract.sh` (Verificação de Shape & Status HTTP)
Checklist automatizado em PHPUnit/Pest (e smoke `curl`/jq contra `http://localhost:3000/api/v1`):
- [ ] `POST /login` sem wrapper `data` + `token.{type,value,created_at}` + `user.{uuid,name,email}` + status `200`.
- [ ] `GET /providers` sem token -> `401`.
- [ ] `GET /providers` com token -> `data[]` com `{uuid,name,slug,logo,service_type,active}`.
- [ ] `GET /providers?service_type=hotel` retorna somente hotéis.
- [ ] `GET /credentials/providers/{provider}/parameters` -> `data.{service_types,parameters}` (cada item `{uuid,title,description,input_type,required}`).
- [ ] `POST /credentials/providers/{provider}` aceita `parameters[].{credential_parameter_uuid,value}` -> `201`, raiz com `credential_uuid`, `provider`, `credential_values`.
- [ ] `POST` rejeita parâmetro de outro fornecedor (`422`), parâmetro duplicado (`422`), `service_type` inválido (`422`), obrigatório faltando (`422`), `email`/`url`/`number` inválidos (`422`).
- [ ] `GET /credentials?name=...&provider=...&page=1` -> `data[]` + `meta.{current_page,last_page,per_page:10,total}`.
- [ ] `GET /credentials/{id}` -> `200` mesmo shape do `POST`, raiz sem `data`.
- [ ] `GET /credentials/uuid-inexistente` -> `404` JSON.
- [ ] `PUT /credentials/{id}` aceita `credentials[].{uuid,value}` -> `200` raiz sem `data`.
- [ ] `PUT` rejeita `credential_values.uuid` de outra credencial (`422`).
- [ ] `PUT` com valor mascarado em campo `password` preserva segredo criptografado no DB.
- [ ] `PATCH .../inactive` e `PATCH .../active` -> `204` sem body e idempotentes.
- [ ] Checagem no banco: coluna `credential_values.value` de parâmetro `password` **não** contém o texto puro (`!== 'meu-secret'`).

### 5.3 `./.harness/verify-all.sh` (Pipeline Único)
Ordem recomendada (fail-fast):
1. `api`: `pint --test` -> `phpstan analyse` -> `php artisan test`
2. `contracts`: validação sintática de `contracts/openapi.yaml` (ex.: `redocly lint` ou `swagger-cli validate`)
3. `runtime`: smoke test em `http://localhost:3000/api/v1` (`gate-contract.sh` + `gate-dynamic.sh`)
4. `web`: `eslint` -> `tsc --noEmit` -> `vitest run` -> `vite build` -> `build-storybook`
5. `docs`: verificar existência de `README.md` com instruções de `docker`, `migrate --seed`, credenciais de teste e URL do Swagger/Storybook.

---

## 6. Gestão de Contexto, Loops de Retry & Escalação

### Como evitar *Context Rot*
- **Uma fase por vez:** Carregar somente a seção do SDD relevante à fase atual.
- **Estado externo persistente:** Registrar decisões, progresso e bugs encontrados em `.specs/task-status.md` em vez de depender da memória da conversa.
- **Logs curtos:** Redirecionar logs longos de build/test para arquivo ou filtrar apenas falhas (`--stop-on-failure` / `--reporter=dot` quando verde).

### Política de Escalação (Human-in-the-Loop)
O agente **deve parar e perguntar ao usuário** apenas se:
1. Houver divergência real entre o vídeo `desafio-full-stack-biztrip.mp4` e os wireframes/texto analisados.
2. Um requisito exigir quebrar compatibilidade literal do contrato do Notion (ex.: retornar `password` em texto plano vs mascarado caso algum script avaliador espere o valor literal — ver ADR-06).
3. O deploy exigir credenciais/tokens de conta externa (Vercel, Netlify, Railway, Render, Fly.io).
4. Um gate falhar **3 vezes seguidas** pela mesma causa raiz (anti-loop infinito).

### O que o agente pode decidir sozinho (autonomia)
- Nomes internos de classes, helpers, pastas secundárias e organização de testes.
- Escolha entre `l5-swagger` e `scramble` (preferência: `l5-swagger` ou `contracts/openapi.yaml` servido via Swagger UI para controle pixel-perfect dos exemplos do Notion).
- Uso de factories, seeders extras de demo (isolados do `DatabaseSeeder` padrão) e componentes utilitários internos.

---

## 7. Rubrica de Avaliação (Eval Gate Final — 9 Critérios Biztrip)

Antes de encerrar o desafio, o agente preenche esta tabela com **evidência verificada**:

| # | Critério Biztrip | Peso / Foco | Checklist de Aprovação | Status |
| --- | --- | --- | --- | --- |
| 1 | **Funcionalidade** | Obrigatório | Login, listar, filtrar, paginar, criar, editar, inativar, ativar funcionando ponta-a-ponta | `[ ]` |
| 2 | **API e banco de dados** | Obrigatório | Porta `3000`, `/api/v1`, shapes exatos, `200/201/204/401/404/422`, FK/UUID/UNIQUE, zero N+1 | `[ ]` |
| 3 | **Dinamismo** | Diferencial-chave | `gate-dynamic.sh` (4º fornecedor no DB) passou sem tocar código no back ou front | `[ ]` |
| 4 | **Validação e Erros** | Obrigatório | Regras server-side (`DB::transaction`) + Yup client-side + exibição de erros `422` da API | `[ ]` |
| 5 | **Usabilidade** | Obrigatório | Fiel a `wireframe_1.png` e `wireframe_2.png`, responsivo, Radix a11y (foco/ESC/aria) | `[ ]` |
| 6 | **Código** | Obrigatório | Services/Requests/Resources limpos, TS strict sem `any`, `pint`, `phpstan`, `eslint` verdes | `[ ]` |
| 7 | **Documentação** | Obrigatório | Swagger/OpenAPI completo + `README.md` reproduzível do zero + Storybook buildado | `[ ]` |
| 8 | **Feedback de Usuário** | Obrigatório | Toasts/inline para sucesso e erro em todas as ações (login, CRUD, switch, filtros) | `[ ]` |
| 9 | **Testes automatizados** | Bônus forte / Entrega | Pest/PHPUnit (fluxos felizes + negativos + criptografia) e Vitest/RTL verdes | `[ ]` |
| + | **Bônus extras** | Diferencial | Docker 1-comando, criptografia+máscara `password`, deploy front (+ API bônus) | `[ ]` |
