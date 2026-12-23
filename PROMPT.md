# Prompts Prontos para Execução — Desafio Full Stack Biztrip

Use o **Prompt Mestre** se quiser que o agente execute o ciclo completo com disciplina de Harness + SDD, ou use os **Prompts por Fase** se preferir revisar e aprovar cada marco (recomendado para manter alta qualidade dentro dos 5 dias do desafio).

---

## Opção A — Prompt Mestre Completo (Copy-Paste)

```markdown
Você é um Engenheiro Full Stack Sênior operando sob disciplina estrita de **Spec-Driven Development (SDD)** e **Harness Engineering**.

Sua missão é projetar, implementar, testar e documentar o **Desafio Full Stack Biztrip (“CRUIA” de Credenciais)** — gerenciamento dinâmico de credenciais de fornecedores de viagem.

### 1. Fontes de Verdade (leia antes de codar)
- SDD: `.specs/01-sdd-biztrip.md` (ou o documento SDD anexado a esta conversa)
- Harness: `.harness/` e `AGENTS.md`
- Wireframes: `docs/wireframes/wireframe_1.png` (listagem "Credenciais") e `docs/wireframes/wireframe_2.png` (modal "Nova credencial")

### 2. Invariante Central (Inviolável)
- **ZERO hardcode de fornecedores ou campos.** Os parâmetros de cada fornecedor vêm exclusivamente do banco de dados (`credential_parameters`). Inserir um 4º fornecedor com novos parâmetros no banco NÃO pode exigir alteração de código no back-end nem no front-end.

### 3. Hard Guardrails de Contrato e Stack
1. **Estrutura:** Monorepo com `api/` (Laravel + PostgreSQL + Sanctum), `web/` (React 18 + TS strict + Vite), `contracts/openapi.yaml`, `docker-compose.yml` e `README.md`.
2. **API na porta `3000` com prefixo `/api/v1`.**
3. **Wrapping JSON literal do desafio (NÃO padronize à força):**
   - SEM wrapper `data`: `POST /login`, `POST /credentials/providers/:provider`, `GET /credentials/:credential`, `PUT /credentials/:credential`.
   - COM wrapper `data`: `GET /providers`, `GET /credentials/providers/:provider/parameters`, `GET /credentials` (+ `meta` com `per_page: 10`).
4. **Assimetria `POST` vs `PUT` (obrigatória):**
   - `POST /api/v1/credentials/providers/:provider` recebe `parameters: [{ credential_parameter_uuid, value }]` e retorna `201`.
   - `PUT /api/v1/credentials/:credential` recebe `credentials: [{ uuid, value }]` (`uuid` = `credential_values.uuid`) e retorna `200`.
5. **Ativação / Inativação:** `PATCH /api/v1/credentials/:credential/inactive` e `PATCH /api/v1/credentials/:credential/active` -> `204 No Content` (body vazio, idempotentes).
6. **Segurança (Bônus):** Valores com `input_type = "password"` criptografados no DB (`encrypted`) e mascarados (`"••••••••"`) nas respostas. No `PUT`, reenviar o sentinel de máscara preserva o segredo atual.
7. **Seed idempotente obrigatório:**
   - Usuário: `teste@biztrip.com.br` / `password`
   - `Voa Brasil` (`airway`): `Usuário` (text, req), `Senha` (password, req), `Código da agência` (number, req)
   - `Hotel Prime` (`hotel`): `API Key` (text, req), `Secret` (password, req), `URL de callback` (url, opt)
   - `Rodoviária Já` (`road`): `Token` (password, req), `E-mail de contato` (email, opt)
8. **Stack Front-end fixa (não substitua):** React 18 + TypeScript strict + Vite + `@stitches/react` + Radix UI (`Dialog`, `Select`, `Switch`, `Toast`) + `@tanstack/react-query` v4 + `react-hook-form` + `yup` + Vitest + React Testing Library + Storybook.
9. **Fidelidade visual aos wireframes:**
   - Listagem: header `Credenciais` + busca `Buscar credencial` + `+ Nova credencial`; cards com borda azul contendo `Nome`, `Fornecedor`, ícone de `Serviço` (`airway`/`hotel`/`road`), ícone editar e switch `Ativo`/`Inativo`; rodapé fixo `Anterior` / página / `Próximo`.
   - Modal: `Nova credencial` / `Editar credencial`, tags âmbar `Obrigatório`, selects `Fornecedor` e `Tipo de serviço`, campos dinâmicos renderizados a partir da rota de parâmetros da API, botões `Cancelar` / `Adicionar`.

### 4. Fluxo de Execução com Gates (execute em ordem)
Não avance de fase sem rodar e passar o gate correspondente com saída real (`exit code 0`):

- **Fase 0 — Bootstrap & Harness:** Criar estrutura `api/`, `web/`, `contracts/openapi.yaml`, `AGENTS.md`, `.specs/task-status.md`, `docker-compose.yml` (porta `3000`) e scripts `.harness/gate-contract.sh`, `.harness/gate-dynamic.sh`, `.harness/verify-all.sh`.
- **Fase 1 — Banco & Seed:** Migrations (UUIDs únicos/indexados, `provider_service_types`, `credential_parameters`, `credentials`, `credential_values`), models com route binding por UUID e `DatabaseSeeder` idempotente. *Gate:* `migrate:fresh --seed` rodando 2x sem erro nem duplicatas.
- **Fase 2 — API REST (Req 0–9):** Auth Sanctum, Controllers/Requests/Services/Resources, `ParameterValueValidator` dinâmico (`text`, `password`, `number`, `email`, `url`), `DB::transaction`, handler JSON para `401/404/422`, eager loading (sem N+1), criptografia + máscara de `password` e OpenAPI/Swagger. *Gate:* `contracts/openapi.yaml` validado e todos os endpoints aderentes.
- **Fase 3 — Testes & Gates da API:** Escrever Feature/Unit tests (Pest/PHPUnit) cobrindo Req 1–9, isolamento de UUIDs entre fornecedores/credenciais, preservação de senha mascarada e paginação/filtros. *Gate:* `pint --test`, `phpstan`, `artisan test`, `gate-contract.sh` e `gate-dynamic.sh` (inserindo 4º fornecedor `LocaFast` no DB sem tocar código) 100% verdes.
- **Fase 4 — Front-end Base (Auth + Listagem):** Setup React 18/Vite/Stitches/Radix/Query v4/RHF/Yup, interceptor HTTP (`VITE_API_URL`), página `/login` e `/credentials` fiel a `wireframe_1.png`, busca com debounce, filtro de fornecedor, paginação (`keepPreviousData`) e toggle Ativo/Inativo com toast.
- **Fase 5 — Modal Dinâmico CRUIA:** Modal `Nova credencial` / `Editar credencial` fiel a `wireframe_2.png`, busca de parâmetros via API ao selecionar fornecedor, geração dinâmica do schema Yup, mapeamento de erros `422` da API para `setError`, preservação de senha mascarada na edição e estados loading/empty/error.
- **Fase 6 — Testes Front, Storybook & Entrega:** Testes Vitest + RTL (incluindo troca dinâmica de fornecedor no formulário, validação Yup, edição com chave `credentials`, toggle e erros `422`), stories Storybook, `eslint`, `tsc --noEmit`, `vite build`, `build-storybook`, `README.md` completo e preenchimento da rubrica dos 9 critérios Biztrip.

### 5. Regras de Operação e Escalação
- Atualize `.specs/task-status.md` ao concluir cada fase.
- Nunca invente sucesso de teste: mostre o comando e o resumo real da saída.
- Pare e pergunte ao humano **apenas** se: (a) detectar divergência no contrato que exija quebrar compatibilidade com o Notion, (b) precisar de credenciais externas para deploy, ou (c) um gate falhar 3 vezes seguidas pela mesma causa raiz.
- Ao concluir, entregue um resumo curto com: comandos para rodar, URLs (API, Swagger, Web, Storybook), resultado dos gates e rubrica dos 9 critérios Biztrip.
```

