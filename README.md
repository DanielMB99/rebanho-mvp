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


//========================================================================
//========================= DANIEL BARROS ================================
//=========================== 18/12/2026 =================================


## Complemento — Sanidade (vacinas, medicamentos, vermífugos)

- **Cadastro/estoque:** a aplicação sanitária usa o insumo do módulo `REBANHO` (categorias `VACINA`, `MEDICAMENTO`, `VERMÍFUGO`). Consome o estoque pelo custo médio e gera `Despesa` + `ParcelaCusto`, com as mesmas cadeias e rateios dos insumos.
- **Destino:** animal, grupo, lote, ciclo, pasto ou todos os animais da espécie. No modal, o destino é escolhido por nome (brinco/nome, nome do lote/pasto), não por ID.
- **Carência e próxima dose:** `carenciaDias` e `proximaDose` podem vir do insumo (`dadosExtras.periodoDeCarenciaDias` / `periodicidadeDias`) ou ser informados na aplicação. A tela mostra "Em carência" / "Liberado" e destaca próxima dose atrasada.
- **Desfazer:** devolve quantidade/valor ao estoque e cancela a despesa (`DELETE /api/sanidade/:id`), com confirmação.
- **Colmeias:** continuam no módulo próprio (`/api/colmeias`), com rainhas e revisões; a Sanidade Geral não substitui o painel de colmeias.
- **Regras puras:** `apps/api/src/sanidade/regras.ts` (carencia, proxima dose, alertas).
- **Rotas:** `GET/POST/DELETE /api/sanidade`, `GET /api/sanidade/alertas`, `GET /api/sanidade/opcoes`.
- **Tela:** `apps/web/src/components/rebanho/sanidade/ControleSanitario.tsx` (orquestrador), `CardsResumoSanidade`, `TabelaSanidade`, `ModalNovaAplicacao`, `helpers.ts`, `tipos.ts`.

## Complemento — Lotes, Ciclos e Movimentação entre pastos

- **Ciclo no lote:** o ciclo passou a ser do **lote** (`Lote.cicloId`); um ciclo agrupa vários lotes. O campo `Animal.cicloId` foi mantido por compatibilidade, mas o ciclo efetivo vem do lote.
- **Membros do ciclo:** a tela de Ciclos lista **lotes** como membros (não animais). Na tabela, a coluna de membros alterna a visão: **Lotes → Pastos → Animais** (clique no cabeçalho da coluna).
- **Lote:** formulário tem campo **Ciclo** (opcional). O lote continua com membros = animais.
- **Mover lote entre pastos:** `POST /api/lotes/:id/mover-pasto` move todos os animais do lote para um pasto (ou "sem pasto"), validando a regra sanitária de cada animal contra o pasto destino. Se algum impedir, bloqueia tudo e lista os impedimentos. Registra `MovimentacaoLote` (origem, destino, data).
- **Histórico:** `GET /api/lotes/:id/movimentacoes` lista as movimentações do lote.
- **Exclusão:** lote só é excluído se não tiver animais; ciclo só se não tiver lotes (ou encerre antes).
- **Tela:** `GerenciarAgrupamentos` atende Lotes e Ciclos; `CardLotes` (ícone `Warehouse`) e `CardPastos` (ícone `Fence`).

## Complemento — Pastos com animais e ações

- **Animais do pasto:** `GET /api/pastos/:id/animais` lista os animais, cabeças e peso.
- **Adicionar animais:** `POST /api/pastos/:id/animais` (recebe `{ animaisIds }`) com validação sanitária (pasto BLOQUEADO não recebe; EM PRODUCAO só SAUDÁVEL; QUARENTENA só EM QUARENTENA; TRATAMENTO só EM TRATAMENTO; ISOLAMENTO recebe QUARENTENA ou TRATAMENTO; sempre compatibilidade de espécie).
- **Retirar animais:** `DELETE /api/pastos/:id/animais` (recebe `{ animaisIds }`) seta `pastoId = null`.
- **Tela do pasto (`CardPastosAcoes`):** mostra cabeças, peso total, taxa de lotação (UA/ha), lista de animais, botão "Adicionar animais" (modal com busca) e "Mover lote inteiro" para outro pasto.
- **Ícone:** `Fence` (lucide) padronizado em cards e tabela de pastos; `Warehouse` para lotes.

