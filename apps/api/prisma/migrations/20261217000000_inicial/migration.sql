-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "Especie" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "icone" TEXT,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "formularioConfig" JSONB,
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
    "dadosExtras" JSONB,
    "situacao" TEXT NOT NULL DEFAULT 'SAUDÁVEL',
    "status" TEXT NOT NULL DEFAULT 'ATIVO',
    "especieId" TEXT NOT NULL,
    "racaId" TEXT,
    "categoriaId" TEXT,
    "pastoId" TEXT,

    CONSTRAINT "Animal_pkey" PRIMARY KEY ("id")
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
    "valor" DOUBLE PRECISION,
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
    "valor" DOUBLE PRECISION NOT NULL,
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
    "salario" DOUBLE PRECISION,
    "status" TEXT NOT NULL DEFAULT 'ATIVO',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletado" BOOLEAN NOT NULL DEFAULT false,
    "deletadoEm" TIMESTAMP(3),

    CONSTRAINT "Funcionario_pkey" PRIMARY KEY ("id")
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
CREATE UNIQUE INDEX "Plantacao_nome_key" ON "Plantacao"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "Funcionario_cpf_key" ON "Funcionario"("cpf");

-- CreateIndex
CREATE UNIQUE INDEX "Fazenda_cnpj_key" ON "Fazenda"("cnpj");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_cpf_key" ON "Usuario"("cpf");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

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
ALTER TABLE "_PastoEspecies" ADD CONSTRAINT "_PastoEspecies_A_fkey" FOREIGN KEY ("A") REFERENCES "Especie"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PastoEspecies" ADD CONSTRAINT "_PastoEspecies_B_fkey" FOREIGN KEY ("B") REFERENCES "Pasto"("id") ON DELETE CASCADE ON UPDATE CASCADE;

