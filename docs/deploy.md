# Deploy

| Parte | Serviço | Configuração |
| --- | --- | --- |
| Banco | Neon (PostgreSQL) | Painel do Neon |
| API | Render, com Docker | `render.yaml` e `api/Dockerfile.prod` |
| Front-end | Vercel | `web/vercel.json` |

Siga nesta ordem: a API precisa do banco, e o front-end precisa do endereço da API.

## 1. Banco no Neon

1. Crie um projeto em https://console.neon.tech, na região **AWS US East 1 (N. Virginia)**, a mesma da API.
2. Em **Connect**, desative **Connection pooling** e copie a connection string. Ela se parece com
   `postgresql://usuario:senha@ep-xxx.us-east-1.aws.neon.tech/neondb?sslmode=require`.

Essa string contém a senha do banco: cole-a apenas no painel do Render.

## 2. API no Render

1. Gere uma chave só para produção, com a API local no ar:

   ```bash
   docker compose exec api php artisan key:generate --show
   ```

2. Em https://dashboard.render.com, escolha **New > Blueprint** e conecte este repositório.
3. Preencha os valores pedidos:

   | Variável | Valor |
   | --- | --- |
   | `APP_KEY` | A chave gerada, incluindo o prefixo `base64:` |
   | `DB_URL` | A connection string do Neon |
   | `APP_URL` | O endereço do serviço, como `https://biztrip-api.onrender.com` |

4. Se o Render der outro endereço ao serviço, corrija `APP_URL` em **Environment**.
5. Confira se `https://SEU-SERVICO.onrender.com/api/documentation` abre.

As migrations e o seed rodam sempre que o container inicia. Guarde a `APP_KEY`: sem ela, as senhas salvas não
podem mais ser lidas.

## 3. Front-end na Vercel

1. Em https://vercel.com/new, importe este repositório.
2. Em **Root Directory**, selecione `web`.
3. Em **Environment Variables**, adicione `VITE_API_URL` com `https://SEU-SERVICO.onrender.com/api/v1`.
4. Publique, abra o site e entre com o usuário de teste.

`VITE_API_URL` é gravada no build: ao mudá-la, publique de novo. Sem ela, o build falha de propósito.

## O que esperar dos planos gratuitos

- **A API dorme** após 15 minutos sem acesso, e o primeiro login depois disso leva cerca de um minuto. Antes de uma
  avaliação, abra o Swagger para acordá-la.
- **O banco** hiberna após 5 minutos e acorda sozinho na consulta seguinte.
- **O acesso é público:** o usuário de teste está no README. Cadastre apenas dados fictícios.
