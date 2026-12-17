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

-- CreateIndex
CREATE INDEX "Rainha_animalId_idx" ON "Rainha"("animalId");

-- CreateIndex
CREATE UNIQUE INDEX "RevisaoColmeia_animalId_data_key" ON "RevisaoColmeia"("animalId", "data");

-- AddForeignKey
ALTER TABLE "Rainha" ADD CONSTRAINT "Rainha_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RevisaoColmeia" ADD CONSTRAINT "RevisaoColmeia_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Abelhas passam a ser registradas por colmeia.
-- Grupos com mais de uma colmeia ficam como estão: precisam ser separados à mão.
UPDATE "Especie" SET "registroPadrao" = 'COLMEIA' WHERE "id" = 'ABELHAS';
UPDATE "Animal" SET "registro" = 'COLMEIA', "sexo" = NULL
WHERE "especieId" = 'ABELHAS' AND "quantidade" = 1;

-- RAINHA e NINHO são partes da colmeia, não categorias dela
INSERT INTO "Categoria" ("id", "nome", "especieId")
SELECT v."id", v."nome", 'ABELHAS'
FROM (VALUES ('ABELHAS_COLMEIA', 'COLMEIA'), ('ABELHAS_NÚCLEO', 'NÚCLEO')) AS v("id", "nome")
WHERE EXISTS (SELECT 1 FROM "Especie" WHERE "id" = 'ABELHAS')
ON CONFLICT DO NOTHING;
UPDATE "Animal" SET "categoriaId" = (SELECT "id" FROM "Categoria" WHERE "especieId" = 'ABELHAS' AND "nome" = 'COLMEIA')
WHERE "categoriaId" IN (SELECT "id" FROM "Categoria" WHERE "especieId" = 'ABELHAS' AND "nome" IN ('RAINHA', 'NINHO'));
UPDATE "Categoria" SET "deletado" = true, "deletadoEm" = CURRENT_TIMESTAMP
WHERE "especieId" = 'ABELHAS' AND "nome" IN ('RAINHA', 'NINHO');

-- Formulário novo, só se o padrão antigo não foi personalizado
UPDATE "Especie" SET "formularioConfig" = '{"versao":1,"rotuloSemPasto":"SEM APIÁRIO","secoes":[{"id":"identificacao","titulo":"Colmeia","ordem":1,"campos":[{"id":"identificacao","label":"Código da Colmeia","tipo":"texto","fixo":true,"visivel":true,"obrigatorio":true,"ordem":1},{"id":"racaId","label":"Espécie de abelha","tipo":"selecao","fixo":true,"visivel":true,"obrigatorio":true,"ordem":2},{"id":"categoriaId","label":"Categoria","tipo":"selecao","fixo":true,"visivel":true,"obrigatorio":false,"ordem":3},{"id":"situacao","label":"Situação","tipo":"selecao","fixo":true,"visivel":true,"obrigatorio":true,"ordem":4},{"id":"pastoId","label":"Apiário / Local","tipo":"selecao","fixo":true,"visivel":true,"obrigatorio":false,"ordem":5}]},{"id":"abelhas","titulo":"Dados de Apicultura / Meliponicultura","ordem":2,"campos":[{"id":"custom_florada","label":"Florada predominante","tipo":"texto","fixo":false,"visivel":true,"obrigatorio":false,"ordem":1},{"id":"custom_producao","label":"Produção de mel (kg/ano)","tipo":"numero","fixo":false,"visivel":true,"obrigatorio":false,"ordem":2}]}]}'::jsonb
WHERE "id" = 'ABELHAS' AND "formularioConfig" = '{"versao":1,"rotuloSemPasto":"SEM COLMEIA","secoes":[{"id":"identificacao","titulo":"Identificação","ordem":1,"campos":[{"id":"identificacao","label":"Código da Colmeia","tipo":"texto","fixo":true,"visivel":true,"obrigatorio":true,"ordem":1},{"id":"nome","label":"Nome / Apelido","tipo":"texto","fixo":true,"visivel":true,"obrigatorio":false,"ordem":2}]},{"id":"abelhas","titulo":"Dados de Apicultura / Meliponicultura","ordem":2,"campos":[{"id":"racaId","label":"Tipo / Espécie","tipo":"selecao","fixo":true,"visivel":true,"obrigatorio":false,"ordem":1},{"id":"custom_rainha","label":"Rainha marcada?","tipo":"booleano","fixo":false,"visivel":true,"obrigatorio":false,"ordem":2},{"id":"custom_florada","label":"Florada predominante","tipo":"texto","fixo":false,"visivel":true,"obrigatorio":false,"ordem":3},{"id":"custom_producao","label":"Produção de mel (kg/ano)","tipo":"numero","fixo":false,"visivel":true,"obrigatorio":false,"ordem":4}]}]}'::jsonb;
