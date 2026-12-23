# SDD — Spec-Driven Development: Desafio Full Stack Biztrip (“CRUIA” de Credenciais)

> **Fonte:** Página Notion *Desafio Full Stack BIZTRIP* (`4bcf0a94-f3f3-8252-9561-01020c25607d`) e wireframes `wireframe_1.png` e `wireframe_2.png` (editada em `2026-12-23T03:17:21Z`).
>
> **Nota de cobertura:** O vídeo `desafio-full-stack-biztrip.mp4` anexado ao Notion não teve seu conteúdo de áudio/quadros inspecionado aqui. Antes da implementação de UI, valide se há detalhes adicionais de style-guide (ex.: paleta hexadecimal exata, tipografia ou tela de login) no vídeo.

---

## 1. Visão Geral & Escopo

### 1.1 Objetivo
Construir uma aplicação Full Stack de **CRUIA** (**C**reate, **R**ead, **U**pdate, **I**nactivate, **A**ctivate) para gerenciamento **dinâmico** de credenciais de integração de uma agência de viagens com seus fornecedores (companhias aéreas, hotéis, empresas de ônibus e futuros tipos).

### 1.2 Invariante Central do Desafio
> **Zero hardcode de fornecedores ou campos:** Os parâmetros de cada fornecedor vêm exclusivamente do banco de dados. Cadastrar um novo fornecedor com novos parâmetros no banco **não pode exigir alteração de código** no back-end nem no front-end.

### 1.3 Escopo Entregável
- **Parte 1 — Back-end (`api/`):** API REST em **Laravel (PHP)** + **MySQL ou PostgreSQL**, autenticação por token Bearer (**Laravel Sanctum**), porta `3000`, prefixo `/api/v1`, documentação **OpenAPI/Swagger**, migrations + seeds, testes automatizados e `docker-compose`.
- **Parte 2 — Front-end (`web/`):** SPA em **React + TypeScript + Vite**, **Stitches**, **Radix UI**, **TanStack Query v4**, **React Hook Form + Yup**, **Vitest + React Testing Library**, **Storybook**, consumindo a própria API.
- **Entrega:** Repositório GitHub (monorepo `api/` + `web/` recomendado), `README.md` com setup completo, deploy do front-end obrigatório (API como bônus). Prazo de referência do desafio: **5 dias**.

### 1.4 Fora de Escopo (Non-Goals)
- Hardcode de formulários ou regras condicionais por nome/slug de fornecedor (`if (provider === 'hotel-prime')`).
- Ferramentas auto-geradoras de API (json-server, Loopback, etc.).
- Exclusão física (`DELETE`) de credenciais — o ciclo de vida usa apenas ativação/inativação lógica (`active: true/false`).
- Cadastro de usuário público (registro/forgot-password) ou CRUD administrativo de fornecedores na UI (fornecedores e parâmetros entram via seed/migration, embora a API deva suportar novos registros no banco sem mudança de código).
- Integração real com APIs externas dos fornecedores (Voa Brasil, Hotel Prime, Rodoviária Já).

---

## 2. Constituição Técnica & ADRs (Decisões para Ambiguidades do Notion)

Estas decisões fecham lacunas/sutilezas identificadas diretamente nos requisitos do Notion antes de qualquer linha de código ser escrita.

