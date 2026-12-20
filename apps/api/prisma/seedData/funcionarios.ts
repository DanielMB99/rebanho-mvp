// ==========================================
// FUNCIONÁRIOS + PAGAMENTOS
// - ~8 funcionários com cargo, CPF, telefone, salário e status.
// - Pagamentos em 1 a 3 competências por funcionário.
// - Cada pagamento gera:
//   * Despesa (origem='FOLHA')
//   * ParcelaCusto única (gasto geral: cadeiaId/itemId/animalId null)
//   * PagamentoFuncionario (com despesaId único)
// - Regra: no máximo 1 pagamento por funcionário/competência.
// - CPF e telefone vêm do utils.ts (determinísticos).
// - Idempotente: apaga pagamentos e despesas FOLHA antes de criar.
// - Determinístico (utils.ts com semente fixa).
// ==========================================
import { cpfAleatorio, telefoneAleatorio, escolher, randFloat, randInt, d, money, somarMeses } from './utils';

// ==========================================
// TIPOS
// ==========================================
type FuncionarioSeed = {
  nome: string;
  cargo: string;
  salario: number;
  status?: string;
  // Quantas competências pagar (1 a 3)
  qtdPagamentos: number;
  // Se true, gera encargos/benefícios/outros no pagamento
  comEncargos?: boolean;
};

// ==========================================
// LISTA DE FUNCIONÁRIOS (~8)
// ==========================================
const funcionarios: FuncionarioSeed[] = [
  { nome: 'JOÃO CARLOS PEREIRA', cargo: 'GERENTE', salario: 6500, qtdPagamentos: 3, comEncargos: true },
  { nome: 'MARIA APARECIDA SILVA', cargo: 'VETERINÁRIA', salario: 5800, qtdPagamentos: 3, comEncargos: true },
  { nome: 'ANTÔNIO FERREIRA LIMA', cargo: 'OPERADOR DE MÁQUINAS', salario: 3200, qtdPagamentos: 3, comEncargos: true },
  { nome: 'JOSÉ RICARDO SOUZA', cargo: 'TRABALHADOR RURAL', salario: 2400, qtdPagamentos: 2, comEncargos: true },
  { nome: 'FRANCISCO ALVES NETO', cargo: 'TRABALHADOR RURAL', salario: 2400, qtdPagamentos: 2, comEncargos: true },
  { nome: 'ANA PAULA RODRIGUES', cargo: 'AUXILIAR ADMINISTRATIVO', salario: 2800, qtdPagamentos: 2, comEncargos: true },
  { nome: 'CARLOS EDUARDO MARTINS', cargo: 'TRATORISTA', salario: 3100, qtdPagamentos: 1, comEncargos: false },
  { nome: 'PATRÍCIA GOMES OLIVEIRA', cargo: 'AUXILIAR DE LIMPEZA', salario: 1900, qtdPagamentos: 1, comEncargos: false },
];

// ==========================================
// CONSTANTES
// ==========================================
const DATA_BASE = d('2026-12-01');

// ==========================================
// CRIAÇÃO DOS FUNCIONÁRIOS E PAGAMENTOS
// ==========================================
export async function criarFuncionarios(prisma: any) {
  // --------------------------------------------------
  // 0) Idempotência: apaga pagamentos e despesas FOLHA
  //    (parcelas caem em cascade via despesaId)
  // --------------------------------------------------
  await prisma.pagamentoFuncionario.deleteMany({});
  await prisma.despesa.deleteMany({ where: { origem: 'FOLHA' } });

  // --------------------------------------------------
  // 1) Cria/atualiza funcionários
  // --------------------------------------------------
  const criados: { id: string; seed: FuncionarioSeed }[] = [];

  for (const f of funcionarios) {
    // Já existe por nome (não deletado)? usa o existente
    let func = await prisma.funcionario.findFirst({
      where: { nome: f.nome, deletado: false },
      select: { id: true },
    });

    if (!func) {
      // Gera CPF e telefone determinísticos
      const cpf = cpfAleatorio();
      const telefone = telefoneAleatorio();

      func = await prisma.funcionario.create({
        data: {
          nome: f.nome,
          cargo: f.cargo,
          cpf,
          telefone,
          salario: money(f.salario),
          status: f.status ?? 'ATIVO',
        },
        select: { id: true },
      });
    }

    criados.push({ id: func.id, seed: f });
  }

  // --------------------------------------------------
  // 2) Cria os pagamentos (1 a 3 competências por funcionário)
  // --------------------------------------------------
  let pagamentosCriados = 0;

  for (const { id: funcionarioId, seed } of criados) {
    // Competências: os últimos N meses antes de DATA_BASE
    // Ex.: qtdPagamentos=3 => 2026-10, 2026-11, 2026-12 (competência = 1º dia do mês)
    for (let i = 0; i < seed.qtdPagamentos; i++) {
      const competencia = somarMeses(DATA_BASE, -i);
      // Normaliza para o 1º dia do mês (competência)
      const comp = new Date(Date.UTC(competencia.getUTCFullYear(), competencia.getUTCMonth(), 1));

      // Valores do pagamento
      const salario = seed.salario;
      const encargos = seed.comEncargos ? parseFloat((salario * randFloat(0.28, 0.36, 2)).toFixed(2)) : 0;
      const beneficios = seed.comEncargos ? randFloat(150, 450, 2) : 0;
      const outros = seed.comEncargos ? randFloat(0, 200, 2) : 0;
      const total = parseFloat((salario + encargos + beneficios + outros).toFixed(2));

      // Data do pagamento: 5º dia do mês seguinte à competência
      const dataPagamento = new Date(Date.UTC(comp.getUTCFullYear(), comp.getUTCMonth() + 1, 5));

      await prisma.$transaction(async (db: any) => {
        // 1) Despesa (origem='FOLHA')
        const despesa = await db.despesa.create({
          data: {
            descricao: `FOLHA — ${seed.nome} (${comp.getUTCFullYear()}-${String(comp.getUTCMonth() + 1).padStart(2, '0')})`,
            data: dataPagamento,
            valor: money(total),
            origem: 'FOLHA',
          },
        });

        // 2) ParcelaCusto única (gasto geral: sem cadeia/item/animal)
        await db.parcelaCusto.create({
          data: {
            despesaId: despesa.id,
            cadeiaId: null,
            itemId: null,
            animalId: null,
            rateio: null,
            valor: money(total),
          },
        });

        // 3) PagamentoFuncionario
        await db.pagamentoFuncionario.create({
          data: {
            funcionarioId,
            competencia: comp,
            salario: money(salario),
            encargos: money(encargos),
            beneficios: money(beneficios),
            outros: money(outros),
            total: money(total),
            despesaId: despesa.id,
          },
        });
      });

      pagamentosCriados++;
    }
  }

  console.log(`✅ Funcionários: ${criados.length} | Pagamentos: ${pagamentosCriados}`);
}