// ==========================================
// LOTES E CICLOS
// As duas entidades têm os mesmos campos e regras; muda só a tabela
// e a coluna do animal que aponta para ela.
// ==========================================
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { ErroValidacao, lerData } from './validacao';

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
  return { nome, descricao: String(corpo.descricao || '').trim() || null, inicio, fim };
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

  // Lista com o total de cabeças de cada um
  router.get('/', async (req, res) => {
    try {
      const { especie, abertos } = req.query;
      const itens = await tabela.findMany({
        where: {
          deletado: false,
          especieId: especie ? String(especie).toUpperCase() : undefined,
          fim: abertos === 'true' ? null : undefined,
        },
        include: {
          animais: {
            where: { deletado: false },
            select: { id: true, quantidade: true },
          },
        },
        orderBy: [{ inicio: 'desc' }, { nome: 'asc' }],
      });
      res.json(
        itens.map(({ animais, ...item }: any) => ({
          ...item,
          animaisIds: animais.map((a: any) => a.id),
          cabecas: animais.reduce((acc: number, a: any) => acc + a.quantidade, 0),
        }))
      );
    } catch (error) {
      responderErro(res, error);
    }
  });

  router.post('/', async (req, res) => {
    try {
      const campos = lerCampos(req.body);
      const especieId = String(req.body.especieId || '').toUpperCase();
      const especie = await prisma.especie.findUnique({ where: { id: especieId } });
      if (!especie || especie.deletado) throw new ErroValidacao('Espécie inválida.');

      await exigirNomeLivre(campos.nome, especieId);
      res.status(201).json(await tabela.create({ data: { ...campos, especieId } }));
    } catch (error) {
      responderErro(res, error);
    }
  });

  router.put('/:id', async (req, res) => {
    try {
      const atual = await buscarAtivo(req.params.id);
      if (!atual) return res.status(404).json({ error: `${rotulo} não encontrado.` });

      const campos = lerCampos(req.body);
      await exigirNomeLivre(campos.nome, atual.especieId, atual.id);
      res.json(await tabela.update({ where: { id: atual.id }, data: campos }));
    } catch (error) {
      responderErro(res, error);
    }
  });

  // Define exatamente quais animais fazem parte. Quem vier de outro é transferido.
  router.put('/:id/animais', async (req, res) => {
    try {
      const atual = await buscarAtivo(req.params.id);
      if (!atual) return res.status(404).json({ error: `${rotulo} não encontrado.` });
      if (atual.fim) throw new ErroValidacao(`${rotulo} encerrado não pode ter os animais alterados.`);

      const { animaisIds } = req.body;
      if (!Array.isArray(animaisIds)) throw new ErroValidacao('Envie { animaisIds: [...] }.');
      const ids = [...new Set(animaisIds.map(String))];

      const validos = await prisma.animal.count({
        where: { id: { in: ids }, especieId: atual.especieId, deletado: false },
      });
      if (validos !== ids.length) {
        throw new ErroValidacao('Há animais inexistentes ou de outra espécie na seleção.');
      }

      await prisma.$transaction([
        prisma.animal.updateMany({
          where: { [coluna]: atual.id, deletado: false, id: { notIn: ids } } as any,
          data: { [coluna]: null },
        }),
        prisma.animal.updateMany({
          where: { id: { in: ids } },
          data: { [coluna]: atual.id },
        }),
      ]);
      res.json({ message: `${rotulo} atualizado.` });
    } catch (error) {
      responderErro(res, error);
    }
  });

  router.delete('/:id', async (req, res) => {
    try {
      const atual = await buscarAtivo(req.params.id);
      if (!atual) return res.status(404).json({ error: `${rotulo} não encontrado.` });

      const animais = await prisma.animal.count({
        where: { [coluna]: atual.id, deletado: false } as any,
      });
      if (animais > 0) {
        throw new ErroValidacao(`Retire os ${animais} animais antes de excluir, ou encerre.`);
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
