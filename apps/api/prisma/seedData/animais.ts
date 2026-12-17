// ==========================================
// CRIAÇÃO DE ANIMAIS (RANDOMIZADOS + ESPECIAL 0717)
// ==========================================
import { randFloat, escolher, dataNascimentoAleatoria } from './utils';

// Situações possíveis dos animais (situação -> status automático)
const situacoesAnimais = [
  { situacao: 'SAUDÁVEL', status: 'ATIVO' },
  { situacao: 'SAUDÁVEL', status: 'ATIVO' },
  { situacao: 'SAUDÁVEL', status: 'ATIVO' },
  { situacao: 'SAUDÁVEL', status: 'ATIVO' },
  { situacao: 'SAUDÁVEL', status: 'ATIVO' },
  { situacao: 'EM TRATAMENTO', status: 'BLOQUEADO' },
  { situacao: 'EM QUARENTENA', status: 'BLOQUEADO' },
  { situacao: 'VENDIDO', status: 'INATIVO' },
  { situacao: 'MORTO', status: 'INATIVO' },
  { situacao: 'TRANSFERIDO', status: 'INATIVO' },
];

// Escolhe um pasto compatível com a situação do animal
function escolherPasto(pastosAtivos: any[], especieId: string, situacao: string) {
  const compat = pastosAtivos.filter((p) => {
    if (!p.especies.includes(especieId)) return false;
    if (situacao === 'EM QUARENTENA') return p.finalidade === 'QUARENTENA' || p.finalidade === 'ISOLAMENTO';
    if (situacao === 'EM TRATAMENTO') return p.finalidade === 'TRATAMENTO' || p.finalidade === 'ISOLAMENTO';
    return p.finalidade === 'ATIVO';
  });
  return compat.length > 0 ? escolher(compat).id : null;
}

export async function criarAnimais(prisma: any, especies: any[], pastosBase: any[]) {
  const pastosAtivos = pastosBase.filter((p) => p.status === 'ATIVO');

  for (const esp of especies) {
    console.log(`🐄 Criando animais de ${esp.nome}...`);

    for (let i = 1; i <= esp.qtdAnimais; i++) {
      const nome = esp.nomes[(i - 1) % esp.nomes.length];
      const brinco = `${esp.prefixoBrinco}${String(i).padStart(3, '0')}`;
      const raca = escolher(esp.racas);

      // BRU é exclusiva do animal 0717: remove da lista de sorteio para os demais bovinos
      const categoriasDisponiveis =
        esp.id === 'BOVINO'
          ? esp.categorias.filter((c: string) => c !== 'BRU')
          : esp.categorias;
      const categoria = escolher(categoriasDisponiveis);

      const situacaoObj = escolher(situacoesAnimais);
      const isInativo = situacaoObj.status === 'INATIVO';

      const peso = randFloat(esp.pesoMin, esp.pesoMax, 1);

      const pasto = isInativo
        ? null
        : escolherPasto(pastosAtivos, esp.id, situacaoObj.situacao);

      await prisma.animal.upsert({
        where: { identificacao: brinco },
        update: {},
        create: {
          identificacao: brinco,
          nome: nome.toUpperCase(),
          sexo: escolher(['MACHO', 'FEMEA']),
          peso,
          especieId: esp.id,
          racaId: `${esp.id}_${raca}`,
          categoriaId: `${esp.id}_${categoria}`,
          pastoId: pasto,
          situacao: situacaoObj.situacao,
          status: situacaoObj.status,
          dataNascimento: dataNascimentoAleatoria(),
          origem: escolher(['NASCIDO NA FAZENDA', 'COMPRADO']),
          origemVendedor: null,
        },
      });
    }
  }

  // ==========================================
  // ANIMAL ESPECIAL DE TESTE: 0717 / LULU
  // Dados fixos conforme a tela de detalhes.
  // Categoria BRU é exclusiva deste animal.
  // ==========================================
  await prisma.animal.upsert({
    where: { identificacao: '0717' },
    update: {
      nome: 'LULU',
      sexo: 'FEMEA',
      peso: 50,
      especieId: 'BOVINO',
      racaId: 'BOVINO_GIR',
      categoriaId: 'BOVINO_BRU',
      pastoId: 'PASTO CENTRAL',
      situacao: 'SAUDÁVEL',
      status: 'ATIVO',
      dataNascimento: new Date(2026, 2, 6),
      origem: 'NASCIDO NA FAZENDA',
      origemVendedor: null,
      paiBrinco: null,
      maeBrinco: null,
    },
    create: {
      identificacao: '0717',
      nome: 'LULU',
      sexo: 'FEMEA',
      peso: 50,
      especieId: 'BOVINO',
      racaId: 'BOVINO_GIR',
      categoriaId: 'BOVINO_BRU',
      pastoId: 'PASTO CENTRAL',
      situacao: 'SAUDÁVEL',
      status: 'ATIVO',
      dataNascimento: new Date(2026, 2, 6),
      origem: 'NASCIDO NA FAZENDA',
      origemVendedor: null,
    },
  });

  console.log('✅ Animais criados com sucesso (0717 fixo + exemplos).');
}