// ==========================================
// LOTES E CICLOS
// - Lote: membros são animais; aceita cicloId.
// - Ciclo: membros são lotes; a listagem traz lotes e cabeças.
// Animais externos (externo = true) são ignorados em todas as contagens.
// ==========================================
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { ErroValidacao, lerData } from './validacao';
import { registrarMovimentacaoAnimal } from './movimentacoes';

const TIPOS = {
  lote: { coluna: 'loteId', nome: 'Lote' },
  ciclo: { coluna: 'cicloId', nome: 'Ciclo' },
} as const;

function lerCampos(corpo: any) {
  const nome = String(corpo.nome || '').trim().toUpperCase();
  if (!nome) throw new ErroValidacao('Informe o nome.');

  const inicio = lerData(corpo.inicio, 'Data de início', true);
  const fim = corpo.fim ? lerData(corpo.fim, 'Data de encerramento', true) : null;
  if (fim && fim < inicio) {
    throw new ErroValidacao('O encerramento não pode ser antes do início.');
  }
  return {
    nome,
    descricao: String(corpo.descricao || '').trim() || null,
    inicio,
    fim,
    // cicloId só faz sentido em lote
    cicloId: corpo.cicloId ? String(corpo.cicloId) : null,
  };
}

export default function agrupamentosRoutes(prisma: PrismaClient, tipo: keyof typeof TIPOS) {
  const router = Router();
  const { coluna, nome: rotulo } = TIPOS[tipo];
  const tabela = prisma[tipo] as any;

  const responderErro = (res: any, error: unknown) => {
    if (error instanceof ErroValidacao) return res.status(400).json({ error: error.message });
    console.error(`Erro em ${tipo}:`, error);
    return res.status(500).json({ error: `Erro ao processar ${rotulo.toLowerCase()}.` });
  };

  const buscarAtivo = async (id: string) => {
    const item = await tabela.findUnique({ where: { id } });
    return item && !item.deletado ? item : null;
  };

  const exigirNomeLivre = async (nome: string, especieId: string, ignorarId?: string) => {
    const repetido = await tabela.findFirst({
      where: { nome, especieId, deletado: false, id: ignorarId ? { not: ignorarId } : undefined },
    });
    if (repetido) throw new ErroValidacao(`Já existe ${rotulo.toLowerCase()} com o nome ${nome}.`);
  };

  // ==========================================
  // LISTAGEM
  // ==========================================
  router.get('/', async (req, res) => {
    try {
      const { especie, abertos } = req.query;
      const whereBase: any = {
        deletado: false,
        especieId: especie ? String(especie).toUpperCase() : undefined,
        fim: abertos === 'true' ? null : undefined,
      };

      if (tipo === 'lote') {
        const itens = await prisma.lote.findMany({
          where: whereBase,
          include: {
            ciclo: true,
            // Ignora animais externos (usados só na genealogia)
            animais: { where: { deletado: false, externo: false }, select: { id: true, quantidade: true } },
          },
          orderBy: [{ inicio: 'desc' }, { nome: 'asc' }],
        });
        return res.json(
          itens.map(({ animais, ...item }) => ({
            ...item,
            animaisIds: animais.map((a) => a.id),
            cabecas: animais.reduce((acc, a) => acc + a.quantidade, 0),
          }))
        );
      }

      // Ciclo: membros são lotes
      const itens = await prisma.ciclo.findMany({
        where: whereBase,
        include: {
          lotes: {
            where: { deletado: false },
            select: {
              id: true,
              nome: true,
              animais: { where: { deletado: false, externo: false }, select: { quantidade: true } },
            },
          },
        },
        orderBy: [{ inicio: 'desc' }, { nome: 'asc' }],
      });
      return res.json(
        itens.map(({ lotes, ...item }) => ({
          ...item,
          lotes,
          lotesIds: lotes.map((l) => l.id),
          cabecas: lotes.reduce(
            (acc, l) => acc + l.animais.reduce((s, a) => s + a.quantidade, 0),
            0
          ),
          totalLotes: lotes.length,
        }))
      );
    } catch (error) {
      responderErro(res, error);
    }
  });

  // ==========================================
  // CRIAR
  // ==========================================
  router.post('/', async (req, res) => {
    try {
      const campos = lerCampos(req.body);
      const especieId = String(req.body.especieId || '').toUpperCase();
      const especie = await prisma.especie.findUnique({ where: { id: especieId } });
      if (!especie || especie.deletado) throw new ErroValidacao('Espécie inválida.');

      await exigirNomeLivre(campos.nome, especieId);

      const data: any = { ...campos, especieId };
      if (tipo !== 'lote') delete data.cicloId;

      res.status(201).json(await tabela.create({ data }));
    } catch (error) {
      responderErro(res, error);
    }
  });

  // ==========================================
  // EDITAR
  // ==========================================
  router.put('/:id', async (req, res) => {
    try {
      const atual = await buscarAtivo(req.params.id);
      if (!atual) return res.status(404).json({ error: `${rotulo} não encontrado.` });

      const campos = lerCampos(req.body);
      await exigirNomeLivre(campos.nome, atual.especieId, atual.id);

      const data: any = { ...campos };
      if (tipo !== 'lote') delete data.cicloId;

      res.json(await tabela.update({ where: { id: atual.id }, data }));
    } catch (error) {
      responderErro(res, error);
    }
  });

  // ==========================================
  // MEMBROS: lote -> animais; ciclo -> lotes
  // ==========================================
  router.put('/:id/animais', async (req, res) => {
    try {
      if (tipo !== 'lote') {
        throw new ErroValidacao('Ciclo não usa animais como membros; use PUT /:id/lotes.');
      }
      const atual = await buscarAtivo(req.params.id);
      if (!atual) return res.status(404).json({ error: `${rotulo} não encontrado.` });
      if (atual.fim) throw new ErroValidacao(`${rotulo} encerrado não pode ter os animais alterados.`);

      const { animaisIds } = req.body;
      if (!Array.isArray(animaisIds)) throw new ErroValidacao('Envie { animaisIds: [...] }.');
      const ids = [...new Set(animaisIds.map(String))];

      // Só aceita animais reais (externos não entram em lote)
      const validos = await prisma.animal.count({
        where: { id: { in: ids }, especieId: atual.especieId, deletado: false, externo: false },
      });
      if (validos !== ids.length) {
        throw new ErroValidacao('Há animais inexistentes ou de outra espécie na seleção.');
      }

      // Antes: quem está no lote e o lote de cada selecionado (apenas animais reais)
      const animaisAtuais = await prisma.animal.findMany({
        where: { loteId: atual.id, deletado: false, externo: false },
        select: { id: true },
      });
      const idsAtuais = animaisAtuais.map((a) => a.id);
      const selecionadosAntes = await prisma.animal.findMany({
        where: { id: { in: ids }, externo: false },
        select: { id: true, loteId: true },
      });

      const entraram = ids.filter((id) => !idsAtuais.includes(id));
      const sairam = idsAtuais.filter((id) => !ids.includes(id));

      await prisma.$transaction([
        prisma.animal.updateMany({
          where: { loteId: atual.id, deletado: false, externo: false, id: { notIn: ids } },
          data: { loteId: null },
        }),
        prisma.animal.updateMany({
          where: { id: { in: ids }, externo: false },
          data: { loteId: atual.id },
        }),
      ]);

      // Registra movimentação (LOTE)
      for (const id of entraram) {
        const antes = selecionadosAntes.find((a) => a.id === id)?.loteId ?? null;
        await registrarMovimentacaoAnimal(prisma, {
          animalId: id,
          loteAntesId: antes,
          loteDepoisId: atual.id,
        });
      }
      for (const id of sairam) {
        await registrarMovimentacaoAnimal(prisma, {
          animalId: id,
          loteAntesId: atual.id,
          loteDepoisId: null,
        });
      }

      res.json({ message: `${rotulo} atualizado.` });
    } catch (error) {
      responderErro(res, error);
    }
  });

  // PUT /:id/lotes — define os lotes do ciclo
  router.put('/:id/lotes', async (req, res) => {
    try {
      if (tipo !== 'ciclo') {
        throw new ErroValidacao('Lote não usa lotes como membros; use PUT /:id/animais.');
      }
      const atual = await buscarAtivo(req.params.id);
      if (!atual) return res.status(404).json({ error: `${rotulo} não encontrado.` });
      if (atual.fim) throw new ErroValidacao(`${rotulo} encerrado não pode ter os lotes alterados.`);

      const { lotesIds } = req.body;
      if (!Array.isArray(lotesIds)) throw new ErroValidacao('Envie { lotesIds: [...] }.');
      const ids = [...new Set(lotesIds.map(String))];

      const validos = await prisma.lote.count({
        where: { id: { in: ids }, especieId: atual.especieId, deletado: false },
      });
      if (validos !== ids.length) {
        throw new ErroValidacao('Há lotes inexistentes ou de outra espécie na seleção.');
      }

      await prisma.$transaction([
        prisma.lote.updateMany({
          where: { cicloId: atual.id, deletado: false, id: { notIn: ids } },
          data: { cicloId: null },
        }),
        prisma.lote.updateMany({
          where: { id: { in: ids } },
          data: { cicloId: atual.id },
        }),
      ]);
      res.json({ message: `${rotulo} atualizado.` });
    } catch (error) {
      responderErro(res, error);
    }
  });

  // ==========================================
  // EXCLUIR (soft delete)
  // ==========================================
  router.delete('/:id', async (req, res) => {
    try {
      const atual = await buscarAtivo(req.params.id);
      if (!atual) return res.status(404).json({ error: `${rotulo} não encontrado.` });

      if (tipo === 'lote') {
        // Só conta animais reais
        const animais = await prisma.animal.count({
          where: { loteId: atual.id, deletado: false, externo: false },
        });
        if (animais > 0) {
          throw new ErroValidacao(`Retire os ${animais} animais antes de excluir, ou encerre.`);
        }
      } else {
        const lotes = await prisma.lote.count({ where: { cicloId: atual.id, deletado: false } });
        if (lotes > 0) {
          throw new ErroValidacao(`Retire os ${lotes} lotes antes de excluir, ou encerre.`);
        }
      }

      await tabela.update({
        where: { id: atual.id },
        data: { deletado: true, deletadoEm: new Date() },
      });
      res.status(204).send();
    } catch (error) {
      responderErro(res, error);
    }
  });

  return router;
}