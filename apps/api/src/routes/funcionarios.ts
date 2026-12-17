// ==========================================
// FUNCIONÁRIOS E PAGAMENTOS (só ADMIN e GERENTE)
// O pagamento gera uma despesa na competência. Sem destino, é gasto geral.
// ==========================================
import { Router } from 'express';
import { Prisma, PrismaClient } from '@prisma/client';
import { detalharParcelas, gravarDespesa, montarParcelas } from '../custos/lancamento';
import { paraCentavos, paraDecimal } from '../custos/rateio';
import { ErroValidacao, lerData, lerDinheiro } from './validacao';

const STATUS = ['ATIVO', 'FERIAS', 'INATIVO'];
const COMPONENTES = {
  salario: 'Salário',
  encargos: 'Encargos',
  beneficios: 'Benefícios',
  outros: 'Outros',
} as const;

const texto = (valor: unknown) => String(valor ?? '').trim().toUpperCase();

class NaoEncontrado extends Error {}

function lerFuncionario(corpo: any) {
  const nome = texto(corpo?.nome);
  if (!nome) throw new ErroValidacao('Informe o nome.');
  const cpf = String(corpo.cpf ?? '').replace(/\D/g, '') || null;
  if (cpf && cpf.length !== 11) throw new ErroValidacao('O CPF deve ter 11 dígitos.');
  const status = texto(corpo.status) || 'ATIVO';
  if (!STATUS.includes(status)) throw new ErroValidacao('Situação inválida.');
  return {
    nome,
    cargo: texto(corpo.cargo) || null,
    cpf,
    telefone: String(corpo.telefone ?? '').trim() || null,
    salario: lerDinheiro(corpo.salario, 'Salário'),
    status,
  };
}

// "2026-11" -> primeiro dia do mês
function lerCompetencia(valor: unknown): Date {
  const mes = String(valor ?? '');
  if (!/^\d{4}-\d{2}$/.test(mes)) throw new ErroValidacao('Competência inválida.');
  return lerData(`${mes}-01`, 'Competência');
}

// Último dia da competência, ou hoje se o mês ainda não acabou
function dataDoCusto(competencia: Date): Date {
  const fim = new Date(
    Date.UTC(competencia.getUTCFullYear(), competencia.getUTCMonth() + 1, 0)
  );
  const hoje = lerData(new Date().toLocaleDateString('sv-SE'), 'Data');
  if (hoje < competencia) return competencia;
  return fim < hoje ? fim : hoje;
}

