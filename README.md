# Agrologix (rebanho-mvp)

MVP de gestão de agronegócio. Hoje cobre o rebanho (animais, pastos, espécies, dashboards), os custos por produto, o estoque de insumos, os pagamentos de funcionários, os usuários e os dados da fazenda.

## Como rodar

Requer Docker com Compose v2.

```bash
cp .env.example .env
docker compose up -d --build --wait
docker compose run --rm seed   # opcional: dados de demonstração
```

Abra http://localhost:3000. No primeiro acesso, a tela pede os dados do administrador; crie-o antes de expor a porta para outras pessoas.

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
| `migrate` | Aplica as migrations pendentes e termina | não publica porta |
| `seed` | Dados de demonstração, só sob demanda | não publica porta |

O navegador chama `/api/*` no próprio `web`, que repassa para a `api`. A URL base fica em `apps/web/src/utils/api.ts` e o repasse em `apps/web/next.config.ts`. `API_INTERNAL_URL` é gravada no build do `web`; se mudar, reconstrua a imagem.

## Versões

As imagens têm tag exata nos Dockerfiles e no `compose.yaml`. Os pacotes npm são instalados com `npm ci`, que segue o `package-lock.json` de cada app.

## Mudanças no banco

Toda alteração no `schema.prisma` precisa de uma migration versionada. Com o banco do Compose no ar:

```bash
cd apps/api
cp -n .env.example .env && npm ci
npx prisma migrate dev --name descricao_curta
```

Não use `prisma db push`: ele altera o banco sem registrar a mudança. Um banco criado com ele antes das migrations precisa ser marcado uma vez:

```bash
docker compose run --rm --no-deps migrate node_modules/.bin/prisma migrate resolve --applied 20261217000000_inicial
```

## Acesso

- **Sessão:** dura 7 dias, em cookie `httpOnly`. O banco guarda só o hash do token.
- **Permissões:** só `ADMIN` gerencia usuários. Só `ADMIN` e `GERENTE` veem funcionários e pagamentos. Para o `OPERADOR`, a folha do mês aparece nas despesas em uma linha, sem nomes; com um único pagamento no mês, o total ainda revela o valor dele.
- **Rotas novas na API:** ficam depois de `exigirSessao` em `apps/api/src/server.ts`, para já nascerem fechadas.
- **Páginas do servidor no Next:** usam `buscarNoServidor` (`apps/web/src/utils/apiServidor.ts`), que repassa a sessão.
- **Senha esquecida:** gera uma nova e mostra no terminal:

```bash
docker compose run --rm api node_modules/.bin/tsx src/auth/redefinirSenha.ts email@exemplo.com
```

## Regras do rebanho

- **Peso:** vem da pesagem mais recente. Há no máximo uma pesagem por animal e dia; repetir a data corrige a anterior.
- **Registro:** `INDIVIDUAL` é um animal identificado. `GRUPO` reúne várias cabeças (galpão, tanque), com `quantidade` e peso médio por cabeça, sem apelido nem sexo. `COLMEIA` é uma colônia de abelhas e vale para a espécie inteira.
- **Padrão por espécie:** aves e peixes começam como `GRUPO`, abelhas são `COLMEIA` e as demais, `INDIVIDUAL`. Muda em Configurações > Animais > Formulário. Aves ou peixes monitorados um a um podem ser cadastrados como `INDIVIDUAL`.
- **Contagens:** dashboards e pastos contam cabeças, não registros.
- **Área por espécie:** um pasto com várias espécies divide a área igualmente entre elas. No painel geral vale a área real.
- **Unidades:** o banco guarda quilos e hectares. A unidade geral fica em Configurações > Unidades e cada espécie pode ter a sua em Configurações > Animais > Unidades.
- **Taxa de lotação:** peso vivo ÷ 450 kg (uma UA) ÷ hectares dos pastos ativos, sem vendidos, mortos e transferidos. Animal sem peso não entra.
- **Lote e ciclo:** cada animal está em no máximo um de cada por vez. Encerrados não recebem animais.
- **Categoria:** não separa macho e fêmea; o sexo tem campo próprio.

## Regras das colmeias

