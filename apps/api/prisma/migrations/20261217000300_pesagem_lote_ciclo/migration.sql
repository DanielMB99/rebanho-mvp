-- AlterTable
ALTER TABLE "Animal" ADD COLUMN     "cicloId" TEXT,
ADD COLUMN     "dataCompra" DATE,
ADD COLUMN     "loteId" TEXT,
ADD COLUMN     "quantidade" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "registro" TEXT NOT NULL DEFAULT 'INDIVIDUAL',
ADD COLUMN     "valorCompra" DECIMAL(14,2);

-- AlterTable
ALTER TABLE "Especie" ADD COLUMN     "registroPadrao" TEXT NOT NULL DEFAULT 'INDIVIDUAL';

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

-- CreateIndex
CREATE UNIQUE INDEX "Pesagem_animalId_data_key" ON "Pesagem"("animalId", "data");

-- AddForeignKey
ALTER TABLE "Animal" ADD CONSTRAINT "Animal_loteId_fkey" FOREIGN KEY ("loteId") REFERENCES "Lote"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Animal" ADD CONSTRAINT "Animal_cicloId_fkey" FOREIGN KEY ("cicloId") REFERENCES "Ciclo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pesagem" ADD CONSTRAINT "Pesagem_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lote" ADD CONSTRAINT "Lote_especieId_fkey" FOREIGN KEY ("especieId") REFERENCES "Especie"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ciclo" ADD CONSTRAINT "Ciclo_especieId_fkey" FOREIGN KEY ("especieId") REFERENCES "Especie"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Abelha não é identificada uma a uma: o registro passa a valer por colmeias
UPDATE "Especie" SET "registroPadrao" = 'GRUPO' WHERE "id" = 'ABELHAS';
UPDATE "Animal" SET "registro" = 'GRUPO' WHERE "especieId" = 'ABELHAS';

-- O peso atual de cada animal vira a primeira pesagem do histórico
INSERT INTO "Pesagem" ("id", "animalId", "data", "peso")
SELECT gen_random_uuid()::text, "id", COALESCE("dataUltimaPesagem", "createdAt")::date, "peso"
FROM "Animal" WHERE "peso" > 0;

UPDATE "Animal" a SET "dataUltimaPesagem" = p."data"
FROM "Pesagem" p WHERE p."animalId" = a."id";

-- "Lote" agora é outra coisa: o campo de pasto deixa de se chamar "Pasto / Lote"
UPDATE "Especie"
SET "formularioConfig" = replace("formularioConfig"::text, '"Pasto / Lote"', '"Pasto"')::jsonb
WHERE "formularioConfig"::text LIKE '%"Pasto / Lote"%';
