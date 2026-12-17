// ==========================================
// CADEIAS: o que pode entrar no custo de cada produto do negócio
// ==========================================
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { RATEIOS } from '../custos/rateio';
import { ErroValidacao } from './validacao';

const CLASSES = ['INSUMO', 'PRODUCAO_PROPRIA', 'MAO_DE_OBRA', 'MAQUINA', 'SERVICO'];

type Item = {
  id: string | null;
  nome: string;
  classe: string;
  rateioPadrao: string;
  cadeiaOrigemId: string | null;
};

function lerNome(valor: unknown, oQue: string): string {
  const nome = String(valor || '').trim().toUpperCase();
  if (!nome) throw new ErroValidacao(`Informe o nome ${oQue}.`);
  return nome;
}

function lerItens(valor: unknown): Item[] {
  if (!Array.isArray(valor)) throw new ErroValidacao('Envie a lista de itens da cadeia.');
  const itens = valor.map((i): Item => {
    const nome = lerNome(i?.nome, 'de cada item');
    const classe = String(i.classe || 'INSUMO');
    const rateioPadrao = String(i.rateioPadrao || 'IGUAL');
    if (!CLASSES.includes(classe)) throw new ErroValidacao(`Tipo inválido em ${nome}.`);
    if (!(RATEIOS as readonly string[]).includes(rateioPadrao)) {
      throw new ErroValidacao(`Rateio inválido em ${nome}.`);
    }
    const cadeiaOrigemId =
      classe === 'PRODUCAO_PROPRIA' ? String(i.cadeiaOrigemId || '') || null : null;
    if (classe === 'PRODUCAO_PROPRIA' && !cadeiaOrigemId) {
      throw new ErroValidacao(`Informe qual cadeia produz ${nome}.`);
    }
    return { id: i.id ? String(i.id) : null, nome, classe, rateioPadrao, cadeiaOrigemId };
  });
  if (new Set(itens.map((i) => i.nome)).size !== itens.length) {
    throw new ErroValidacao('Há itens repetidos na cadeia.');
  }
  return itens;
}

export default function cadeiasRoutes(prisma: PrismaClient) {
  const router = Router();

  const responderErro = (res: any, error: unknown) => {
    if (error instanceof ErroValidacao) return res.status(400).json({ error: error.message });
    console.error('Erro em cadeias:', error);
    return res.status(500).json({ error: 'Erro ao processar cadeia.' });
  };

  const incluirItens = {
    itens: {
      where: { deletado: false },
      orderBy: { nome: 'asc' as const },
      include: { cadeiaOrigem: { select: { id: true, nome: true } } },
    },
  };

  const exigirNomeLivre = async (nome: string, ignorarId?: string) => {
    const repetida = await prisma.cadeia.findFirst({
      where: { nome, deletado: false, id: ignorarId ? { not: ignorarId } : undefined },
    });
    if (repetida) throw new ErroValidacao(`Já existe uma cadeia com o nome ${nome}.`);
  };

  const validarOrigens = async (itens: Item[], cadeiaId?: string) => {
    const ids = [...new Set(itens.flatMap((i) => i.cadeiaOrigemId ?? []))];
    if (cadeiaId && ids.includes(cadeiaId)) {
      throw new ErroValidacao('Uma cadeia não pode ser insumo dela mesma.');
    }
    const existentes = await prisma.cadeia.count({ where: { id: { in: ids }, deletado: false } });
    if (existentes !== ids.length) throw new ErroValidacao('Cadeia de origem não encontrada.');
  };

  router.get('/', async (req, res) => {
    try {
      res.json(
        await prisma.cadeia.findMany({
          where: { deletado: false },
          include: incluirItens,
          orderBy: { nome: 'asc' },
        })
      );
    } catch (error) {
      responderErro(res, error);
    }
  });

  // especieId vazio = cadeia de lavoura
  router.post('/', async (req, res) => {
    try {
      const nome = lerNome(req.body.nome, 'do produto');
      const itens = lerItens(req.body.itens ?? []);
      const especieId = req.body.especieId ? String(req.body.especieId).toUpperCase() : null;
      if (especieId) {
        const especie = await prisma.especie.findUnique({ where: { id: especieId } });
        if (!especie || especie.deletado) throw new ErroValidacao('Espécie inválida.');
      }
      await exigirNomeLivre(nome);
      await validarOrigens(itens);

      const cadeia = await prisma.cadeia.create({
        data: { nome, especieId, itens: { create: itens.map(({ id, ...i }) => i) } },
        include: incluirItens,
      });
      res.status(201).json(cadeia);
    } catch (error) {
      responderErro(res, error);
    }
  });

  // Recebe a lista completa de itens. Os que saírem deixam de ser oferecidos,
  // mas continuam nas despesas já lançadas. A espécie não muda.
  router.put('/:id', async (req, res) => {
    try {
      const atual = await prisma.cadeia.findUnique({
        where: { id: req.params.id },
        include: incluirItens,
      });
      if (!atual || atual.deletado) {
        return res.status(404).json({ error: 'Cadeia não encontrada.' });
      }
      const nome = lerNome(req.body.nome, 'do produto');
      const itens = lerItens(req.body.itens);
      await exigirNomeLivre(nome, atual.id);
      await validarOrigens(itens, atual.id);

      const idsAtuais = new Set(atual.itens.map((i) => i.id));
      if (itens.some((i) => i.id && !idsAtuais.has(i.id))) {
        throw new ErroValidacao('Há itens que não pertencem a esta cadeia. Recarregue a página.');
      }

      const cadeia = await prisma.$transaction(async (tx) => {
        await tx.itemCadeia.updateMany({
          where: { cadeiaId: atual.id, deletado: false, id: { notIn: itens.flatMap((i) => i.id ?? []) } },
          data: { deletado: true, deletadoEm: new Date() },
        });
        for (const { id, ...dados } of itens) {
          if (id) await tx.itemCadeia.update({ where: { id }, data: dados });
          else await tx.itemCadeia.create({ data: { ...dados, cadeiaId: atual.id } });
        }
        return tx.cadeia.update({ where: { id: atual.id }, data: { nome }, include: incluirItens });
      });
      res.json(cadeia);
    } catch (error) {
      responderErro(res, error);
    }
  });

  router.delete('/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const despesas = await prisma.despesa.count({
        where: { deletado: false, parcelas: { some: { cadeiaId: id } } },
      });
      if (despesas > 0) {
        throw new ErroValidacao(`Não é possível excluir: há ${despesas} despesa(s) nesta cadeia.`);
      }
      const usos = await prisma.itemCadeia.findMany({
        where: { cadeiaOrigemId: id, deletado: false, cadeia: { deletado: false } },
        include: { cadeia: { select: { nome: true } } },
      });
      if (usos.length > 0) {
        const nomes = [...new Set(usos.map((u) => u.cadeia.nome))].join(', ');
        throw new ErroValidacao(`Não é possível excluir: ela abastece ${nomes}.`);
      }
      const { count } = await prisma.cadeia.updateMany({
        where: { id, deletado: false },
        data: { deletado: true, deletadoEm: new Date() },
      });
      if (count === 0) return res.status(404).json({ error: 'Cadeia não encontrada.' });
      res.status(204).send();
    } catch (error) {
      responderErro(res, error);
    }
  });

  return router;
}
