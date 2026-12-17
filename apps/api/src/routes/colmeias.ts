// ==========================================
// COLMEIAS: RAINHAS E REVISÕES
// O cadastro da colmeia em si fica em /api/animais (registro COLMEIA).
// ==========================================
import { Router } from 'express';
import { Prisma, PrismaClient } from '@prisma/client';
import { OPCOES, alertasDaColmeia, estadoDaRainha } from '../colmeias/saude';
import { ErroValidacao, lerData } from './validacao';

const dia = (data: Date | null) => (data ? data.toISOString().slice(0, 10) : null);
const texto = (valor: unknown) => String(valor ?? '').trim() || null;

function lerOpcao(valor: unknown, campo: keyof typeof OPCOES, rotulo: string): string {
  const opcao = String(valor ?? '');
  if (!OPCOES[campo].includes(opcao)) throw new ErroValidacao(`${rotulo}: escolha uma das opções.`);
  return opcao;
}

const lerOpcional = (valor: unknown, campo: keyof typeof OPCOES, rotulo: string) =>
  texto(valor) === null ? null : lerOpcao(valor, campo, rotulo);

// Rainha atual, última revisão e o que precisa de atenção
function resumir(colmeia: any) {
  const { rainhas, revisoes, ...dados } = colmeia;
  const rainha = rainhas.find((r: any) => !r.fim) ?? null;
  const revisao = revisoes[0] ?? null;
  const r = rainha && { inicio: dia(rainha.inicio)! };
  const v = revisao && {
    ...revisao,
    data: dia(revisao.data)!,
    proximaRevisao: dia(revisao.proximaRevisao),
  };
  const hoje = new Date().toLocaleDateString('sv-SE');
  return {
    ...dados,
    rainha,
    ultimaRevisao: revisao,
    estadoRainha: estadoDaRainha(r, v),
    // Colmeia vendida, morta ou transferida não pede mais cuidado
    alertas: dados.status === 'INATIVO' ? [] : alertasDaColmeia(r, v, hoje),
  };
}