| ID | Decisão | Justificativa / Impacto no Contrato |
| --- | --- | --- |
| **ADR-01** | **Estrutura do repositório:** Monorepo com `api/` e `web/` + `docker-compose.yml` na raiz + `contracts/openapi.yaml`. | Facilita execução com 1 comando e verificação de contrato entre back-end e front-end. |
| **ADR-02** | **Identificador `:provider` nas rotas:** Sempre o `uuid` do fornecedor (`providers.uuid`). | Alinha com o exemplo de payload onde `provider.uuid` é o identificador público; evita expor IDs auto-incremento. Retornar `404` se UUID inválido ou inexistente. |
| **ADR-03** | **`service_type` vs `service_types`:** A tabela `providers` mantém `service_type` (tipo principal exibido em `GET /providers`) **e** uma tabela/coluna `provider_service_types` (ex.: `['hotel']` ou `['airway', 'hotel']`) exposta em `data.service_types` no endpoint de parâmetros. | No Req 2 `provider.service_type` é `string`; no Req 3 `data.service_types` é `array<string>`. No wireframe 1, um mesmo fornecedor (`Wooba`) aparece com serviço aéreo e hotel. O seed cadastra o array com o tipo único de cada fornecedor inicial, suportando N tipos sem refatorar. |
| **ADR-04** | **Wrapping JSON assimétrico (fidelidade estrita):** `POST /login`, `POST /credentials/providers/:provider`, `GET /credentials/:credential` e `PUT /credentials/:credential` **NÃO** são embrulhados em `data`. Apenas `GET /providers`, `GET .../parameters` e `GET /credentials` usam `data`. | Laravel `JsonResource` embrulha em `data` por padrão. Usar `JsonResource::withoutWrapping()` ou `response()->json(...)` explícito para respeitar literalmente o contrato do Notion. |
| **ADR-05** | **Nomenclatura assimétrica `POST` vs `PUT`:** No `POST`, o array se chama `parameters` com `{ credential_parameter_uuid, value }`. No `PUT`, o array se chama `credentials` com `{ uuid, value }` onde `uuid` é `credential_values.uuid`. | Fidelidade literal aos Requisitos 4 e 7 do Notion. **Proibido** unificar/renomear esses campos sem atualizar a spec e o OpenAPI. |
| **ADR-06** | **Criptografia e mascaramento de `password` (Bônus):** Valores cujo parâmetro tem `input_type = 'password'` são persistidos criptografados no banco (Laravel `Crypt::encryptString` / cast `encrypted`) e retornados mascarados (ex.: `"••••••••"`) nas respostas de API. | Atende diretamente ao bônus de segurança do Notion. **Regra no `PUT`:** se o cliente enviar exatamente o sentinel de máscara (`"••••••••"`) ou omitir o campo de senha já salvo, o valor criptografado existente é **preservado**. Se enviar string não-vazia diferente da máscara, é re-criptografado e atualizado. Se enviar string vazia para parâmetro `required: true`, retorna `422`. *(Alternativa caso avaliador prefira valor literal: flag `MASK_SECRET_VALUES=true` no `.env` documentada no README).* |
| **ADR-07** | **Parâmetros opcionais no `PUT`:** **[Revisado em 2026-12-23: o `POST` pré-cria os opcionais omitidos com `value: null`; prevalece sobre o texto a seguir, ver `docs/adr/0007-parametros-opcionais-no-put.md`]** No `POST`, apenas parâmetros enviados (obrigatórios + opcionais preenchidos) criam linhas em `credential_values` — ou, melhor ainda, criar/permitir `upsert` seguro se um parâmetro opcional vier vazio ou ausente. **Decisão:** No `POST`, criar linha em `credential_values` para cada parâmetro enviado com valor; se um parâmetro opcional for omitido, não criar linha vazia (ou armazenar `null` — adotar *não criar linha* para manter paridade com o exemplo do Req 4, que omite `URL de callback`). Documentar no OpenAPI. Para permitir editar um opcional ainda não preenchido via `PUT`, disponibilizar também um modo opcional via `parameters`? **Não**, respeitar Req 7 (`credentials: [{uuid, value}]`) e, se necessário pré-criar linhas `null` no `POST` ou permitir edição de opcionais existentes: **preferência SDD:** no `POST`, criar `credential_values` para todos os parâmetros **enviados**; na UI de edição, exibir os campos presentes em `credential_values` com indicação clara de quais parâmetros pertencem ao fornecedor. (Ver *Perguntas em Aberto* na entrega final para decidir se pré-criar opcionais com `value: null`.) | Evita conflito com o payload de exemplo do Req 4 (`Hotel Prime` sem `URL de callback`) e evita bugs ao editar credencial antiga. |
| **ADR-08** | **Banco de dados:** **PostgreSQL 16** via Docker (compatível também com SQLite em memória ou PostgreSQL nos testes). | `ILIKE` nativo para filtros case-insensitive e excelente aderência a Laravel moderno. Em MySQL usar `LIKE` (já case-insensitive em collation padrão). Usar `mb_strtolower`/`LOWER(...)` para portabilidade entre Postgres/MySQL/SQLite. |
| **ADR-09** | **Fixação de stack no Front-end:** **React 18.x** + **TypeScript 5.x** + **Vite** + **`@stitches/react`** + **Radix UI** + **`@tanstack/react-query` v4** + **`react-hook-form`** + **`yup`**. | `@stitches/react` está em manutenção para React 18 (pode ter peer-dependency friction no React 19), e o link do Notion referencia explicitamente a documentação do React Query **v4**. |
| **ADR-10** | **Autenticação e Logout:** Laravel Sanctum (`personal_access_tokens`). Token enviado em `Authorization: Bearer <token>`. Rota extra opcional `POST /api/v1/logout` e `GET /api/v1/me` (marcadas como extras/bônus no OpenAPI). | Requisito 1 especifica formato `1|q8XzN2...`, assinatura nativa do Sanctum. |
| **ADR-11** | **Estratégia de Validação de `input_type`:** Suportar explicitamente `text`, `password`, `number`, `email`, `url`. Regras centralizadas em um `ParameterValueValidator` / `Rule` dinâmico no Laravel e em um `buildDynamicSchema(parameters)` com Yup no Front-end. | Garante paridade entre validação client-side e server-side e permite adicionar novos tipos em um único ponto. |

---

## 3. Modelo de Dados

