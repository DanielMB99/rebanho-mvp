// ==========================================
// IMPORTAÇÕES
// ==========================================
import cron from 'node-cron';
import { PrismaClient } from '@prisma/client';

// ==========================================
// CONFIGURAÇÕES
// ==========================================
const DIAS_RETENCAO_LIXEIRA = 90; // 3 meses

// ==========================================
// LISTA DE ALVOS DA LIMPEZA
// Quando os models de Plantação, Maquinário, Financeiro e
// Funcionários estiverem sendo reconhecidos pelo Prisma Client
// (após prisma generate), basta descomentar as linhas abaixo.
// ==========================================
export function iniciarCronLixeira(prisma: PrismaClient) {
  const alvos: { nome: string; model: any }[] = [
    { nome: 'Animal', model: prisma.animal },
    { nome: 'Pasto', model: prisma.pasto },
    //{ nome: 'Plantacao', model: prisma.plantacao },
    //{ nome: 'Maquinario', model: prisma.maquinario },
    //{ nome: 'LancamentoFinanceiro', model: prisma.lancamentoFinanceiro },
    //{ nome: 'Funcionario', model: prisma.funcionario },
  ];

  // ==========================================
  // FUNÇÃO DE LIMPEZA
  // Apaga permanentemente registros com deletado = true
  // e deletadoEm anterior à data de corte (hoje - 90 dias).
  // ==========================================
  async function limparLixeira() {
    const dataCorte = new Date();
    dataCorte.setDate(dataCorte.getDate() - DIAS_RETENCAO_LIXEIRA);

    console.log(
      `🧹 [Lixeira] Iniciando limpeza (itens excluídos antes de ${dataCorte.toISOString()})...`
    );

    for (const alvo of alvos) {
      try {
        const resultado = await alvo.model.deleteMany({
          where: {
            deletado: true,
            deletadoEm: { lt: dataCorte },
          },
        });

        if (resultado.count > 0) {
          console.log(
            `🧹 [Lixeira] ${alvo.nome}: ${resultado.count} item(ns) removido(s) permanentemente.`
          );
        }
      } catch (error) {
        console.error(`❌ [Lixeira] Erro ao limpar ${alvo.nome}:`, error);
      }
    }

    console.log('🧹 [Lixeira] Limpeza finalizada.');
  }

  // ==========================================
  // AGENDAMENTO (todos os dias às 03:00)
  // ==========================================
  cron.schedule('0 3 * * *', async () => {
    await limparLixeira();
  });

  console.log('⏰ Cron da lixeira agendado para rodar todos os dias às 03:00.');
}

export default iniciarCronLixeira;