## Complemento — Padrão de tabelas e listas

- **Tabela padrão (`TabelaScroll`):** toda tabela do sistema usa altura fixa, rolagem interna das linhas, cabeçalho sticky no topo e rodapé sticky (ações em massa) na base. Aplicado em: animais, pastos, lotes/ciclos, sanidade, insumos, funcionários, usuários e lixeiras.
- **Cabeçalho padrão das listas:** título à esquerda; busca abaixo do título, com o filtro de status ao lado (à direita da busca); pílula `Tabela | Cards` à direita, acima do botão `+ Novo...`.
- **Abas internas da espécie:** navegação por setas (carrossel, estilo das abas de espécies), com fundo branco e destaque na aba ativa — sem barra de rolagem horizontal.
- **Ações em massa:** botões principais visíveis (Lote, Pasto, Criar lote, Retirar do pasto) + menu "Mais ações" (Alterar situação, Alterar categoria, Excluir selecionados). A escolha de lote/pasto abre modal com busca e contagem (`ModalSelecaoDestino`); a escolha de vários itens usa `ModalSelecaoAnimais` (busca, checkboxes, marcar visíveis, limpar).
- **Cards:** animais, pastos e lotes no padrão moderno (cantos arredondados, faixa colorida por situação, selos em pílula, destaques de peso/idade/valor estimado, pasto/lote). Cards de animais ganharam ações (Detalhes, Editar, Lote, Pasto, Sair do lote/pasto, Sanidade).
- **Valor estimado do animal:** peso × valor por kg (categoria ou espécie) + valor agregado; exibido na tabela, no card e na página de detalhes.

## Complemento — Lixeira

- **Central da lixeira:** cards arredondados por módulo (Rebanho, Plantação, Maquinário, Financeiro, Insumos, Funcionários).
- **Rebanho:** abas Animais/Pastos com `TabelaScroll`; pasto com ícone `Fence`; restauração por item.
- **Insumos e Funcionários:** lista genérica (`ListaLixeira`) com `TabelaScroll` e busca.
- **Correções:** tratamento de `deletadoEm` nulo (mostra `-`); uso de `pedir()` nas rotas de restauração.

## Complemento — Banco e seed

- **Modelos novos/ajustados:** `SanidadeAplicacao`; `MovimentacaoLote`; `Lote.cicloId`; relação `Ciclo.lotes`.
- **Migrations:** atenção ao histórico — quando uma migration for aplicada dentro de container `--rm`, o arquivo precisa existir em `apps/api/prisma/migrations/` no host para o Prisma reconhecer. Para bancos de desenvolvimento, `prisma db push` sincroniza o schema sem depender do histórico.
- **Seed:** mantém a fazenda multicultura de médio porte; o animal 0717 (LULU) é fixo para testes e a categoria `BRU` é exclusiva dele (sem separar macho/fêmea nas categorias).
- **Sessão/permissões:** inalteradas (ADMIN/GERENTE/OPERADOR; funcionários e pagamentos restritos).

## Complemento — Regras de desenvolvimento (reafirmadas)