### 3.1 Diagrama Entidade-Relacionamento

```mermaid
erDiagram
    USERS ||--o{ PERSONAL_ACCESS_TOKENS : has
    PROVIDERS ||--o{ PROVIDER_SERVICE_TYPES : supports
    PROVIDERS ||--o{ CREDENTIAL_PARAMETERS : defines
    PROVIDERS ||--o{ CREDENTIALS : owns
    CREDENTIALS ||--o{ CREDENTIAL_VALUES : stores
    CREDENTIAL_PARAMETERS ||--o{ CREDENTIAL_VALUES : types

    USERS {
        bigint id PK
        uuid uuid UK
        string name
        string email UK
        string password
        timestamps timestamps
    }

    PROVIDERS {
        bigint id PK
        uuid uuid UK
        string name
        string slug UK
        string logo
        string service_type
        boolean active
        timestamps timestamps
    }

    PROVIDER_SERVICE_TYPES {
        bigint id PK
        bigint provider_id FK
        string service_type
    }

    CREDENTIAL_PARAMETERS {
        bigint id PK
        uuid uuid UK
        bigint provider_id FK
        string title
        string description
        string input_type
        boolean required
        int sort_order
        timestamps timestamps
    }

    CREDENTIALS {
        bigint id PK
        uuid uuid UK
        bigint provider_id FK
        string description
        string service_type
        boolean active
        timestamps timestamps
    }

    CREDENTIAL_VALUES {
        bigint id PK
        uuid uuid UK
        bigint credential_id FK
        bigint credential_parameter_id FK
        text value
        boolean is_encrypted
        timestamps timestamps
    }
```

### 3.2 Constraints & Índices Obrigatórios
- Todas as colunas `uuid` devem ser `UNIQUE` e indexadas (usadas no route model binding: `getRouteKeyName(): string => 'uuid'`).
- `provider_service_types`: `UNIQUE (provider_id, service_type)`.
- `credential_parameters`:
  - `input_type` restrito ao conjunto `['text', 'password', 'number', 'email', 'url']`.
  - Índice em `(provider_id, sort_order)`.
- `credentials`:
  - Índice em `description`, `provider_id`, `active`, `created_at` (para paginação e filtros rápidos).
- `credential_values`:
  - `UNIQUE (credential_id, credential_parameter_id)` — impede valores duplicados para o mesmo parâmetro na mesma credencial.
  - `value` do tipo `TEXT` (para comportar ciphertexts longos de criptografia e URLs longas).
- `providers`:
  - `slug` `UNIQUE`, `name` indexado (para busca parcial `?provider=`).

### 3.3 Dados Iniciais (Seed Idempotente)
Usar `updateOrCreate` para que `php artisan db:seed` possa ser executado múltiplas vezes sem duplicar registros.

**Usuário de teste:**
- `name`: `Usuário Teste`
- `email`: `teste@biztrip.com.br`
- `password`: `password` (hasheado com bcrypt/Hash)

**Fornecedores e parâmetros:**

| Fornecedor | `slug` | `service_type` | `service_types` | Parâmetros (`title` / `description` / `input_type` / `required` / `sort_order`) |
| --- | --- | --- | --- | --- |
| Voa Brasil | `voa-brasil` | `airway` | `["airway"]` | 1. `Usuário` / `Usuário de acesso à companhia aérea` / `text` / `true`<br>2. `Senha` / `Senha de integração` / `password` / `true`<br>3. `Código da agência` / `Código numérico da agência` / `number` / `true` |
| Hotel Prime | `hotel-prime` | `hotel` | `["hotel"]` | 1. `API Key` / `Chave de acesso fornecida pelo hotel` / `text` / `true`<br>2. `Secret` / `Segredo da integração` / `password` / `true`<br>3. `URL de callback` / `Endereço que recebe as notificações` / `url` / `false` |
| Rodoviária Já | `rodoviaria-ja` | `road` | `["road"]` | 1. `Token` / `Token de autenticação da rodoviária` / `password` / `true`<br>2. `E-mail de contato` / `E-mail para contato técnico` / `email` / `false` |

> **Recomendação opcional para teste manual imediato:** Criar uma factory/seeder separado (`DemoCredentialsSeeder`, não executado obrigatoriamente por padrão ou documentado no README) com ~15 credenciais de exemplo para demonstrar a paginação (`per_page=10` -> 2 páginas). Manter o `DatabaseSeeder` limpo e fiel aos dados mínimos se o avaliador testar listagem vazia/controlada.

---

## 4. Contratos de API REST

**Base URL:** `http://localhost:3000/api/v1`  
**Headers padrão:** `Accept: application/json`, `Content-Type: application/json`  
**Auth (exceto login):** `Authorization: Bearer <token>`  
**Requisito 0:** A aplicação deve responder na porta **`3000`** com prefixo **`/api/v1`**.

