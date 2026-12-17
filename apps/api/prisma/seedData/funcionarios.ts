// ==========================================
// SEED: FUNCIONÁRIOS + PAGAMENTOS
// ==========================================
import { PrismaClient } from '@prisma/client';

const FUNCIONARIOS = [
  { nome: 'João da Silva', cargo: 'Vaqueiro', cpf: '11111111111', telefone: '34999990001', salario: 2800 },
  { nome: 'Maria Souza', cargo: 'Tratorista', cpf: '22222222222', telefone: '34999990002', salario: 3200 },
  { nome: 'Pedro Oliveira', cargo: 'Gerente', cpf: '33333333333', telefone: '34999990003', salario: 5500 },
  { nome: 'Ana Costa', cargo: 'Veterinária', cpf: '44444444444', telefone: '34999990004', salario: 7000 },
  { nome: 'Carlos Lima', cargo: 'Auxiliar de Limpeza', cpf: '55555555555', telefone: '34999990005', salario: 2200 },
];

export async function seedFuncionarios(prisma: PrismaClient) {
  console.log('🌱 Seed: Funcionários...');

  for (const f of FUNCIONARIOS) {
    const existente = await prisma.funcionario.findUnique({ where: { cpf: f.cpf } });
    if (existente) continue;

    const funcionario = await prisma.funcionario.create({
      data: {
        nome: f.nome,
        cargo: f.cargo,
        cpf: f.cpf,
        telefone: f.telefone,
        salario: f.salario,
      },
    });

    // Pagamento do mês atual com rateio para SETOR/FAZENDA
    const competencia = new Date().toISOString().slice(0, 7); // "2026-12"
    await prisma.pagamentoFuncionario.create({
      data: {
        funcionarioId: funcionario.id,
        competencia,
        salario: f.salario,
        encargos: f.salario * 0.32,
        beneficios: 300,
        outros: 0,
        valorTotal: f.salario * 1.32 + 300,
        destinoTipo: 'SETOR',
        destinoId: 'FAZENDA',
        rateio: 'IGUAL',
      },
    });
  }

  console.log('✅ Seed: Funcionários + pagamentos.');
}