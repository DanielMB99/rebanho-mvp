-- AlterTable
ALTER TABLE "Animal" ADD COLUMN     "motivoValorAgregado" TEXT,
ADD COLUMN     "valorAgregado" DECIMAL(14,2);

-- AlterTable
ALTER TABLE "Categoria" ADD COLUMN     "valorPorKg" DECIMAL(14,2);

-- AlterTable
ALTER TABLE "Especie" ADD COLUMN     "unidadeArea" TEXT,
ADD COLUMN     "unidadePeso" TEXT,
ADD COLUMN     "valorPorKg" DECIMAL(14,2);