### 4.1 Requisito 1 — Login (`POST /api/v1/login`) — *Público*
- **Request:**
```json
{
  "email": "teste@biztrip.com.br",
  "password": "password"
}
```
- **Validação:** `email` required|email, `password` required|string.
- **Response `200 OK` (sem wrapper `data`):**
```json
{
  "token": {
    "type": "Bearer",
    "value": "1|q8XzN2...",
    "created_at": "2026-12-20T14:00:00.000000Z"
  },
  "user": {
    "uuid": "9b1d...",
    "name": "Usuário Teste",
    "email": "teste@biztrip.com.br"
  }
}
```
- **Erros:** `401 Unauthorized` (credenciais inválidas) | `422 Unprocessable Entity` (payload inválido).

### 4.2 Requisito 2 — Listar Fornecedores (`GET /api/v1/providers`) — *Protegido*
- **Query opcional:** `?service_type=hotel` (filtrar fornecedores que suportem o tipo via `service_type` ou `provider_service_types`).
- **Response `200 OK` (com wrapper `data`):**
```json
{
  "data": [
    {
      "uuid": "4f6a...",
      "name": "Hotel Prime",
      "slug": "hotel-prime",
      "logo": "https://...",
      "service_type": "hotel",
      "active": true
    }
  ]
}
```
- **Erros:** `401 Unauthorized`.

### 4.3 Requisito 3 — Parâmetros do Fornecedor (`GET /api/v1/credentials/providers/:provider/parameters`) — *Protegido*
- **Path param:** `:provider` = `providers.uuid`.
- **Response `200 OK` (com wrapper `data`):**
```json
{
  "data": {
    "service_types": ["hotel"],
    "parameters": [
      {
        "uuid": "a1c2...",
        "title": "API Key",
        "description": "Chave de acesso fornecida pelo hotel",
        "input_type": "text",
        "required": true
      },
      {
        "uuid": "b3d4...",
        "title": "Secret",
        "description": "Segredo da integração",
        "input_type": "password",
        "required": true
      },
      {
        "uuid": "c5e6...",
        "title": "URL de callback",
        "description": "Endereço que recebe as notificações",
        "input_type": "url",
        "required": false
      }
    ]
  }
}
```
- **Erros:** `401 Unauthorized` | `404 Not Found` (provider inexistente ou UUID inválido).

### 4.4 Requisito 4 — Cadastrar Credencial (`POST /api/v1/credentials/providers/:provider`) — *Protegido*
- **Path param:** `:provider` = `providers.uuid`.
- **Request:** *(sem ID da credencial; gerado pelo servidor)*
```json
{
  "description": "Hotel Prime - conta principal",
  "service_type": "hotel",
  "parameters": [
    { "credential_parameter_uuid": "a1c2...", "value": "minha-api-key" },
    { "credential_parameter_uuid": "b3d4...", "value": "meu-secret" }
  ]
}
```
- **Regras de validação (todas obrigatórias no server-side -> `422`):**
  1. `description`: `required|string|max:255`.
  2. `service_type`: `required|string`, deve estar em `provider.service_types`.
  3. `parameters`: `required|array`.
  4. Todo `credential_parameter_uuid` deve existir **e pertencer ao `:provider`** da rota (rejeitar UUID de outro fornecedor com `422`).
  5. Sem `credential_parameter_uuid` duplicado no array (`422`).
  6. Todo parâmetro do fornecedor com `required: true` deve estar presente e com `value` não vazio (após trim para texto; `'0'` é válido para `number`).
  7. Cada `value` deve respeitar `input_type`:
     - `text` / `password`: string não vazia (se required) ou null/string (se opcional).
     - `number`: numérico válido (`is_numeric`).
     - `email`: formato válido (`filter_var(..., FILTER_VALIDATE_EMAIL)` / regra `email:rfc`).
     - `url`: URL válida com esquema `http://` ou `https://` (`url` rule).
  8. Executar criação de `credential` + `credential_values` em **`DB::transaction()`**.
- **Response `201 Created` (sem wrapper `data`):**
```json
{
  "credential_uuid": "7e8f...",
  "description": "Hotel Prime - conta principal",
  "service_type": "hotel",
  "active": true,
  "provider": {
    "uuid": "4f6a...",
    "name": "Hotel Prime",
    "slug": "hotel-prime",
    "logo": "https://...",
    "service_type": "hotel",
    "active": true
  },
  "credential_values": [
    {
      "uuid": "d7f8...",
      "name": "API Key",
      "value": "minha-api-key",
      "parameter": {
        "uuid": "a1c2...",
        "title": "API Key",
        "input_type": "text",
        "description": "Chave de acesso fornecida pelo hotel",
        "required": true
      }
    },
    {
      "uuid": "e9a0...",
      "name": "Secret",
      "value": "••••••••",
      "parameter": {
        "uuid": "b3d4...",
        "title": "Secret",
        "input_type": "password",
        "description": "Segredo da integração",
        "required": true
      }
    }
  ]
}
```
> **Nota ADR-06:** `value` mascarado (`"••••••••"`) para `input_type: "password"`.
- **Erros:** `401` | `404` (provider inexistente) | `422` (erros detalhados por campo).