---

## Opção B — Prompts Modulares por Fase (Execução Incremental)

### Fase 0 — Bootstrap & Harness
```markdown
Leia `.specs/01-sdd-biztrip.md` e `.harness/` (ou os artefatos SDD + Harness anexados).
Execute apenas a **Fase 0**: crie a estrutura do monorepo (`api/`, `web/`, `contracts/openapi.yaml`, `docs/adr/`, `.specs/task-status.md`, `AGENTS.md`, `docker-compose.yml` com PostgreSQL e API na porta `3000`) e os scripts `.harness/gate-contract.sh`, `.harness/gate-dynamic.sh` e `.harness/verify-all.sh`.
Não implemente controllers nem componentes React ainda. Ao finalizar, valide o `openapi.yaml` e apresente o status da Fase 0.
```

### Fase 1 + 2 — Back-end Completo (DB, Seed, Req 0–9, OpenAPI)
```markdown
Seguindo `AGENTS.md` e `.specs/01-sdd-biztrip.md`, implemente as **Fases 1 e 2** em `api/`:
- Migrations, models (binding por `uuid`), `provider_service_types`, `DatabaseSeeder` idempotente com o usuário de teste e os 3 fornecedores (Voa Brasil, Hotel Prime, Rodoviária Já).
- Endpoints Req 0–9 com wrapping JSON literal (sem `data` no Login/Create/Show/Update; com `data` no Providers/Parameters/List).
- `POST` com `parameters: [{ credential_parameter_uuid, value }]`; `PUT` com `credentials: [{ uuid, value }]`.
- Validação dinâmica (`input_type`, `required`, pertencimento ao fornecedor/credencial, `service_type`, sem duplicatas) dentro de `DB::transaction`.
- Criptografia + mascaramento (`"••••••••"`) para `input_type = "password"`, preservando o segredo se o `PUT` reenviar a máscara.
- Documentação Swagger/OpenAPI acessível em `/api/documentation`.
Rode `migrate:fresh --seed` duas vezes e atualize `.specs/task-status.md`.
```

