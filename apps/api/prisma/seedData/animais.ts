// ==========================================
// CRIAÇÃO DE ANIMAIS (RANDOMIZADOS + ESPECIAL)
// ==========================================
import { randFloat, escolher, dataNascimentoAleatoria } from './utils';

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

const DATA_PESAGEM = new Date('2026-12-01');

// Categorias que só existem para um sexo; nas demais o sexo é sorteado
const SEXO_POR_CATEGORIA: Record<string, string> = {
  MATRIZ: 'FEMEA',
  POSTURA: 'FEMEA',
  TOURO: 'MACHO',
  REPRODUTOR: 'MACHO',
  'CACHAÇO': 'MACHO',
  'GARANHÃO': 'MACHO',
};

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

  for (const esp of especies.filter((e) => e.qtdAnimais > 0)) {
    console.log(`🐄 Criando animais de ${esp.nome}...`);

    for (let i = 1; i <= esp.qtdAnimais; i++) {
      const nome = esp.nomes[(i - 1) % esp.nomes.length];
      const brinco = `${esp.prefixoBrinco}${String(i).padStart(3, '0')}`;
      const raca = escolher(esp.racas);
      // BRU é exclusiva do animal 0717
      const categoria = escolher<string>(esp.categorias.filter((c: string) => c !== 'BRU'));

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
          sexo: SEXO_POR_CATEGORIA[categoria] ?? escolher(['MACHO', 'FEMEA']),
          peso,
          dataUltimaPesagem: DATA_PESAGEM,
          pesagens: { create: { data: DATA_PESAGEM, peso } },
          registro: esp.registroPadrao ?? 'INDIVIDUAL',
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

  // Animal especial: 0717 / LULU
  await prisma.animal.upsert({
    where: { identificacao: '0717' },
    update: {},
    create: {
      identificacao: '0717',
      nome: 'LULU',
      sexo: 'FEMEA',
      peso: 150,
      dataUltimaPesagem: DATA_PESAGEM,
      pesagens: { create: { data: DATA_PESAGEM, peso: 150 } },
      especieId: 'BOVINO',
      racaId: 'BOVINO_GIR',
      categoriaId: 'BOVINO_BRU',
      pastoId: 'ALTO DA SERRA',
      situacao: 'SAUDÁVEL',
      status: 'ATIVO',
      dataNascimento: new Date(2026, 2, 6),
      origem: 'NASCIDO NA FAZENDA',
      origemVendedor: null,
    },
  });
 // console.log('✅ Animal especial 0717 / LULU criado.');
  console.log('✅ Animais criados com sucesso.');
}