### 4.5 Requisito 5 — Listar Credenciais (`GET /api/v1/credentials`) — *Protegido*
- **Query params opcionais e combináveis:**
  - `name`: busca parcial case-insensitive em `credentials.description`
  - `provider`: busca parcial case-insensitive em `providers.name`
  - `page`: inteiro >= 1 (default `1`)
- **Paginação fixa:** `10` itens por página (`per_page: 10`). Ordenação determinística (`created_at DESC, id DESC`).
- **Eager loading obrigatório:** `with(['provider', 'credentialValues.parameter'])` (zero N+1!).
- **Response `200 OK` (com `data` e `meta`):**
```json
{
  "data": [ /* objetos no formato exato do Requisito 4 */ ],
  "meta": {
    "current_page": 1,
    "last_page": 3,
    "per_page": 10,
    "total": 25
  }
}
```
- **Erros:** `401 Unauthorized` | `422` (se `page` inválido).

### 4.6 Requisito 6 — Consultar Credencial por ID (`GET /api/v1/credentials/:credential`) — *Protegido*
- **Path param:** `:credential` = `credentials.uuid`.
- **Response `200 OK` (sem wrapper `data`):** Mesmo formato exato do Requisito 4.
- **Erros:** `401` | `404`.

### 4.7 Requisito 7 — Editar Credencial (`PUT /api/v1/credentials/:credential`) — *Protegido*
- **Path param:** `:credential` = `credentials.uuid`.
- **Request:** *(ATENÇÃO: chave `credentials`, identificador `uuid` = `credential_values.uuid`!)*
```json
{
  "description": "Hotel Prime - conta reserva",
  "service_type": "hotel",
  "credentials": [
    { "uuid": "d7f8...", "value": "nova-api-key" }
  ]
}
```
- **Regras de validação:**
  1. `description` (`sometimes|required|string|max:255`).
  2. `service_type` (`sometimes|required|string`), deve estar em `credential.provider.service_types`.
  3. `credentials` (`sometimes|array`).
  4. Todo `uuid` em `credentials` deve pertencer à `:credential` da rota (rejeitar UUID de outra credencial ou inexistente com `422`).
  5. Sem `uuid` duplicado no array (`422`).
  6. Cada `value` validado conforme `parameter.input_type` e `parameter.required` (respeitando regra de preservação de senha mascarada do ADR-06).
  7. Executar em `DB::transaction()`.
- **Response `200 OK` (sem wrapper `data`):** Credencial atualizada, no mesmo formato do Requisito 4.
- **Erros:** `401` | `404` | `422`.

### 4.8 Requisito 8 — Inativar Credencial (`PATCH /api/v1/credentials/:credential/inactive`) — *Protegido*
- Atualiza `active = false`. **Idempotente** (já inativa -> continua `204`).
- **Response:** `204 No Content` (body vazio).
- **Erros:** `401` | `404`.

### 4.9 Requisito 9 — Ativar Credencial (`PATCH /api/v1/credentials/:credential/active`) — *Protegido*
- Atualiza `active = true`. **Idempotente** (já ativa -> continua `204`).
- **Response:** `204 No Content` (body vazio).
- **Erros:** `401` | `404`.

### 4.10 Padrão de Resposta de Erro
```json
{
  "message": "Os dados informados são inválidos.",
  "errors": {
    "parameters.0.value": ["O campo Código da agência deve ser um número válido."]
  }
}
```
- `401`: `{ "message": "Unauthenticated." }` ou `{ "message": "Credenciais inválidas." }`.
- `404`: `{ "message": "Recurso não encontrado." }` (incluir handler global em `bootstrap/app.php` / `Handler.php` para rotas `/api/*`, garantindo JSON mesmo com UUID malformado).
- `422`: formato padrão Laravel com chaves legíveis pelo front-end.

---

## 5. Especificação de Front-end (Baseada nos Wireframes)

### 5.1 Mapeamento Visual dos Wireframes

**Tela 1 — Login (`/login`):** *(não há wireframe dedicado; seguir linguagem visual limpa das telas de credenciais)*
- Card centralizado sobre fundo cinza claro (`#F4F6F9`), campos `E-mail` e `Senha` com validação Yup, botão primário azul `Entrar`, feedback inline/toast para `401` ou erro de rede.
- Redireciona para `/credentials` após login e armazena token (`Authorization: Bearer ...`).

