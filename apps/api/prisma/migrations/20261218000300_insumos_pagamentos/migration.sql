-- AlterTable
ALTER TABLE "Despesa" ADD COLUMN     "origem" TEXT NOT NULL DEFAULT 'MANUAL';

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

-- CreateIndex
CREATE INDEX "EntradaEstoque_insumoId_idx" ON "EntradaEstoque"("insumoId");

-- CreateIndex
CREATE UNIQUE INDEX "AplicacaoInsumo_despesaId_key" ON "AplicacaoInsumo"("despesaId");

-- CreateIndex
CREATE INDEX "AplicacaoInsumo_insumoId_idx" ON "AplicacaoInsumo"("insumoId");

-- CreateIndex
CREATE UNIQUE INDEX "PagamentoFuncionario_despesaId_key" ON "PagamentoFuncionario"("despesaId");

-- CreateIndex
CREATE INDEX "PagamentoFuncionario_funcionarioId_competencia_idx" ON "PagamentoFuncionario"("funcionarioId", "competencia");

-- AddForeignKey
ALTER TABLE "EntradaEstoque" ADD CONSTRAINT "EntradaEstoque_insumoId_fkey" FOREIGN KEY ("insumoId") REFERENCES "Insumo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AplicacaoInsumo" ADD CONSTRAINT "AplicacaoInsumo_insumoId_fkey" FOREIGN KEY ("insumoId") REFERENCES "Insumo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AplicacaoInsumo" ADD CONSTRAINT "AplicacaoInsumo_despesaId_fkey" FOREIGN KEY ("despesaId") REFERENCES "Despesa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PagamentoFuncionario" ADD CONSTRAINT "PagamentoFuncionario_funcionarioId_fkey" FOREIGN KEY ("funcionarioId") REFERENCES "Funcionario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PagamentoFuncionario" ADD CONSTRAINT "PagamentoFuncionario_despesaId_fkey" FOREIGN KEY ("despesaId") REFERENCES "Despesa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

