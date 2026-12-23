# Eval Checklist — 9 Critérios de Avaliação Biztrip

Preencha com evidências reais antes da entrega final.

| # | Critério Biztrip | O que verificar | Status | Evidência |
| --- | --- | --- | --- | --- |
| 1 | **Funcionalidade** | Login, listar, filtrar, paginar, criar, editar, inativar, ativar funcionando ponta-a-ponta | `[x]` | Login, listar, filtrar, paginar, criar, editar, inativar e ativar conferidos no Chrome contra a API real; 33 testes no front e 53 na API |
| 2 | **API e banco de dados** | Porta `3000`, `/api/v1`, shapes exatos, `200/201/204/401/404/422`, FK/UUID/UNIQUE, zero N+1 | `[x]` | `gate-contract.sh` com 12 verificações OK; contagem de queries da listagem testada; suíte também verde em PostgreSQL |
| 3 | **Dinamismo** | `gate-dynamic.sh` (4º fornecedor `LocaFast` no DB) passou sem tocar código no back ou front | `[x]` | `gate-dynamic.sh` passou; LocaFast inserida só no banco foi cadastrada pelo formulário no Chrome |
| 4 | **Validação e Erros** | Regras server-side (`DB::transaction`) + Yup client-side + exibição de erros `422` da API | `[x]` | Regras em `ParameterValueValidator` e `credentialForm.ts`; erros `422` exibidos no campo certo (`CredentialFormModal.test.tsx`) |
| 5 | **Usabilidade** | Fiel a `wireframe_1.png` e `wireframe_2.png`, responsivo, Radix a11y (foco/ESC/aria) | `[x]` | Telas comparadas aos wireframes, com cores medidas neles; listagem em 1907, 820 e 390 px e modal em 1907 e 390 px. Sem auditoria formal de acessibilidade |
| 6 | **Código** | Services/Requests/Resources limpos, TS strict sem `any`, `pint`, `phpstan`, `eslint` verdes | `[x]` | Pint, PHPStan nível 8 sem baseline, ESLint sem avisos e TypeScript strict, todos com exit 0 |
| 7 | **Documentação** | Swagger/OpenAPI completo + `README.md` reproduzível do zero + Storybook buildado | `[x]` | Swagger conferido no Chrome; README testado em cópia limpa (API, seed e build do front); Storybook com 29 stories |
| 8 | **Feedback de Usuário** | Toasts/inline para sucesso e erro em todas as ações (login, CRUD, switch, filtros) | `[x]` | Toasts em login, criar, editar, ativar e inativar; mensagens na tela para falhas de login, listagem e formulário |
| 9 | **Testes automatizados** | Pest/PHPUnit (fluxos felizes + negativos + criptografia) e Vitest/RTL verdes | `[x]` | 53 testes PHPUnit (303 assertions) e 33 Vitest/RTL |
| + | **Bônus extras** | Docker 1-comando, criptografia+máscara `password`, deploy front (+ API bônus) | `[ ]` parcial | Docker e criptografia prontos. **Pendente:** deploy do front (obrigatório na entrega) e da API |