**Tela 2 — Listagem “Credenciais” (`/credentials`) — fiel a `wireframe_1.png`:**
- **Header branco:**
  - Esquerda: Título bold `Credenciais`.
  - Direita: Input com ícone de lupa e placeholder `Buscar credencial` (debounce ~300ms -> query param `name`, e filtro opcional por fornecedor `provider` em popover/select compacto ou segundo campo sem poluir o wireframe) + botão primário azul `+ Nova credencial`.
- **Corpo (fundo cinza claro):**
  - Lista vertical de cards horizontais com borda azul fina arredondada (quando ativo; borda/opacidade neutra quando inativo).
  - Grid de colunas dentro do card:
    1. `Nome` (valor de `description`)
    2. `Fornecedor` (valor de `provider.name` em negrito)
    3. `Serviço` (ícone conforme `service_type`: avião `airway`, cama `hotel`, ônibus `road`, carro `car`/`rental`, com `aria-label` / tooltip acessível)
    4. Ações (direita): botão ícone lápis (editar) + **Radix Switch** com ícone de check e label `Ativo` / `Inativo`.
  - Estados obrigatórios: **Loading** (skeleton de cards), **Empty** (mensagem + CTA para criar ou limpar filtros), **Error** (mensagem amigável + botão *Tentar novamente*).
- **Rodapé fixo branco:**
  - Esquerda: botão `Anterior` (desabilitado na pág. 1)
  - Centro: badge/botão da página atual (ex.: `1`, fundo azul claro e texto azul) + páginas adjacentes quando `last_page > 1`
  - Direita: botão `Próximo` (desabilitado na última página)

**Modal — “Nova credencial” / “Editar credencial” — fiel a `wireframe_2.png` (Radix Dialog):**
- Header: título `Nova credencial` (ou `Editar credencial`) + botão fechar `×` (canto superior direito, fundo cinza claro arredondado).
- Corpo:
  1. `Fornecedor` + tag âmbar/laranja `Obrigatório` — **Radix Select** (no modo edição, exibido como somente leitura/desabilitado porque a API `PUT` não troca fornecedor).
  2. `Nome da credencial` + tag `Obrigatório` — input texto (`description`).
  3. `Tipo de serviço` + tag `Obrigatório` — **Radix Select** com placeholder `Selecione o tipo de serviço`, populado dinamicamente a partir de `data.service_types` do fornecedor.
  4. **Área Dinâmica (vinda de `GET /api/v1/credentials/providers/:provider/parameters`):**
     - Ao trocar o fornecedor na criação: limpa valores anteriores, mostra skeleton curto enquanto busca parâmetros, renderiza cada campo na ordem recebida:
       - Label = `parameter.title` + tag `Obrigatório` se `required: true`
       - Helper text = `parameter.description`
       - Input type conforme `parameter.input_type` (`text`, `password` com botão toggle mostrar/ocultar, `number`, `url`, `email`)
       - Erro inline vindo do Yup **ou** mapeado dos `errors` (`422`) devolvidos pela API.
     - No modo edição: preenche `description`, `service_type` e cada item de `credential_values`; para `password`, exibe placeholder/máscara `••••••••` e só envia novo valor se o usuário editar o campo.
- Footer: botão secundário `Cancelar` (cinza claro) + botão primário `Adicionar` (ou `Salvar` na edição).
- Desabilitar submit durante `isLoading`/`isSubmitting` para evitar duplo envio.

### 5.2 Design System & Tokens (Stitches)
- Centralizar tema em `web/src/styles/theme.ts` (`createStitches`):
  - Cores semânticas: `primary` (azul do wireframe), `primarySoft`, `required` (laranja/âmbar do badge `Obrigatório`), `surface`, `background`, `text`, `textMuted`, `border`, `danger`, `success`.
  - Tipografia, espaçamentos (`$1..$12`), raios (`$sm..$full`), sombras e breakpoints responsivos (desktop + tablet + mobile — no mobile os cards empilham em coluna vertical e o modal ocupa quase toda a largura).
- **Radix UI primitives obrigatórios:** `Dialog`, `Select`, `Switch`, `Toast`, `Tooltip` (ou `Label`).

### 5.3 Arquitetura de Estado & React Query v4
- `api.ts`: instância Axios/fetch configurada via `VITE_API_URL`, interceptor que injeta `Authorization: Bearer <token>` e trata `401` (limpa sessão + redireciona para `/login` + toast).
- Query keys padronizadas:
  - `['providers']` (staleTime: `5 * 60 * 1000`)
  - `['provider-parameters', providerUuid]` (`enabled: Boolean(providerUuid)`)
  - `['credentials', { name, provider, page }]` (`keepPreviousData: true` no v4 para paginação fluida)
  - `['credential', credentialUuid]`
- Mutations com invalidação automática de `['credentials']` e Toast de sucesso/erro em **todas** as operações (`create`, `update`, `inactivate`, `activate`, `login`).
- Erros `422` da API são mapeados de volta para `setError` do React Hook Form quando possível, além de exibir Toast descritivo.