export default function colmeiasRoutes(prisma: PrismaClient) {
  const router = Router();

  // Trava a colmeia: duas trocas de rainha simultâneas deixariam duas ativas
  async function comColmeia<T>(id: string, acao: (tx: Prisma.TransactionClient) => Promise<T>) {
    return prisma.$transaction(async (tx) => {
      const [colmeia] = await tx.$queryRaw<{ registro: string; deletado: boolean }[]>`
        SELECT "registro", "deletado" FROM "Animal" WHERE "id" = ${id} FOR UPDATE`;
      if (!colmeia || colmeia.deletado || colmeia.registro !== 'COLMEIA') {
        throw new ErroValidacao('Colmeia não encontrada.');
      }
      return acao(tx);
    });
  }

  const tratar = (acao: (req: any, res: any) => Promise<unknown>) => async (req: any, res: any) => {
    try {
      await acao(req, res);
    } catch (error) {
      if (error instanceof ErroValidacao) return res.status(400).json({ error: error.message });
      console.error('Erro em colmeias:', error);
      res.status(500).json({ error: 'Erro ao processar a colmeia.' });
    }
  };

  // ==========================================
  // LEITURA
  // ==========================================
  router.get('/', tratar(async (req, res) => {
    const colmeias = await prisma.animal.findMany({
      where: {
        registro: 'COLMEIA',
        deletado: false,
        ...(req.query.especie ? { especieId: String(req.query.especie).toUpperCase() } : {}),
      },
      include: {
        raca: true,
        pasto: true,
        rainhas: { where: { fim: null } },
        revisoes: { orderBy: { data: 'desc' }, take: 1 },
      },
      orderBy: { identificacao: 'asc' },
    });
    res.json(colmeias.map(resumir));
  }));

  router.get('/:id', tratar(async (req, res) => {
    const colmeia = await prisma.animal.findFirst({
      where: { id: req.params.id, registro: 'COLMEIA', deletado: false },
      include: {
        rainhas: { orderBy: [{ inicio: 'desc' }, { createdAt: 'desc' }] },
        revisoes: { orderBy: { data: 'desc' } },
      },
    });
    if (!colmeia) return res.status(404).json({ error: 'Colmeia não encontrada.' });
    res.json({ ...resumir(colmeia), rainhas: colmeia.rainhas, revisoes: colmeia.revisoes });
  }));

  // ==========================================
  // RAINHAS
  // ==========================================

  // Nova rainha. Se já houver uma, ela é encerrada na mesma data.
  router.post('/:id/rainhas', tratar(async (req, res) => {
    const inicio = lerData(req.body?.inicio, 'Data de introdução');
    const nascimento = req.body?.nascimento ? lerData(req.body.nascimento, 'Data de nascimento') : null;
    if (nascimento && nascimento > inicio) {
      throw new ErroValidacao('A rainha não pode nascer depois de assumir a colmeia.');
    }
    const dados = {
      inicio,
      nascimento,
      origem: lerOpcao(req.body?.origem, 'origem', 'Origem'),
      marcacao: lerOpcional(req.body?.marcacao, 'marcacao', 'Marcação'),
      observacao: texto(req.body?.observacao),
    };

    const rainha = await comColmeia(req.params.id, async (tx) => {
      const ultima = await tx.rainha.findFirst({
        where: { animalId: req.params.id },
        orderBy: [{ inicio: 'desc' }, { createdAt: 'desc' }],
      });
      const limite = ultima && (ultima.fim ?? ultima.inicio);
      if (limite && inicio < limite) {
        throw new ErroValidacao('A data é anterior ao histórico da rainha anterior.');
      }
      if (ultima && !ultima.fim) {
        const motivoFim = lerOpcao(req.body?.motivoTroca, 'motivoFim', 'Motivo da troca');
        await tx.rainha.update({ where: { id: ultima.id }, data: { fim: inicio, motivoFim } });
      }
      return tx.rainha.create({ data: { ...dados, animalId: req.params.id } });
    });
    res.status(201).json(rainha);
  }));

  // A rainha morreu ou sumiu e ainda não há outra
  router.put('/:id/rainhas/:rainhaId/encerrar', tratar(async (req, res) => {
    const fim = lerData(req.body?.fim, 'Data');
    const motivoFim = lerOpcao(req.body?.motivo, 'motivoFim', 'Motivo');
    const rainha = await comColmeia(req.params.id, async (tx) => {
      const atual = await tx.rainha.findFirst({
        where: { id: req.params.rainhaId, animalId: req.params.id, fim: null },
      });
      if (!atual) throw new ErroValidacao('Esta rainha já foi encerrada.');
      if (fim < atual.inicio) throw new ErroValidacao('A data é anterior à entrada da rainha.');
      return tx.rainha.update({ where: { id: atual.id }, data: { fim, motivoFim } });
    });
    res.json(rainha);
  }));

  // Desfaz um lançamento errado. Só a mais recente, para não furar o histórico;
  // se ela tinha substituído outra, a anterior volta a ser a atual.
  router.delete('/:id/rainhas/:rainhaId', tratar(async (req, res) => {
    await comColmeia(req.params.id, async (tx) => {
      const [ultima, anterior] = await tx.rainha.findMany({
        where: { animalId: req.params.id },
        orderBy: [{ inicio: 'desc' }, { createdAt: 'desc' }],
        take: 2,
      });
      if (ultima?.id !== req.params.rainhaId) {
        throw new ErroValidacao('Só é possível excluir a rainha mais recente.');
      }
      await tx.rainha.delete({ where: { id: ultima.id } });
      if (anterior?.fim && anterior.fim.getTime() === ultima.inicio.getTime()) {
        await tx.rainha.update({ where: { id: anterior.id }, data: { fim: null, motivoFim: null } });
      }
    });
    res.status(204).send();
  }));

  // ==========================================
  // REVISÕES
  // Uma por dia: repetir a data corrige a revisão daquele dia.
  // ==========================================
  router.post('/:id/revisoes', tratar(async (req, res) => {
    const corpo = req.body ?? {};
    const data = lerData(corpo.data, 'Data da revisão');
    const proximaRevisao = corpo.proximaRevisao
      ? lerData(corpo.proximaRevisao, 'Data da próxima revisão', true)
      : null;
    if (proximaRevisao && proximaRevisao <= data) {
      throw new ErroValidacao('A próxima revisão precisa ser depois desta.');
    }
    if (corpo.problemas !== undefined && !Array.isArray(corpo.problemas)) {
      throw new ErroValidacao('Problemas: envie uma lista.');
    }
    const rainha = lerOpcao(corpo.rainha, 'rainha', 'Rainha');
    const dados = {
      rainha,
      // Só dá para avaliar a rainha que foi vista
      saudeRainha:
        rainha === 'VISTA' ? lerOpcional(corpo.saudeRainha, 'saudeRainha', 'Saúde da rainha') : null,
      postura: lerOpcao(corpo.postura, 'postura', 'Postura'),
      saudeColmeia: lerOpcao(corpo.saudeColmeia, 'saudeColmeia', 'Saúde da colmeia'),
      forca: lerOpcao(corpo.forca, 'forca', 'Força da colônia'),
      reservas: lerOpcao(corpo.reservas, 'reservas', 'Reservas de alimento'),
      problemas: [...new Set<string>((corpo.problemas ?? []).map((p: unknown) => lerOpcao(p, 'problemas', 'Problemas')))],
      tratamento: texto(corpo.tratamento),
      observacao: texto(corpo.observacao),
      proximaRevisao,
    };
    if (rainha === 'SO_POSTURA' && dados.postura === 'AUSENTE') {
      throw new ErroValidacao('Sem postura e sem ver a rainha, marque a rainha como não encontrada.');
    }
    const revisao = await comColmeia(req.params.id, (tx) =>
      tx.revisaoColmeia.upsert({
        where: { animalId_data: { animalId: req.params.id, data } },
        update: dados,
        create: { ...dados, animalId: req.params.id, data },
      })
    );
    res.status(201).json(revisao);
  }));

  router.delete('/:id/revisoes/:revisaoId', tratar(async (req, res) => {
    const { count } = await prisma.revisaoColmeia.deleteMany({
      where: { id: req.params.revisaoId, animalId: req.params.id },
    });
    if (count === 0) return res.status(404).json({ error: 'Revisão não encontrada.' });
    res.status(204).send();
  }));

  return router;
}
