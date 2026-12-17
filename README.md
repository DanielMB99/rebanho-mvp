# Agrologix (rebanho-mvp)

MVP de gestão de agronegócio. Hoje cobre o rebanho: animais, pastos, espécies, dashboards, usuários e dados da fazenda.

## Como rodar

Requer Docker com Compose v2.

```bash
cp .env.example .env
docker compose up -d --build --wait
docker compose run --rm seed   # opcional: dados de demonstração
```

Abra http://localhost:3000/inicial.

| Comando | O que faz |
|---|---|
| `docker compose logs -f api web` | Acompanha os logs |
| `docker compose up -d --build` | Reconstrói após mudar o código |
| `docker compose down` | Para tudo e mantém os dados |
| `docker compose down -v` | Para tudo e **apaga o banco** |

## Serviços

| Serviço | Função | Endereço no host |
|---|---|---|
| `web` | Next.js 16, React 19, Tailwind 4 | `127.0.0.1:3000` |
| `api` | Express 5, Prisma 7, executada com tsx | `127.0.0.1:3333` |
| `db` | PostgreSQL 17, dados no volume `db-data` | `127.0.0.1:5432` |
| `migrate` | Aplica `schema.prisma` com `prisma db push` e termina | não publica porta |
| `seed` | Dados de demonstração, só sob demanda | não publica porta |

O navegador chama `/api/*` no próprio `web`, que repassa para a `api`. A URL base fica em `apps/web/src/utils/api.ts` e o repasse em `apps/web/next.config.ts`. `API_INTERNAL_URL` é gravada no build do `web`; se mudar, reconstrua a imagem.

## Versões

As imagens têm tag exata nos Dockerfiles e no `compose.yaml`. Os pacotes npm são instalados com `npm ci`, que segue o `package-lock.json` de cada app.

## Estrutura

```
apps/api/src/routes/    rotas REST
apps/api/src/cron/      limpeza da lixeira (ainda não é iniciada)
apps/api/prisma/        schema, seed e scripts avulsos de ajuste de dados
apps/web/src/app/       páginas
apps/web/src/components/
```

## Estado dos módulos

| Módulo | Estado |
|---|---|
| Animais, pastos, movimentação, dashboards | Implementado |
| Espécies, raças, categorias, formulário por espécie | Implementado |
| Fazenda, usuários, unidades de medida | Implementado |
| Lixeira | Tela pronta; as rotas que ela chama não existem na API |
| Login e permissões | Não existe; a API é aberta |
| Sanidade, genealogia, financeiro por espécie | Tela "em breve" |
| Plantação, maquinário, financeiro, funcionários | Tabela no banco e tela "em breve", sem API |
