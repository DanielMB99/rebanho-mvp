-- CreateTable
CREATE TABLE "Especie" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "icone" TEXT,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "formularioConfig" JSONB,
    "registroPadrao" TEXT NOT NULL DEFAULT 'INDIVIDUAL',
    "unidadePeso" TEXT,
    "unidadeArea" TEXT,
    "valorPorKg" DECIMAL(14,2),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletado" BOOLEAN NOT NULL DEFAULT false,
    "deletadoEm" TIMESTAMP(3),

    CONSTRAINT "Especie_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Raca" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "especieId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletado" BOOLEAN NOT NULL DEFAULT false,
    "deletadoEm" TIMESTAMP(3),

    CONSTRAINT "Raca_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Categoria" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "especieId" TEXT NOT NULL,
    "valorPorKg" DECIMAL(14,2),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletado" BOOLEAN NOT NULL DEFAULT false,
    "deletadoEm" TIMESTAMP(3),

    CONSTRAINT "Categoria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pasto" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "hectares" DOUBLE PRECISION NOT NULL,
    "tipo" TEXT NOT NULL DEFAULT 'MONOCULTURA',
    "finalidade" TEXT NOT NULL DEFAULT 'EM PRODUCAO',
    "situacao" TEXT NOT NULL DEFAULT 'EM USO',
    "status" TEXT NOT NULL DEFAULT 'ATIVO',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletado" BOOLEAN NOT NULL DEFAULT false,
    "deletadoEm" TIMESTAMP(3),

    CONSTRAINT "Pasto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Animal" (
    "id" TEXT NOT NULL,
    "identificacao" TEXT NOT NULL,
    "nome" TEXT,
    "sexo" TEXT,
    "peso" DOUBLE PRECISION,
    "dataUltimaPesagem" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletado" BOOLEAN NOT NULL DEFAULT false,
    "deletadoEm" TIMESTAMP(3),
    "dataNascimento" TIMESTAMP(3),
    "origem" TEXT,
    "origemVendedor" TEXT,
    "sisbov" TEXT,
    "paiBrinco" TEXT,
    "maeBrinco" TEXT,
    "fotoUrl" TEXT,
    "registro" TEXT NOT NULL DEFAULT 'INDIVIDUAL',
    "quantidade" INTEGER NOT NULL DEFAULT 1,
    "dataCompra" DATE,
    "valorCompra" DECIMAL(14,2),
    "valorAgregado" DECIMAL(14,2),
    "motivoValorAgregado" TEXT,
    "dadosExtras" JSONB,
    "situacao" TEXT NOT NULL DEFAULT 'SAUDÁVEL',
    "status" TEXT NOT NULL DEFAULT 'ATIVO',
    "especieId" TEXT NOT NULL,
    "racaId" TEXT,
    "categoriaId" TEXT,
    "pastoId" TEXT,
    "loteId" TEXT,
    "cicloId" TEXT,
    "externo" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Animal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Rainha" (
    "id" TEXT NOT NULL,
    "animalId" TEXT NOT NULL,
    "inicio" DATE NOT NULL,
    "nascimento" DATE,
    "origem" TEXT NOT NULL,
    "marcacao" TEXT,
    "observacao" TEXT,
    "fim" DATE,
    "motivoFim" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Rainha_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RevisaoColmeia" (
    "id" TEXT NOT NULL,
    "animalId" TEXT NOT NULL,
    "data" DATE NOT NULL,
    "rainha" TEXT NOT NULL,
    "saudeRainha" TEXT,
    "postura" TEXT NOT NULL,
    "saudeColmeia" TEXT NOT NULL,
    "forca" TEXT NOT NULL,
    "reservas" TEXT NOT NULL,
    "problemas" TEXT[],
    "tratamento" TEXT,
    "observacao" TEXT,
    "proximaRevisao" DATE,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RevisaoColmeia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pesagem" (
    "id" TEXT NOT NULL,
    "animalId" TEXT NOT NULL,
    "data" DATE NOT NULL,
    "peso" DOUBLE PRECISION NOT NULL,
    "observacao" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Pesagem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lote" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    "especieId" TEXT NOT NULL,
    "inicio" DATE NOT NULL,
    "fim" DATE,
    "cicloId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletado" BOOLEAN NOT NULL DEFAULT false,
    "deletadoEm" TIMESTAMP(3),

    CONSTRAINT "Lote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ciclo" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    "especieId" TEXT NOT NULL,
    "inicio" DATE NOT NULL,
    "fim" DATE,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletado" BOOLEAN NOT NULL DEFAULT false,
    "deletadoEm" TIMESTAMP(3),

    CONSTRAINT "Ciclo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MovimentacaoLote" (
    "id" TEXT NOT NULL,
    "loteId" TEXT NOT NULL,
    "pastoOrigemId" TEXT,
    "pastoDestinoId" TEXT,
    "data" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "observacao" TEXT,
    "criadoPor" TEXT,

    CONSTRAINT "MovimentacaoLote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MovimentacaoAnimal" (
    "id" TEXT NOT NULL,
    "animalId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "origemId" TEXT,
    "destinoId" TEXT,
    "origemLabel" TEXT,
    "destinoLabel" TEXT,
    "data" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "observacao" TEXT,
    "criadoPor" TEXT,

    CONSTRAINT "MovimentacaoAnimal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Cadeia" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "especieId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletado" BOOLEAN NOT NULL DEFAULT false,
    "deletadoEm" TIMESTAMP(3),

    CONSTRAINT "Cadeia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ItemCadeia" (
    "id" TEXT NOT NULL,
    "cadeiaId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "classe" TEXT NOT NULL DEFAULT 'INSUMO',
    "rateioPadrao" TEXT NOT NULL DEFAULT 'IGUAL',
    "cadeiaOrigemId" TEXT,
    "deletado" BOOLEAN NOT NULL DEFAULT false,
    "deletadoEm" TIMESTAMP(3),

    CONSTRAINT "ItemCadeia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Despesa" (
    "id" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "data" DATE NOT NULL,
    "valor" DECIMAL(14,2) NOT NULL,
    "origem" TEXT NOT NULL DEFAULT 'MANUAL',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletado" BOOLEAN NOT NULL DEFAULT false,
    "deletadoEm" TIMESTAMP(3),

    CONSTRAINT "Despesa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ParcelaCusto" (
    "id" TEXT NOT NULL,
    "despesaId" TEXT NOT NULL,
    "cadeiaId" TEXT,
    "itemId" TEXT,
    "animalId" TEXT,
    "rateio" TEXT,
    "valor" DECIMAL(14,2) NOT NULL,

    CONSTRAINT "ParcelaCusto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Insumo" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "modulo" TEXT NOT NULL,
    "categoria" TEXT NOT NULL,
    "unidade" TEXT NOT NULL,
    "fornecedor" TEXT,
    "estoqueMinimo" DECIMAL(14,3) NOT NULL DEFAULT 0,
    "quantidade" DECIMAL(14,3) NOT NULL DEFAULT 0,
    "valorEstoque" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "dadosExtras" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletado" BOOLEAN NOT NULL DEFAULT false,
    "deletadoEm" TIMESTAMP(3),

    CONSTRAINT "Insumo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EntradaEstoque" (
    "id" TEXT NOT NULL,
    "insumoId" TEXT NOT NULL,
    "data" DATE NOT NULL,
    "quantidade" DECIMAL(14,3) NOT NULL,
    "valor" DECIMAL(14,2) NOT NULL,
    "fornecedor" TEXT,
    "loteProduto" TEXT,
    "validade" DATE,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletado" BOOLEAN NOT NULL DEFAULT false,
    "deletadoEm" TIMESTAMP(3),

    CONSTRAINT "EntradaEstoque_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AplicacaoInsumo" (
    "id" TEXT NOT NULL,
    "insumoId" TEXT NOT NULL,
    "data" DATE NOT NULL,
    "quantidade" DECIMAL(14,3) NOT NULL,
    "custo" DECIMAL(14,2) NOT NULL,
    "despesaId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletado" BOOLEAN NOT NULL DEFAULT false,
    "deletadoEm" TIMESTAMP(3),

    CONSTRAINT "AplicacaoInsumo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SanidadeAplicacao" (
    "id" TEXT NOT NULL,
    "insumoId" TEXT NOT NULL,
    "data" DATE NOT NULL,
    "quantidade" DECIMAL(14,3) NOT NULL,
    "dose" TEXT,
    "via" TEXT,
    "loteProduto" TEXT,
    "carenciaDias" INTEGER,
    "proximaDose" DATE,
    "observacao" TEXT,
    "destinoTipo" TEXT NOT NULL,
    "destinoId" TEXT,
    "rateio" TEXT,
    "rateioManual" JSONB,
    "aplicacaoInsumoId" TEXT,
    "despesaId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletado" BOOLEAN NOT NULL DEFAULT false,
    "deletadoEm" TIMESTAMP(3),

    CONSTRAINT "SanidadeAplicacao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Plantacao" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "cultura" TEXT,
    "areaHa" DOUBLE PRECISION,
    "situacao" TEXT NOT NULL DEFAULT 'EM PRODUÇÃO',
    "status" TEXT NOT NULL DEFAULT 'ATIVO',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletado" BOOLEAN NOT NULL DEFAULT false,
    "deletadoEm" TIMESTAMP(3),

    CONSTRAINT "Plantacao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Maquinario" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "tipo" TEXT,
    "marca" TEXT,
    "modelo" TEXT,
    "ano" INTEGER,
    "valor" DECIMAL(14,2),
    "status" TEXT NOT NULL DEFAULT 'ATIVO',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletado" BOOLEAN NOT NULL DEFAULT false,
    "deletadoEm" TIMESTAMP(3),

    CONSTRAINT "Maquinario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LancamentoFinanceiro" (
    "id" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "categoria" TEXT,
    "valor" DECIMAL(14,2) NOT NULL,
    "data" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'ATIVO',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletado" BOOLEAN NOT NULL DEFAULT false,
    "deletadoEm" TIMESTAMP(3),

    CONSTRAINT "LancamentoFinanceiro_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Funcionario" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "cargo" TEXT,
    "cpf" TEXT,
    "telefone" TEXT,
    "salario" DECIMAL(14,2),
    "status" TEXT NOT NULL DEFAULT 'ATIVO',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletado" BOOLEAN NOT NULL DEFAULT false,
    "deletadoEm" TIMESTAMP(3),

    CONSTRAINT "Funcionario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PagamentoFuncionario" (
    "id" TEXT NOT NULL,
    "funcionarioId" TEXT NOT NULL,
    "competencia" DATE NOT NULL,
    "salario" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "encargos" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "beneficios" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "outros" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "total" DECIMAL(14,2) NOT NULL,
    "despesaId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletado" BOOLEAN NOT NULL DEFAULT false,
    "deletadoEm" TIMESTAMP(3),

    CONSTRAINT "PagamentoFuncionario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Fazenda" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "cidade" TEXT,
    "estado" TEXT,
    "telefone" TEXT,
    "email" TEXT,
    "cnpj" TEXT,
    "inscricaoEstadual" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletado" BOOLEAN NOT NULL DEFAULT false,
    "deletadoEm" TIMESTAMP(3),

    CONSTRAINT "Fazenda_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Usuario" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "cpf" TEXT,
    "email" TEXT,
    "senhaHash" TEXT,
    "telefone" TEXT,
    "cargo" TEXT,
    "papel" TEXT NOT NULL DEFAULT 'OPERADOR',
    "status" TEXT NOT NULL DEFAULT 'ATIVO',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletado" BOOLEAN NOT NULL DEFAULT false,
    "deletadoEm" TIMESTAMP(3),

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Sessao" (
    "tokenHash" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiraEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Sessao_pkey" PRIMARY KEY ("tokenHash")
);

-- CreateTable
CREATE TABLE "_PastoEspecies" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_PastoEspecies_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "Especie_nome_key" ON "Especie"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "Raca_nome_especieId_key" ON "Raca"("nome", "especieId");

-- CreateIndex
CREATE UNIQUE INDEX "Categoria_nome_especieId_key" ON "Categoria"("nome", "especieId");

-- CreateIndex
CREATE UNIQUE INDEX "Pasto_nome_key" ON "Pasto"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "Animal_identificacao_key" ON "Animal"("identificacao");

-- CreateIndex
CREATE UNIQUE INDEX "Animal_sisbov_key" ON "Animal"("sisbov");

-- CreateIndex
CREATE INDEX "Rainha_animalId_idx" ON "Rainha"("animalId");

-- CreateIndex
CREATE UNIQUE INDEX "RevisaoColmeia_animalId_data_key" ON "RevisaoColmeia"("animalId", "data");

-- CreateIndex
CREATE UNIQUE INDEX "Pesagem_animalId_data_key" ON "Pesagem"("animalId", "data");

-- CreateIndex
CREATE INDEX "MovimentacaoLote_loteId_idx" ON "MovimentacaoLote"("loteId");

-- CreateIndex
CREATE INDEX "MovimentacaoLote_data_idx" ON "MovimentacaoLote"("data");

-- CreateIndex
CREATE INDEX "MovimentacaoAnimal_animalId_data_idx" ON "MovimentacaoAnimal"("animalId", "data");

-- CreateIndex
CREATE INDEX "MovimentacaoAnimal_tipo_idx" ON "MovimentacaoAnimal"("tipo");

-- CreateIndex
CREATE INDEX "MovimentacaoAnimal_data_idx" ON "MovimentacaoAnimal"("data");

-- CreateIndex
CREATE INDEX "Despesa_data_idx" ON "Despesa"("data");

-- CreateIndex
CREATE INDEX "ParcelaCusto_despesaId_idx" ON "ParcelaCusto"("despesaId");

-- CreateIndex
CREATE INDEX "ParcelaCusto_cadeiaId_idx" ON "ParcelaCusto"("cadeiaId");

-- CreateIndex
CREATE INDEX "ParcelaCusto_animalId_idx" ON "ParcelaCusto"("animalId");

-- CreateIndex
CREATE INDEX "EntradaEstoque_insumoId_idx" ON "EntradaEstoque"("insumoId");

-- CreateIndex
CREATE UNIQUE INDEX "AplicacaoInsumo_despesaId_key" ON "AplicacaoInsumo"("despesaId");

-- CreateIndex
CREATE INDEX "AplicacaoInsumo_insumoId_idx" ON "AplicacaoInsumo"("insumoId");

-- CreateIndex
CREATE UNIQUE INDEX "SanidadeAplicacao_aplicacaoInsumoId_key" ON "SanidadeAplicacao"("aplicacaoInsumoId");

-- CreateIndex
CREATE UNIQUE INDEX "SanidadeAplicacao_despesaId_key" ON "SanidadeAplicacao"("despesaId");

-- CreateIndex
CREATE INDEX "SanidadeAplicacao_insumoId_idx" ON "SanidadeAplicacao"("insumoId");

-- CreateIndex
CREATE INDEX "SanidadeAplicacao_destinoTipo_destinoId_idx" ON "SanidadeAplicacao"("destinoTipo", "destinoId");

-- CreateIndex
CREATE INDEX "SanidadeAplicacao_data_idx" ON "SanidadeAplicacao"("data");

-- CreateIndex
CREATE INDEX "SanidadeAplicacao_proximaDose_idx" ON "SanidadeAplicacao"("proximaDose");

-- CreateIndex
CREATE UNIQUE INDEX "Plantacao_nome_key" ON "Plantacao"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "Funcionario_cpf_key" ON "Funcionario"("cpf");

-- CreateIndex
CREATE UNIQUE INDEX "PagamentoFuncionario_despesaId_key" ON "PagamentoFuncionario"("despesaId");

-- CreateIndex
CREATE INDEX "PagamentoFuncionario_funcionarioId_competencia_idx" ON "PagamentoFuncionario"("funcionarioId", "competencia");

-- CreateIndex
CREATE UNIQUE INDEX "Fazenda_cnpj_key" ON "Fazenda"("cnpj");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_cpf_key" ON "Usuario"("cpf");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

-- CreateIndex
CREATE INDEX "Sessao_usuarioId_idx" ON "Sessao"("usuarioId");

-- CreateIndex
CREATE INDEX "_PastoEspecies_B_index" ON "_PastoEspecies"("B");

-- AddForeignKey
ALTER TABLE "Raca" ADD CONSTRAINT "Raca_especieId_fkey" FOREIGN KEY ("especieId") REFERENCES "Especie"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Categoria" ADD CONSTRAINT "Categoria_especieId_fkey" FOREIGN KEY ("especieId") REFERENCES "Especie"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Animal" ADD CONSTRAINT "Animal_especieId_fkey" FOREIGN KEY ("especieId") REFERENCES "Especie"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Animal" ADD CONSTRAINT "Animal_racaId_fkey" FOREIGN KEY ("racaId") REFERENCES "Raca"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Animal" ADD CONSTRAINT "Animal_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "Categoria"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Animal" ADD CONSTRAINT "Animal_pastoId_fkey" FOREIGN KEY ("pastoId") REFERENCES "Pasto"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Animal" ADD CONSTRAINT "Animal_loteId_fkey" FOREIGN KEY ("loteId") REFERENCES "Lote"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Animal" ADD CONSTRAINT "Animal_cicloId_fkey" FOREIGN KEY ("cicloId") REFERENCES "Ciclo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Rainha" ADD CONSTRAINT "Rainha_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RevisaoColmeia" ADD CONSTRAINT "RevisaoColmeia_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pesagem" ADD CONSTRAINT "Pesagem_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lote" ADD CONSTRAINT "Lote_especieId_fkey" FOREIGN KEY ("especieId") REFERENCES "Especie"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lote" ADD CONSTRAINT "Lote_cicloId_fkey" FOREIGN KEY ("cicloId") REFERENCES "Ciclo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ciclo" ADD CONSTRAINT "Ciclo_especieId_fkey" FOREIGN KEY ("especieId") REFERENCES "Especie"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MovimentacaoLote" ADD CONSTRAINT "MovimentacaoLote_loteId_fkey" FOREIGN KEY ("loteId") REFERENCES "Lote"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MovimentacaoLote" ADD CONSTRAINT "MovimentacaoLote_pastoOrigemId_fkey" FOREIGN KEY ("pastoOrigemId") REFERENCES "Pasto"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MovimentacaoLote" ADD CONSTRAINT "MovimentacaoLote_pastoDestinoId_fkey" FOREIGN KEY ("pastoDestinoId") REFERENCES "Pasto"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MovimentacaoAnimal" ADD CONSTRAINT "MovimentacaoAnimal_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cadeia" ADD CONSTRAINT "Cadeia_especieId_fkey" FOREIGN KEY ("especieId") REFERENCES "Especie"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ItemCadeia" ADD CONSTRAINT "ItemCadeia_cadeiaId_fkey" FOREIGN KEY ("cadeiaId") REFERENCES "Cadeia"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ItemCadeia" ADD CONSTRAINT "ItemCadeia_cadeiaOrigemId_fkey" FOREIGN KEY ("cadeiaOrigemId") REFERENCES "Cadeia"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ParcelaCusto" ADD CONSTRAINT "ParcelaCusto_despesaId_fkey" FOREIGN KEY ("despesaId") REFERENCES "Despesa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ParcelaCusto" ADD CONSTRAINT "ParcelaCusto_cadeiaId_fkey" FOREIGN KEY ("cadeiaId") REFERENCES "Cadeia"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ParcelaCusto" ADD CONSTRAINT "ParcelaCusto_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "ItemCadeia"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ParcelaCusto" ADD CONSTRAINT "ParcelaCusto_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EntradaEstoque" ADD CONSTRAINT "EntradaEstoque_insumoId_fkey" FOREIGN KEY ("insumoId") REFERENCES "Insumo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AplicacaoInsumo" ADD CONSTRAINT "AplicacaoInsumo_insumoId_fkey" FOREIGN KEY ("insumoId") REFERENCES "Insumo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AplicacaoInsumo" ADD CONSTRAINT "AplicacaoInsumo_despesaId_fkey" FOREIGN KEY ("despesaId") REFERENCES "Despesa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SanidadeAplicacao" ADD CONSTRAINT "SanidadeAplicacao_insumoId_fkey" FOREIGN KEY ("insumoId") REFERENCES "Insumo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SanidadeAplicacao" ADD CONSTRAINT "SanidadeAplicacao_aplicacaoInsumoId_fkey" FOREIGN KEY ("aplicacaoInsumoId") REFERENCES "AplicacaoInsumo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SanidadeAplicacao" ADD CONSTRAINT "SanidadeAplicacao_despesaId_fkey" FOREIGN KEY ("despesaId") REFERENCES "Despesa"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PagamentoFuncionario" ADD CONSTRAINT "PagamentoFuncionario_funcionarioId_fkey" FOREIGN KEY ("funcionarioId") REFERENCES "Funcionario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PagamentoFuncionario" ADD CONSTRAINT "PagamentoFuncionario_despesaId_fkey" FOREIGN KEY ("despesaId") REFERENCES "Despesa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sessao" ADD CONSTRAINT "Sessao_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PastoEspecies" ADD CONSTRAINT "_PastoEspecies_A_fkey" FOREIGN KEY ("A") REFERENCES "Especie"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PastoEspecies" ADD CONSTRAINT "_PastoEspecies_B_fkey" FOREIGN KEY ("B") REFERENCES "Pasto"("id") ON DELETE CASCADE ON UPDATE CASCADE;
