# Biztrip — Credenciais de fornecedores

Aplicação full stack para gerenciar as credenciais que uma agência de viagens usa com seus fornecedores:
criar, listar, editar, inativar e ativar (CRUIA). Os campos de cada fornecedor vêm do banco de dados, e um
fornecedor novo não exige mudança de código na API nem no front-end.

**No ar:** [aplicação](https://teste-full-stack-biztrip.vercel.app) e
[Swagger](https://biztrip-api.onrender.com/api/documentation). Entre com `teste@biztrip.com.br` / `password`.
A API dorme após 15 minutos sem uso, então o primeiro acesso pode levar cerca de um minuto.

| Pasta | Conteúdo |
| --- | --- |
| `api/` | API REST em Laravel 13, Sanctum e PostgreSQL 16 |
| `web/` | Interface em React 18, TypeScript, Vite, Stitches, Radix UI e React Query v4 |
| `contracts/openapi.yaml` | Contrato da API, servido no Swagger |
| `docs/adr/` | Decisões de arquitetura |
| `.harness/` | Scripts de verificação |

## Como rodar

Você precisa de Docker com Compose e de Node.js 24.

### 1. API e banco

```bash
docker compose up -d --build --wait
```

Na primeira vez, o container instala as dependências, cria o `api/.env`, gera a chave, roda as migrations e
executa o seed. Se o seu usuário não tem UID 1000, use:

```bash
APP_UID=$(id -u) APP_GID=$(id -g) docker compose up -d --build --wait
```

### 2. Front-end

```bash
cd web
npm ci
npm run dev
```

### 3. Acesso

| Serviço | Endereço |
| --- | --- |
| Aplicação | http://localhost:5173 |
| API | http://localhost:3000/api/v1 |
| Swagger | http://localhost:3000/api/documentation |
| Storybook | http://localhost:6006, com `npm run storybook` em `web/` |

Usuário de teste: `teste@biztrip.com.br` / `password`.

## Dados

O seed cria o usuário de teste e os fornecedores Voa Brasil, Hotel Prime e Rodoviária Já. Ele roda sempre que a
API sobe, sem duplicar registros, e devolve esses dados aos valores originais.

Para recriar o banco do zero, apagando as credenciais cadastradas:

```bash
docker compose exec api php artisan migrate:fresh --seed
```

Para criar 15 credenciais fictícias e ver a paginação (opcional):

```bash
docker compose exec api php artisan db:seed --class=DemoCredentialsSeeder
```

### Cadastrar um fornecedor novo

Basta inserir no banco. Por exemplo, com `docker compose exec api php artisan tinker`:

```php
$provider = App\Models\Provider::create([
    'name' => 'LocaFast', 'slug' => 'locafast', 'logo' => 'https://example.com/logo.png', 'service_type' => 'rental',
]);
$provider->parameters()->create([
    'title' => 'CNPJ', 'description' => 'CNPJ da locadora', 'input_type' => 'cnpj', 'required' => true, 'sort_order' => 1,
]);
```

Os tipos de campo aceitos são `text`, `password`, `number`, `email`, `url` e `cnpj`. Os cinco primeiros são do desafio, e `cnpj` é um
extra ([ADR-12](docs/adr/0012-tipo-de-campo-cnpj.md)).

## Variáveis de ambiente

| Arquivo | Variável | Padrão | Uso |
| --- | --- | --- | --- |
| `api/.env` | `DB_*` | banco do Compose | Conexão com o PostgreSQL |
| `api/.env` | `MASK_SECRET_VALUES` | `true` | `false` devolve as senhas em texto puro. Use só localmente |
| `api/.env` | `SANCTUM_EXPIRATION` | `480` | Validade do login, em minutos |
| `api/.env` | `TRUSTED_PROXIES` | vazio | `*` quando a API está atrás de um proxy, como no Render |
| `web/.env` | `VITE_API_URL` | `http://localhost:3000/api/v1` | Endereço da API, lido no build |

A `APP_KEY` criptografa os segredos salvos. Se ela for trocada, eles não poderão mais ser lidos.

## Testes e qualidade

API:

```bash
docker compose exec api php artisan test
docker compose exec api ./vendor/bin/pint --test
docker compose exec api ./vendor/bin/phpstan analyse
```

Front-end, dentro de `web/`:

```bash
npm test -- --run
npm run lint
npm run typecheck
npm run build
npm run build-storybook
```

Tudo, incluindo contrato e dinamismo contra a API no ar (requer `jq`):

```bash
./.harness/verify-all.sh
```

Os testes da API usam SQLite em memória e não tocam no banco de desenvolvimento. Para isso continuar valendo, defina
as variáveis `DB_*` só no `api/.env`, nunca no `docker-compose.yml`. Já o `gate-contract.sh` cria uma credencial
chamada "Gate Contract Updated" nesse banco a cada execução.

## Deploy

O front-end vai para a Vercel, a API para o Render e o banco para o Neon. O passo a passo está em
[`docs/deploy.md`](docs/deploy.md).

## Decisões principais

- **Respostas fiéis ao desafio:** login, criação, consulta e edição não usam o wrapper `data`; as listagens usam
  ([ADR-04](docs/adr/0004-wrapping-json-assimetrico-fidelidade-estrita.md)).
- **Senhas:** valores `password` ficam criptografados no banco e voltam como `••••••••`. Reenviar a máscara ou omitir
  o campo mantém o valor atual ([ADR-06](docs/adr/0006-criptografia-e-mascaramento-de-password-bonus.md)).
- **Opcionais vazios:** são criados com `null`, para que possam ser preenchidos na edição. Por isso a resposta do
  cadastro lista também esses campos ([ADR-07](docs/adr/0007-parametros-opcionais-no-put.md)).
- **Validação em um só lugar:** as regras por tipo ficam em `ParameterValueValidator` na API e em `credentialForm.ts`
  no front-end ([ADR-11](docs/adr/0011-estrategia-de-validacao-de-input-type.md)).
- **Login limitado:** 10 tentativas por minuto para o mesmo e-mail e IP; depois disso, a API responde `429`.
- **Fornecedor inativo:** não recebe credenciais novas (`422`), mas as que já existem continuam editáveis
  ([ADR-13](docs/adr/0013-fornecedor-inativo.md)).

### Limitações conhecidas

- Um parâmetro acrescentado a um fornecedor não aparece nas credenciais que já existiam.
- Pela interface, uma senha opcional pode ser trocada, mas não apagada.