export default function funcionariosRoutes(prisma: PrismaClient) {
  const router = Router();

  const responderErro = (res: any, error: unknown) => {
    if (error instanceof NaoEncontrado) return res.status(404).json({ error: error.message });
    if (error instanceof ErroValidacao) return res.status(400).json({ error: error.message });
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return res.status(400).json({
        error: 'Este CPF já está cadastrado. Se o funcionário foi excluído, restaure-o na Lixeira.',
      });
    }
    console.error('Erro em funcionários:', error);
    return res.status(500).json({ error: 'Erro ao processar funcionário.' });
  };

  const buscar = async (db: Prisma.TransactionClient, id: string) => {
    const funcionario = await db.funcionario.findFirst({ where: { id, deletado: false } });
    if (!funcionario) throw new NaoEncontrado('Funcionário não encontrado.');
    return funcionario;
  };

  // ?mes=AAAA-MM traz junto o pagamento da competência
  router.get('/', async (req, res) => {
    try {
      const competencia = lerCompetencia(req.query.mes || new Date().toLocaleDateString('sv-SE').slice(0, 7));
      const funcionarios = await prisma.funcionario.findMany({
        where: { deletado: false },
        orderBy: { nome: 'asc' },
        include: { pagamentos: { where: { competencia, deletado: false } } },
      });
      res.json(funcionarios.map(({ pagamentos, ...f }) => ({ ...f, pagamento: pagamentos[0] ?? null })));
    } catch (error) {
      responderErro(res, error);
    }
  });

  router.post('/', async (req, res) => {
    try {
      res.status(201).json(await prisma.funcionario.create({ data: lerFuncionario(req.body) }));
    } catch (error) {
      responderErro(res, error);
    }
  });

  router.put('/:id', async (req, res) => {
    try {
      const { id } = await buscar(prisma, req.params.id);
      res.json(await prisma.funcionario.update({ where: { id }, data: lerFuncionario(req.body) }));
    } catch (error) {
      responderErro(res, error);
    }
  });

  router.delete('/:id', async (req, res) => {
    try {
      const { count } = await prisma.funcionario.updateMany({
        where: { id: req.params.id, deletado: false },
        data: { deletado: true, deletadoEm: new Date() },
      });
      if (count === 0) throw new NaoEncontrado('Funcionário não encontrado.');
      res.status(204).send();
    } catch (error) {
      responderErro(res, error);
    }
  });

  // ==========================================
  // PAGAMENTOS
  // ==========================================
  const calcular = async (db: Prisma.TransactionClient, corpo: any) => {
    const competencia = lerCompetencia(corpo?.competencia);
    const valores = Object.fromEntries(
      Object.entries(COMPONENTES).map(([campo, nome]) => [campo, lerDinheiro(corpo[campo], nome) ?? '0'])
    ) as Record<keyof typeof COMPONENTES, string>;
    const total = Object.values(valores).reduce((acc, v) => acc + paraCentavos(v), 0n);
    if (total === 0n) throw new ErroValidacao('Informe ao menos um valor.');
    return { competencia, valores, total, parcelas: await montarParcelas(db, total, corpo.destinos) };
  };

  router.post('/:id/pagamentos/simular', async (req, res) => {
    try {
      await buscar(prisma, req.params.id);
      const { parcelas } = await calcular(prisma, req.body);
      res.json(await detalharParcelas(prisma, parcelas));
    } catch (error) {
      responderErro(res, error);
    }
  });

  router.post('/:id/pagamentos', async (req, res) => {
    try {
      const pagamento = await prisma.$transaction(async (db) => {
        // Trava a linha: dois cliques não lançam o mesmo mês duas vezes
        await db.$queryRaw`SELECT "id" FROM "Funcionario" WHERE "id" = ${req.params.id} FOR UPDATE`;
        const funcionario = await buscar(db, req.params.id);
        const { competencia, valores, total, parcelas } = await calcular(db, req.body);
        const mes = competencia.toISOString().slice(0, 7).split('-').reverse().join('/');
        const repetido = await db.pagamentoFuncionario.count({
          where: { funcionarioId: funcionario.id, competencia, deletado: false },
        });
        if (repetido) {
          throw new ErroValidacao(`${funcionario.nome} já tem pagamento em ${mes}. Desfaça-o para corrigir.`);
        }
        const despesa = await gravarDespesa(
          db,
          {
            descricao: `PAGAMENTO ${mes} - ${funcionario.nome}`,
            data: dataDoCusto(competencia),
            total,
            origem: 'PAGAMENTO',
          },
          parcelas
        );
        return db.pagamentoFuncionario.create({
          data: {
            funcionarioId: funcionario.id,
            competencia,
            ...valores,
            total: paraDecimal(total),
            despesaId: despesa.id,
          },
        });
      });
      res.status(201).json(pagamento);
    } catch (error) {
      responderErro(res, error);
    }
  });

  router.delete('/:id/pagamentos/:pagamentoId', async (req, res) => {
    try {
      await prisma.$transaction(async (db) => {
        const pagamento = await db.pagamentoFuncionario.findFirst({
          where: { id: req.params.pagamentoId, funcionarioId: req.params.id, deletado: false },
        });
        if (!pagamento) throw new NaoEncontrado('Pagamento não encontrado.');
        const excluido = { deletado: true, deletadoEm: new Date() };
        await db.pagamentoFuncionario.update({ where: { id: pagamento.id }, data: excluido });
        await db.despesa.update({ where: { id: pagamento.despesaId }, data: excluido });
      });
      res.status(204).send();
    } catch (error) {
      responderErro(res, error);
    }
  });

  return router;
}
