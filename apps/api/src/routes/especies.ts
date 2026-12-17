// ==========================================
// IMPORTAÇÕES E CONFIGURAÇÃO
// ==========================================
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

export default function especiesRoutes(prisma: PrismaClient) {
  const router = Router();

  // ==========================================
  // LISTAR ESPÉCIES (ORDENADAS POR ORDEM)
  // ==========================================
  router.get('/', async (req, res) => {
    try {
      const especies = await prisma.especie.findMany({
        where: { deletado: false },
        orderBy: [{ ordem: 'asc' }, { nome: 'asc' }],
      });
      res.json(especies);
    } catch {
      res.json([]);
    }
  });

  // ==========================================
  // SALVAR NOVA ORDEM (lote)
  // ==========================================
  router.put('/ordem', async (req, res) => {
    try {
      const { ordem } = req.body;

      if (!Array.isArray(ordem)) {
        return res.status(400).json({ error: 'Formato inválido. Envie { ordem: [{ id, ordem }] }.' });
      }

      await prisma.$transaction(
        ordem.map((item: any) =>
          prisma.especie.update({
            where: { id: String(item.id).toUpperCase() },
            data: { ordem: Number(item.ordem) || 0 },
          })
        )
      );

      res.json({ message: 'Ordem atualizada com sucesso.' });
    } catch (error) {
      console.error('Erro ao salvar ordem das espécies:', error);
      res.status(500).json({ error: 'Erro ao salvar ordem.' });
    }
  });

  // ==========================================
  // RENOMEAR ESPÉCIE (nome + id em cascata)
  // Precisa ficar ANTES de '/:id' para não ser confundida.
  // Body: { novoNome }
  // ==========================================
  router.put('/:id/renomear', async (req, res) => {
    try {
      const { id } = req.params;
      const { novoNome } = req.body;

      if (!novoNome || String(novoNome).trim().length === 0) {
        return res.status(400).json({ error: 'Informe o novo nome.' });
      }

      const idAtual = id.toUpperCase();
      const idNovo = String(novoNome).trim().toUpperCase();

      if (idNovo === idAtual) {
        return res.status(400).json({ error: 'O novo nome é igual ao atual.' });
      }

      // Verifica se a espécie atual existe
      const atual = await prisma.especie.findUnique({ where: { id: idAtual } });
      if (!atual || atual.deletado) {
        return res.status(404).json({ error: 'Espécie não encontrada.' });
      }

      // Verifica se já existe outra espécie com o novo id
      const existente = await prisma.especie.findUnique({ where: { id: idNovo } });
      if (existente) {
        return res.status(400).json({ error: `Já existe uma espécie com o nome "${idNovo}".` });
      }

      // Transação: cria a nova espécie (com os mesmos dados + id/nome novos),
      // migra as FKs e soft-deleta a antiga.
      await prisma.$transaction(async (tx) => {
        // 1) Cria a nova espécie com os mesmos dados
        await tx.especie.create({
          data: {
            id: idNovo,
            nome: idNovo,
            icone: atual.icone,
            ordem: atual.ordem,
            formularioConfig: atual.formularioConfig ?? undefined,
            registroPadrao: atual.registroPadrao,
          },
        });

        // 2) Migra animais
        await tx.animal.updateMany({
          where: { especieId: idAtual },
          data: { especieId: idNovo },
        });

        // 3) Migra raças
        await tx.raca.updateMany({
          where: { especieId: idAtual },
          data: { especieId: idNovo },
        });

        // 4) Migra categorias
        await tx.categoria.updateMany({
          where: { especieId: idAtual },
          data: { especieId: idNovo },
        });

        await tx.lote.updateMany({
          where: { especieId: idAtual },
          data: { especieId: idNovo },
        });
        await tx.ciclo.updateMany({
          where: { especieId: idAtual },
          data: { especieId: idNovo },
        });
        await tx.cadeia.updateMany({
          where: { especieId: idAtual },
          data: { especieId: idNovo },
        });

        // 5) Migra pastos (relação many-to-many): desconecta a antiga e conecta a nova
        const pastos = await tx.pasto.findMany({
          where: { especies: { some: { id: idAtual } } },
          select: { id: true },
        });

        for (const p of pastos) {
          await tx.pasto.update({
            where: { id: p.id },
            data: {
              especies: {
                disconnect: { id: idAtual },
                connect: { id: idNovo },
              },
            },
          });
        }

        // 6) Soft delete da espécie antiga
        await tx.especie.update({
          where: { id: idAtual },
          data: { deletado: true, deletadoEm: new Date() },
        });
      });

      res.json({ message: `Espécie renomeada para ${idNovo}.` });
    } catch (error) {
      console.error('Erro ao renomear espécie:', error);
      res.status(500).json({ error: 'Erro ao renomear espécie.' });
    }
  });

  // ==========================================
  // CRIAR NOVA ESPÉCIE
  // ==========================================
  router.post('/', async (req, res) => {
    try {
      const { nome, icone, formularioConfig } = req.body;
      const nomeFormatado = String(nome || '').trim().toUpperCase();

      if (!nomeFormatado) {
        return res.status(400).json({ error: 'Informe o nome da espécie.' });
      }

      const existente = await prisma.especie.findUnique({ where: { id: nomeFormatado } });
      if (existente && !existente.deletado) {
        return res.status(400).json({ error: `Espécie "${nomeFormatado}" já existe.` });
      }

      let ordemFinal = req.body.ordem;
      if (ordemFinal === undefined || ordemFinal === null) {
        const todas = await prisma.especie.findMany({ select: { ordem: true } as any });
        const maior = todas.reduce(
          (acc: number, e: any) => Math.max(acc, Number(e?.ordem) || 0),
          0
        );
        ordemFinal = maior + 1;
      }

      const nova = await prisma.especie.upsert({
        where: { id: nomeFormatado },
        update: {
          nome: nomeFormatado,
          icone: icone ?? null,
          ordem: Number(ordemFinal) || 0,
          formularioConfig: formularioConfig ?? undefined,
          deletado: false,
          deletadoEm: null,
        },
        create: {
          id: nomeFormatado,
          nome: nomeFormatado,
          icone: icone ?? null,
          ordem: Number(ordemFinal) || 0,
          formularioConfig: formularioConfig ?? undefined,
        },
      });

      res.status(201).json(nova);
    } catch (error) {
      console.error('Erro ao criar espécie:', error);
      res.status(500).json({ error: 'Erro ao criar espécie.' });
    }
  });

  // ==========================================
  // ATUALIZAR ESPÉCIE (ÍCONE, FORMULÁRIO, ORDEM)
  // ==========================================
  router.put('/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const { icone, formularioConfig, ordem, registroPadrao, unidadePeso, unidadeArea } = req.body;

      const data: any = {};
      if (icone !== undefined) data.icone = icone;
      if (formularioConfig !== undefined) data.formularioConfig = formularioConfig;
      if (ordem !== undefined) data.ordem = Number(ordem) || 0;
      // Vazio volta a seguir a unidade geral
      if (unidadePeso !== undefined) {
        if (unidadePeso && !['KG', 'ARROBA'].includes(unidadePeso)) {
          return res.status(400).json({ error: 'Unidade de peso deve ser KG ou ARROBA.' });
        }
        data.unidadePeso = unidadePeso || null;
      }
      if (unidadeArea !== undefined) {
        if (unidadeArea && !['HECTARE', 'KM2', 'M2'].includes(unidadeArea)) {
          return res.status(400).json({ error: 'Unidade de área deve ser HECTARE, KM2 ou M2.' });
        }
        data.unidadeArea = unidadeArea || null;
      }
      if (registroPadrao !== undefined) {
        if (!['INDIVIDUAL', 'GRUPO', 'COLMEIA'].includes(registroPadrao)) {
          return res.status(400).json({ error: 'Registro padrão deve ser INDIVIDUAL, GRUPO ou COLMEIA.' });
        }
        // Colmeia tem regras próprias (rainha, revisões): não se mistura com animais
        const incompativeis = await prisma.animal.count({
          where: {
            especieId: id,
            deletado: false,
            registro: registroPadrao === 'COLMEIA' ? { not: 'COLMEIA' } : 'COLMEIA',
          },
        });
        const atual = await prisma.especie.findUnique({ where: { id } });
        if (incompativeis > 0 && atual?.registroPadrao !== registroPadrao) {
          return res.status(400).json({
            error: `Há ${incompativeis} registro(s) de outro tipo nesta espécie. Exclua-os antes de trocar.`,
          });
        }
        data.registroPadrao = registroPadrao;
      }

      if (Object.keys(data).length === 0) {
        return res.status(400).json({ error: 'Nada para atualizar.' });
      }

      const especieAtualizada = await prisma.especie.update({
        where: { id },
        data,
      });
      res.json(especieAtualizada);
    } catch (error) {
      console.error('Erro ao atualizar espécie:', error);
      res.status(500).json({ error: 'Erro ao atualizar espécie.' });
    }
  });

  // ==========================================
  // EXCLUIR ESPÉCIE (SOFT DELETE)
  // ==========================================
  router.delete('/:id', async (req, res) => {
    try {
      const animais = await prisma.animal.findMany({
        where: { especieId: req.params.id, deletado: false },
      });

      if (animais.length > 0) {
        return res.status(400).json({
          error: `Não é possível excluir. Existem ${animais.length} animais cadastrados nesta espécie.`,
        });
      }

      await prisma.especie.update({
        where: { id: req.params.id },
        data: { deletado: true, deletadoEm: new Date() },
      });

      res.status(204).send();
    } catch (error) {
      console.error('Erro ao excluir espécie:', error);
      res.status(500).json({ error: 'Erro ao excluir espécie.' });
    }
  });

  return router;
}