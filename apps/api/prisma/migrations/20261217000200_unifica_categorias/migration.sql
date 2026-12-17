-- Uma categoria por faixa/tipo: o sexo fica só em "Animal"."sexo".
-- Quem estava em categoria que já indicava o sexo passa a ter esse sexo,
-- mesmo que o cadastro dissesse o contrário.
CREATE TEMP TABLE "_mapa" ("origem" TEXT PRIMARY KEY, "destino" TEXT NOT NULL, "sexo" TEXT NOT NULL);
INSERT INTO "_mapa" VALUES
  ('BEZERRA',  'BEZERRO',  'FEMEA'),
  ('LEITOA',   'LEITÃO',   'FEMEA'),
  ('CABRITA',  'CABRITO',  'FEMEA'),
  ('CORDEIRA', 'CORDEIRO', 'FEMEA'),
  ('POTRA',    'POTRO',    'FEMEA'),
  ('NOVILHA',  'NOVILHO',  'FEMEA'),
  ('GARROTE',  'NOVILHO',  'MACHO'),
  ('EGUA',     'MATRIZ',   'FEMEA'),
  ('ÉGUA',     'MATRIZ',   'FEMEA');

-- Cria (ou reativa) a categoria de destino em cada espécie que precisa dela
INSERT INTO "Categoria" ("id", "nome", "especieId")
SELECT DISTINCT c."especieId" || '_' || m."destino", m."destino", c."especieId"
FROM "Categoria" c
JOIN "_mapa" m ON m."origem" = c."nome"
WHERE NOT c."deletado"
ON CONFLICT ("nome", "especieId") DO UPDATE SET "deletado" = false, "deletadoEm" = NULL;

-- Origem já excluída, mas ainda usada por algum animal
INSERT INTO "Categoria" ("id", "nome", "especieId", "deletado", "deletadoEm")
SELECT DISTINCT c."especieId" || '_' || m."destino", m."destino", c."especieId", true, CURRENT_TIMESTAMP
FROM "Categoria" c
JOIN "_mapa" m ON m."origem" = c."nome"
WHERE c."deletado"
ON CONFLICT ("nome", "especieId") DO NOTHING;

UPDATE "Animal" a
SET "categoriaId" = d."id", "sexo" = m."sexo"
FROM "Categoria" c
JOIN "_mapa" m ON m."origem" = c."nome"
JOIN "Categoria" d ON d."nome" = m."destino" AND d."especieId" = c."especieId"
WHERE a."categoriaId" = c."id";

DELETE FROM "Categoria" c USING "_mapa" m WHERE c."nome" = m."origem";

DROP TABLE "_mapa";
