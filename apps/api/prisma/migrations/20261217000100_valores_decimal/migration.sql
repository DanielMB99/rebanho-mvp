-- Valores em dinheiro passam de ponto flutuante para decimal exato
ALTER TABLE "Maquinario" ALTER COLUMN "valor" SET DATA TYPE DECIMAL(14,2);
ALTER TABLE "LancamentoFinanceiro" ALTER COLUMN "valor" SET DATA TYPE DECIMAL(14,2);
ALTER TABLE "Funcionario" ALTER COLUMN "salario" SET DATA TYPE DECIMAL(14,2);