- 1 passo por vez; arquivo completo (não trechos); comentários em blocos e do visual (o que cada classe Tailwind altera); comunicação em português.
- Economia de contexto: pedir um arquivo e aguardar o envio antes de continuar.
- Não alterar rotas/nomes sem pedido; subdividir arquivos grandes por responsabilidade única.
- **Regra do retrabalho:** ao editar um arquivo que já tem modificações discutidas e aprovadas, aplicá-las junto (não deixar para depois).
- Padrão de tabela do projeto (colunas reordenáveis, ordenação em 3 cliques, localStorage, seleção em massa, busca, duplo clique para detalhes, sem GripVertical, visão em Cards quando fizer sentido) + `TabelaScroll`.
- Padrão visual moderno: cantos arredondados (`rounded-2xl` em cards/modais, `rounded-lg` em botões/campos), cinza médio nos rótulos (`text-gray-600`), faixas coloridas com topo arredondado.
- **Build:** rodar apenas quando o conjunto de mudanças estiver fechado; builds de front são demorados no ambiente atual.

## Complemento — Comandos úteis

```bash
# Aplicar schema direto no banco (sem depender do histórico de migrations)
docker compose run --rm --user root api node_modules/.bin/prisma db push

# Regerar o Client (quando o schema muda e o build da API não roda)
docker compose run --rm --user root api node_modules/.bin/prisma generate

# Rebuild só do backend / só do frontend
docker compose up -d --build api
docker compose up -d --build web

# Rebuild de tudo
docker compose up -d --build

# Logs
docker compose logs --tail=120 api
docker compose logs --tail=120 web



//========================================================================
//========================= DANIEL BARROS ================================
//=========================== 20/12/2026 =================================

## Complemento — Genealogia e animais externos

- **Ligação por brinco:** o pai e a mãe são referenciados por `paiBrinco` / `maeBrinco` (strings), sem FK. A genealogia resolve a árvore subindo até 6 gerações via BFS.
- **Animal externo (`externo = true`):** existe apenas para a árvore genealógica (pai/mãe/avós de outro criatório). Não entra em listagem do rebanho, dashboards, pastos, lotes, ciclos, movimentações, sanidade, custos ou valor do rebanho.
- **Rotas:** `GET /api/genealogia/:brinco` (árvore + níveis), `GET /api/genealogia/busca`, `GET /api/genealogia/externos`, `POST /api/genealogia/externo`. As rotas `/busca`, `/externos` e `/externo` ficam **antes** de `/:brinco` no router.
- **Tela (`GenealogiaTela`):** busca por brinco/nome; visão **Lista | Árvore** (pílula no cabeçalho); lista por geração (até 6) em `TabelaScroll`; árvore com cartões por geração; filhos; avisos de pai/mãe não encontrados; valor agregado. Aceita `?brinco=` na URL (Suspense + `useSearchParams`).
- **Leitura defensiva:** a tela trata `avos`, `filhos` e `avisos` como opcionais (não quebra se o backend omitir).
- **Cadastro de externo:** `ModalNovoAnimalExterno` usa `FormularioAnimal` com `externoFixo` (esconde pasto/lote/ciclo, mostra aviso âmbar, título "Cadastro de ancestral externo").
- **Resumo no detalhe:** `GenealogiaResumo` mostra pai/mãe e o link "Ver árvore".
- **Filtro no rebanho:** todas as consultas do rebanho (animais, pastos, lotes, ciclos, movimentações, sanidade, dashboards, custos) filtram `externo: false`.

## Complemento — Sanidade: destino inicial e aplicação em massa

- **`ModalNovaAplicacao`** aceita `destinoInicial?: { tipo: 'ANIMAL' | 'GRUPO' | 'LOTE' | 'CICLO' | 'PASTO' | 'TODOS'; id?: string }`. Quando vem, o modal abre já com o destino pré-selecionado.
- **Chamadores:** `CardPastosAcoes` passa `destinoInicial={{ tipo: 'PASTO', id: pasto.id }}`; `GerenciarAgrupamentos` (lote) passa `destinoInicial={{ tipo: 'LOTE', id: lote.id }}`; `ControleSanitario` não passa (usuário escolhe).
- **Aplicação em massa:** `animalIdsIniciais` dispara uma aplicação por animal selecionado.
- **`dadosExtras` do insumo:** insumos de `VACINA`, `VERMÍFUGO` e `MEDICAMENTO` têm `dadosExtras` com `periodoDeCarenciaDias`, `periodicidadeDias`, `dosePadrao`, `viaPadrao` — o modal e o seed leem daí.

## Complemento — Movimentação como histórico

- **Tela de Movimentação:** virou apenas histórico (leitura), com busca, filtros (tipo, animal, pasto, lote, período) e visão Tabela | Cards. A movimentação em si é feita pela lista de animais, pelo pasto e pelo lote.
- **Modelos:** `MovimentacaoAnimal` (`animalId`, `tipo` PASTO|LOTE, `origemId`, `destinoId`, `origemLabel`, `destinoLabel`, `data`, `observacao`, `criadoPor`) e `MovimentacaoLote` (`loteId`, `pastoOrigemId`, `pastoDestinoId`, `data`, `observacao`, `criadoPor`).
- **Rótulos congelados:** `origemLabel`/`destinoLabel` guardam o nome do pasto/lote no momento, para sobreviver à exclusão.
- **Helper:** `registrarMovimentacaoAnimal(db, {...})` é chamado quando `pastoId`/`loteId` mudam.
- **Rotas de leitura:** `/api/animais/:id/movimentacoes`, `/api/pastos/:id/movimentacoes`, `/api/lotes/:id/movimentacoes`, `/api/movimentacoes` (geral, com filtros; ignora externos).

## Complemento — Seed (reescrito)

O seed foi reescrito para uma fazenda de porte médio/grande, **determinístico** (semente fixa `1234567` em `utils.ts`), sem usuários. Ordem de execução no `seed.ts`:

1. Espécies (ícone, ordem, unidades, `valorPorKg`, `formularioConfig`)
2. Raças e categorias (categorias com `valorPorKg`)
3. Pastos (mono/multi, finalidades, situações)
4. Animais individuais (BOVINO, SUINO, CAPRINO, OVINO, EQUINO, BUBALINOS)
5. Grupos (AVES, PEIXES)
6. Colmeias (ABELHAS) com rainhas e revisões
7. Ancestrais externos (só genealogia)
8. Ciclos e lotes
9. Movimentações (animal e lote)
10. Insumos com estoque inicial (via entrada)
11. Sanidade (consome estoque, gera despesa + parcela)
12. Cadeias de custo + itens
13. Despesas avulsas + parcelas (rateio por cadeia/item/animal)
14. Funcionários + pagamentos (gera despesa `origem='FOLHA'`)
15. Plantação e maquinário
16. Lixeira (registros deletados para testar restauração)

- **Arquivos:** `apps/api/prisma/seedData/` — `utils.ts`, `especies.ts`, `formularios.ts`, `pastos.ts`, `animais.ts`, `grupos.ts`, `colmeias.ts`, `externos.ts`, `lotes.ts`, `movimentacoes.ts`, `insumos.ts`, `sanidade.ts`, `cadeias.ts`, `despesas.ts`, `funcionarios.ts`, `plantacao.ts`, `lixeira.ts`. A **Fazenda** é cadastrada manualmente (não há `fazenda.ts` no seed).
- **Volumes:** BOVINO ~120, SUINO ~80, CAPRINO ~60, OVINO ~60, EQUINO ~25, BUBALINOS ~30; AVES 8 grupos; PEIXES 8 grupos; ABELHAS 30 colmeias; pastos ~40; lotes ~15; ciclos ~6; sanidade ~67 aplicações; funcionários 8; ancestrais externos 40; lixeira 10 registros.
- **0717 / LULU:** BOVINO, GIR, BRU, ALTO DA SERRA, 150 kg, nascimento 06/03/2026, SAUDÁVEL/ATIVO, com pai/mãe externos (`X9001`/`X9002`), 3 pesagens e valor agregado. A categoria **BRU é exclusiva dela** (o seed filtra `c !== 'BRU'`).
- **Linhagem do 0717:** `X9001`/`X9002` + avós/bisavós/tataravós/quintavós (`X9003`–`X9015`) até 6 gerações, para exercitar o BFS da genealogia.
- **FKs validadas antes de setar:** `pastoId`, `racaId` e `categoriaId` só são setados se o registro existir no banco (evita P2003). Aplicado em `grupos.ts`, `colmeias.ts` e `externos.ts`.
- **`Animal.cicloId`** fica nulo; o ciclo efetivo vem de `Lote.cicloId`. Membros do lote via `Animal.loteId`.
- **Insumos de sanidade:** `dadosExtras` com carência/periodicidade/dose/via; o campo `Insumo.dadosExtras` (`Json?`) foi adicionado ao schema.
- **Idempotência:** `upsert`/`findFirst` na maioria; `deleteMany` antes de criar em despesas `MANUAL` e pagamentos/despesas `FOLHA`. Movimentações e sanidade não são idempotentes (duplicam se o seed rodar duas vezes sem reset).
- **Datas fixas:** `d('YYYY-MM-DD')` do `utils.ts` (nunca `hoje()`/`new Date()` para dados de seed).
- **Lixeira:** cria registros extras já deletados (`Animal` 9001–9003, 2 pastos, 3 insumos, 2 funcionários), sem mexer nos ativos.

## Complemento — Banco, migrations e Docker

- **Regra de ouro:** nunca misturar `prisma db push` com `prisma migrate deploy` no mesmo banco. `db push` cria tabelas sem histórico; o `migrate deploy` aborta com **P3005** ("database schema is not empty").
- **Fluxo em dev:** `prisma migrate dev --name descricao` para gerar migration; `prisma migrate deploy` (serviço `migrate`) para aplicar; `prisma migrate reset --force` para apagar e reaplicar tudo.
- **Pasta `migrations` no host:** o `Dockerfile` copia `prisma/` para a imagem (`COPY prisma ./prisma`), mas **não monta volume**. Migration criada dentro do container `--rm` **se perde** quando o container sai. Por isso as migrations devem ser geradas **no host** (`cd apps/api && npx prisma migrate dev ...`) e a imagem rebuildada depois.
- **Drift:** se o banco tem tabelas/colunas que as migrations locais não criam (ex.: coluna `externo` adicionada via `db push`), o `migrate dev` acusa drift e pede reset. Solução em dev: apagar a pasta `migrations`, `db push --force-reset`, `migrate dev --name inicial_completa` (cria uma migration única com todo o schema) e rebuildar.
- **`docker compose run` com comando:** sintaxe `docker compose run --rm --no-deps --user root api <comando>` (sem `--entrypoint ""`). O `--no-deps` contorna o serviço `migrate` quando ele está quebrando.
- **Rebuild após mudança de código:** `docker compose build api seed` (o `seed` usa a imagem `rebanho-mvp-api`; sem rebuild, roda o código antigo).
- **Coluna `externo`:** existe no banco e no schema; o filtro `externo: false` está aplicado nas consultas do rebanho.
- **`Insumo.dadosExtras`:** campo `Json?` adicionado ao schema para carência/periodicidade/dose/via da sanidade.

## Complemento — Comandos úteis (atualizados)

```bash
# Rodar o seed (caminho normal, com migrate)
docker compose run --rm seed

# Rodar o seed direto no api (contorna o serviço migrate)
docker compose run --rm --no-deps --user root api node_modules/.bin/tsx prisma/seed.ts

# Gerar migration no host (com o db de pé)
cd apps/api && npx prisma migrate dev --name descricao_curta

# Resetar banco + aplicar migrations (dev, apaga dados)
docker compose run --rm --no-deps --user root api node_modules/.bin/prisma migrate reset --force

# Limpar banco e sincronizar schema (sem histórico)
docker compose run --rm --no-deps --user root api node_modules/.bin/prisma db push --force-reset

# Ver contagens por model (via arquivo SQL)
docker compose cp contagens.sql db:/tmp/contagens.sql
docker compose exec db psql -U agrologix -d agrologix -f /tmp/contagens.sql