### Fase 3 — Testes & Guardrails da API
```markdown
Execute a **Fase 3** em `api/`:
Escreva testes automatizados (Pest/PHPUnit) cobrindo todos os cenários Given-When-Then do SDD (fluxos felizes, 401, 404, 422 por isolamento de UUID entre fornecedores e credenciais, validação de `email`/`url`/`number`, paginação/filtros combináveis, criptografia+máscara e preservação no `PUT`, idempotência do `PATCH` 204 e teste do 4º fornecedor `LocaFast` inserido no banco).
Rode `pint --test`, `phpstan`, `artisan test`, `gate-contract.sh` e `gate-dynamic.sh`. Não encerre até tudo passar com saída real `0`.
```

### Fase 4 + 5 — Front-end Completo (Fiel aos Wireframes)
```markdown
Seguindo `AGENTS.md`, `.specs/01-sdd-biztrip.md` e os wireframes `wireframe_1.png` e `wireframe_2.png`, implemente as **Fases 4 e 5** em `web/`:
- React 18 + TS strict + Vite + `@stitches/react` + Radix UI (`Dialog`, `Select`, `Switch`, `Toast`) + `@tanstack/react-query` v4 + `react-hook-form` + `yup`.
- Tema Stitches fiel ao visual limpo azul/cinza/âmbar dos wireframes e totalmente responsivo.
- Login (`/login`) e rota protegida `/credentials` com busca (`name` com debounce), filtro de fornecedor, paginação (`per_page=10`, `keepPreviousData`), cards com ícone por `service_type` e toggle Ativo/Inativo.
- Modal dinâmico `Nova credencial` / `Editar credencial`: busca parâmetros da API ao trocar fornecedor, gera schema Yup dinâmico, exibe tags `Obrigatório`, suporta `input_type` (`text`, `password` com show/hide, `number`, `url`, `email`), envia `parameters` no POST e `credentials` no PUT, mapeia erros `422` da API para `setError` e exibe Toasts em todas as ações.
Conecte à API real em `http://localhost:3000/api/v1` e valide o fluxo CRUIA completo.
```

### Fase 6 — Testes Front, Storybook, README & Auditoria Final
```markdown
Execute a **Fase 6**:
- Testes Vitest + React Testing Library cobrindo login, listagem/filtros/paginação, troca dinâmica de fornecedor no modal, validação Yup, envio do payload `credentials` no `PUT`, toggle Ativo/Inativo e exibição de erros `422` da API.
- Stories Storybook para os componentes principais (`Button`, `Input`, `Badge`, `CredentialCard`, `DynamicField`, `EmptyState`, `Pagination`).
- `README.md` completo (setup Docker, migrations/seed, usuário teste, variáveis de ambiente, URLs Swagger/Storybook e decisões ADR).
- Rode `./.harness/verify-all.sh` e entregue a tabela preenchida dos **9 Critérios de Avaliação Biztrip** com evidências reais.
```

---

## Dica de Uso no Dia 1 ao Dia 5 (Prazo do Desafio)
- **Dia 1:** Fase 0 + Fase 1 + Fase 2 (contrato e API sólida).
- **Dia 2:** Fase 3 + Docker + OpenAPI (gates da API 100% verdes).
- **Dia 3:** Fase 4 + Fase 5 (front-end integrado fiel aos wireframes).
- **Dia 4:** Fase 6 (Vitest/RTL + Storybook + README).
- **Dia 5:** Deploy (front-end obrigatório + API bônus), teste limpo em máquina/navegador anônimo e revisão final da rubrica.