### 5.4 Storybook & Testes Front-end
- **Storybook:** Stories mínimas para `Button`, `Input`, `Badge` (`Obrigatório`), `CredentialCard` (ativo/inativo + cada `service_type`), `DynamicField`, `EmptyState`, `Pagination`.
- **Vitest + React Testing Library:**
  - Login válido e inválido (`401`).
  - Listagem renderizando cards, paginação (`Anterior`/`Próximo`) e filtro por busca (`name` e `provider`).
  - Modal dinâmico: ao selecionar `Voa Brasil` renderiza 3 campos (`Usuário`, `Senha`, `Código da agência`); ao trocar para `Hotel Prime` troca automaticamente para (`API Key`, `Secret`, `URL de callback`).
  - Validação Yup impedindo submit sem obrigatórios e validando `email`, `url` e `number`.
  - Edição enviando payload `{ description, service_type, credentials: [{ uuid, value }] }`.
  - Toggle ativar/inativar disparando `PATCH .../inactive` e `PATCH .../active` e exibindo toast.
  - Exibição de erros `422` vindos da API.

---

## 6. Requisitos Funcionais, Não-Funcionais e Critérios de Aceite (Gherkin)

### 6.1 Requisitos Funcionais (RF)
- `RF-01` Login por e-mail/senha retornando token Bearer no contrato do Req 1.
- `RF-02` Listagem de fornecedores com filtro opcional `service_type`.
- `RF-03` Consulta de parâmetros dinâmicos e `service_types` por fornecedor (DB-driven).
- `RF-04` Criação dinâmica de credencial com validação completa por `input_type`, `required`, pertencimento ao fornecedor e `service_type`.
- `RF-05` Listagem paginada (10/página) com filtros combináveis `name` e `provider`.
- `RF-06` Consulta de credencial individual por UUID.
- `RF-07` Edição de credencial usando `credentials: [{ uuid, value }]`.
- `RF-08` Inativação lógica (`204 No Content`).
- `RF-09` Ativação lógica (`204 No Content`).
- `RF-10` Criptografia de campos `password` em repouso e mascaramento em respostas.
- `RF-11` UI de login e proteção de rotas privadas.
- `RF-12` UI de listagem fiel ao `wireframe_1.png` com busca, paginação e toggle ativo/inativo.
- `RF-13` Modal dinâmico fiel ao `wireframe_2.png` para criação e edição.
- `RF-14` Feedback visual (Toast/inline) de sucesso e erro em todas as ações.

### 6.2 Requisitos Não-Funcionais (RNF)
- `RNF-01` API ouvindo na porta `3000` com prefixo `/api/v1`.
- `RNF-02` Zero query N+1 na listagem de credenciais.
- `RNF-03` Especificação OpenAPI/Swagger completa e acessível (ex.: `/api/documentation`).
- `RNF-04` Docker / `docker-compose` subindo API + DB (+ seed) com um único comando.
- `RNF-05` Responsividade e acessibilidade básica (foco em modal, `aria-label` em ícones/switches, navegação por teclado via Radix UI).
- `RNF-06` Segurança: CORS configurado corretamente, senhas de usuário com hash, valores `password` criptografados (ADR-06), nenhum segredo commitado no Git.

### 6.3 Cenários de Aceite (Given / When / Then)
1. **Dinamismo Real (Invariante Central):**
   - **Dado** que um 4º fornecedor `"LocaFast"` (`rental`) com parâmetro obrigatório `"CNPJ"` (`text`) é inserido diretamente no banco de dados (sem editar código PHP ou TS),
   - **Quando** o usuário autenticado consulta `GET /api/v1/providers`, `GET .../parameters` e seleciona `"LocaFast"` no modal `"Nova credencial"`,
   - **Então** o formulário renderiza o campo `"CNPJ"` marcado como obrigatório e o `POST` valida e persiste a credencial normalmente.
2. **Isolamento de Parâmetros entre Fornecedores:**
   - **Dado** uma credencial sendo criada para `Hotel Prime`,
   - **Quando** o cliente envia o `credential_parameter_uuid` de `Voa Brasil`,
   - **Então** a API retorna `422 Unprocessable Entity` e não persiste nenhum registro.
3. **Isolamento de Valores no `PUT`:**
   - **Dado** duas credenciais A e B,
   - **Quando** o cliente faz `PUT /api/v1/credentials/{A}` enviando o `credential_values.uuid` pertencente a B,
   - **Então** a API retorna `422 Unprocessable Entity` e não altera nem A nem B.
