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

-- CreateIndex
CREATE INDEX "Despesa_data_idx" ON "Despesa"("data");

-- CreateIndex
CREATE INDEX "ParcelaCusto_despesaId_idx" ON "ParcelaCusto"("despesaId");

-- CreateIndex
CREATE INDEX "ParcelaCusto_cadeiaId_idx" ON "ParcelaCusto"("cadeiaId");

-- CreateIndex
CREATE INDEX "ParcelaCusto_animalId_idx" ON "ParcelaCusto"("animalId");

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