- **Cadastro:** um registro por colmeia, com código e espécie de abelha. Não tem apelido nem sexo. Conta como uma cabeça.
- **Rainha:** há no máximo uma atual. Trocar encerra a anterior, com o motivo, e mantém o histórico. Só o lançamento mais recente pode ser excluído, para corrigir erro.
- **Revisão:** registra em separado a saúde da rainha e a da colônia. Há no máximo uma por dia; repetir a data corrige a anterior.
- **Alertas:** aparecem na aba Sanidade e na página da colmeia. As regras ficam em `apps/api/src/colmeias/saude.ts`. Uma revisão anterior à rainha atual não conta para ela.
- **Situação:** a revisão não a altera. Para isolar uma colmeia doente, edite a situação.

## Regras de custo

- **Cadeia:** um produto do negócio (boi gordo, leite, soja) e os itens que podem entrar no custo dele. Com espécie, o custo chega a cada animal; sem espécie é lavoura e o custo fica na cadeia.
- **Despesa:** vira parcelas por animal, por lavoura ou como gasto geral. A soma das parcelas é sempre o valor da despesa.
- **Gasto geral:** não pertence a nenhuma cadeia e entra uma única vez, no fechamento da fazenda.
- **Rateio:** `IGUAL` (por cabeça), `POR_PESO` (peso × quantidade), `POR_CONSUMO` (quantidade informada) ou `MANUAL` (valor informado). Os centavos que sobram vão para as maiores frações.
- **Quem recebe:** animais ativos ou bloqueados no momento do lançamento. Vendidos, mortos e transferidos não entram. Mudanças de lote posteriores não alteram o que já foi lançado.
- **Pasto vazio:** o custo vai para todos os animais da espécie da cadeia; se não houver nenhum, vira gasto geral.
- **Produção própria** (ex.: silagem): não é lançada como despesa, porque o custo já está na cadeia que a produz.

## Regras de insumos e pagamentos

- **Compra:** aumenta a quantidade e o valor em estoque. Ainda não é custo.
- **Aplicação:** sai do estoque e gera uma despesa, com as mesmas cadeias e rateios. O custo é a média ponderada (valor ÷ quantidade em estoque) no momento do registro, não na data informada.
- **Divisão:** uma aplicação divide a quantidade entre as cadeias; o valor de cada uma sai do custo médio. Não há rateio `MANUAL`: use `POR_CONSUMO`.
- **Estoque negativo:** não existe. Movimentos do mesmo insumo são registrados um de cada vez.
- **Desfazer:** a aplicação devolve quantidade e valor ao estoque. A compra só pode ser desfeita se não houver aplicação depois dela. A despesa gerada só sai pela origem, nunca pela tela de despesas.
- **Pagamento:** salário, encargos, benefícios e outros. Há no máximo um por funcionário e mês. Entra no último dia da competência (ou hoje, no mês corrente) e, sem cadeia informada, é gasto geral.
- **Sem estoque:** energia, água e serviços são lançados como despesa.

Os cálculos ficam em `apps/api/src/custos/` (`rateio.ts` e `estoque.ts`), com testes:

```bash
docker compose run --rm --no-deps api npm test
```

## Commits

Seguem [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0-beta.4/), em português.

## Estrutura

```
apps/api/src/routes/    rotas REST
apps/api/src/auth/      sessão, permissões e redefinição de senha
apps/api/src/colmeias/  regras de saúde da rainha e da colmeia
apps/api/src/custos/    rateio, estoque e lançamento de despesas
apps/api/prisma/        schema, migrations, seed e scripts avulsos de ajuste de dados
apps/web/src/app/       páginas
apps/web/src/components/
```

## Estado dos módulos

| Módulo | Estado |
|---|---|
| Animais, pastos, movimentação, dashboards | Implementado |
| Pesagens, lotes, ciclos, registro em grupo, compra do animal | Implementado |
| Espécies, raças, categorias, formulário por espécie | Implementado |
| Fazenda, usuários, unidades de medida | Implementado |
| Lixeira de animais, pastos, insumos e funcionários | Implementado; nada é apagado automaticamente, para preservar o histórico de custos |
| Login | Implementado |
| Permissões por papel | Usuários (`ADMIN`); funcionários e pagamentos (`ADMIN` e `GERENTE`) |
| Colmeias, rainhas e revisões | Implementado |
| Sanidade das demais espécies, genealogia, financeiro por espécie | Tela "em breve" |
| Cadeias de insumos, despesas e rateio | Implementado |
| Insumos, estoque e aplicação | Implementado; alerta de validade pendente |
| Funcionários e pagamentos | Implementado |
| Plantação, maquinário, receitas | Tabela no banco e tela "em breve", sem API |