4. **Validação de `input_type`:**
   - **Dado** `Voa Brasil` exigindo `Código da agência` (`number`), `Hotel Prime` aceitando `URL de callback` (`url`) e `Rodoviária Já` aceitando `E-mail de contato` (`email`),
   - **Quando** valores inválidos (`"abc"`, `"nao-e-url"`, `"email@"`) são enviados,
   - **Então** o front bloqueia via Yup e a API também retorna `422` se chamada diretamente.
5. **Preservação de Senha Mascarada:**
   - **Dado** uma credencial salva com `Secret = "segredo-real"` criptografado no banco,
   - **Quando** o usuário edita apenas a `description` e mantém o campo `Secret` inalterado,
   - **Então** a resposta exibe o valor mascarado e o valor descriptografado no banco permanece `"segredo-real"`.
6. **Ciclo de Vida Idempotente:**
   - **Dado** uma credencial ativa,
   - **Quando** chama-se `PATCH .../inactive` duas vezes e depois `PATCH .../active` duas vezes,
   - **Então** todas as respostas são `204 No Content` e o campo `active` reflete `false` e depois `true`.
7. **Listagem Paginada e Filtrada:**
   - **Dado** 25 credenciais cadastradas (15 contendo `"principal"` no `Hotel Prime`),
   - **Quando** chama-se `GET /api/v1/credentials?name=principal&provider=hotel&page=2`,
   - **Então** `meta` retorna `{ current_page: 2, last_page: 2, per_page: 10, total: 15 }` e `data` possui exatamente 5 itens.

---

## 7. Plano de Tarefas (Rastreável por Fase)

| Fase | Tarefa | Rastreabilidade | Saída Esperada |
| --- | --- | --- | --- |
| **F0** | Bootstrap monorepo (`api/`, `web/`, `contracts/`, `.harness/`, `AGENTS.md`, `docker-compose.yml`) | ADR-01, RNF-01, RNF-04 | Estrutura pronta + porta `3000` configurada |
| **F1** | Migrations, Models, UUID binding, `provider_service_types`, `DatabaseSeeder` idempotente | Req Dados Iniciais, ADR-02, ADR-03 | `migrate:fresh --seed` limpo e idempotente |
| **F2** | Auth Sanctum + Endpoints Req 1..9 + Validators dinâmicos + Resources (wrapping exato) + Criptografia/Máscara | RF-01..RF-10, ADR-04..ADR-07 | API funcional 100% aderente ao contrato |
| **F3** | Testes Feature/Unit Laravel (Pest/PHPUnit) + OpenAPI/Swagger (`l5-swagger` ou `contracts/openapi.yaml`) | RNF-03, Cenários 1..7 | Suite verde + Swagger servindo em `/api/documentation` |
| **F4** | Setup `web/` (React 18, TS, Vite, Stitches theme, Radix UI, Query v4, RHF, Yup) + Auth + Listagem | RF-11, RF-12, `wireframe_1.png` | Login + listagem/busca/paginação/switch funcionando |
| **F5** | Modal Dinâmico (criação + edição), mapeamento `422` API -> RHF, Toasts, responsividade | RF-13, RF-14, `wireframe_2.png` | CRUIA completo E2E integrado à API |
| **F6** | Testes Vitest/RTL + Storybook + build produção + README + checklist deploy | Avaliação #7, #8, #9 | Testes verdes, Storybook compilando, pronta entrega |

---

## 8. Matriz de Rastreabilidade (Notion -> SDD -> Validação)

| Critério de Avaliação Biztrip | Requisitos Notion | Onde é Garantido | Prova / Evidência |
| --- | --- | --- | --- |
| 1. Funcionalidade | Req 0–9 + UI 1–7 | RF-01..RF-14 | Smoke test E2E + testes de integração |
| 2. API e banco de dados | Modelagem + status HTTP + REST | §3 + §4 + ADR-02..ADR-05 | Contract gate OpenAPI + Feature tests |
| 3. Dinamismo | Sem hardcode back/front | Invariante §1.2 + RF-03/04/13 | Teste automatizado com 4º fornecedor inserido no DB |
| 4. Validação e Erros | Obrigatórios, `input_type`, `422`, `404`, `401` | §4.4, §4.7, §4.10, §5.3 | Testes negativos PHPUnit + Vitest |
| 5. Usabilidade | Wireframes + responsivo | §5.1, §5.2 | Inspeção visual vs `wireframe_1/2.png` + Radix a11y |
| 6. Código | Limpo, organizado, boas práticas | ADR-01..ADR-11 + Harness | PHPStan/Pint + ESLint/TSC strict |
| 7. Documentação | OpenAPI + README + Storybook | RNF-03, §5.4 | `/api/documentation` + `storybook build` + README |
| 8. Feedback de Usuário | Toast/inline em todas as telas | RF-14, §5.3 | Testes RTL verificando mensagens de sucesso/erro |
| 9. Testes automatizados | Unitários e/ou integração | §5.4, §6.3 | PHPUnit/Pest + Vitest verde no CI/gate |
