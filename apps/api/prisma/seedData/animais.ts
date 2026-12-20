// ==========================================
// CRIAÇÃO DE ANIMAIS (RANDOMIZADOS + ESPECIAL)
// - Individuais: BOVINO ~120, SUINO ~80, CAPRINO ~60,
//   OVINO ~60, EQUINO ~25, BUBALINOS ~30 (via especies[].qtdAnimais).
// - Genealogia por brinco: pai/mãe escolhidos entre animais já
//   criados da mesma espécie (paiBrinco/maeBrinco).
// - Pesagens históricas: 1 a 3 pesagens por animal (não só a última).
// - valorAgregado em alguns animais (ex.: reprodutores/matrizes).
// - dadosExtras em alguns animais (ex.: observação de manejo).
// - BRU exclusiva do 0717/LULU (filtro `c !== 'BRU'`).
// - 0717/LULU preservado: BOVINO, GIR, BRU, ALTO DA SERRA,
//   150 kg, nascimento 06/03/2026, SAUDÁVEL/ATIVO,
//   + pai/mãe externos (brincos que o externos.ts vai criar)
//   + 3 pesagens + 1 aplicação sanitária (feita no sanidade.ts).
// - Determinístico (utils.ts com semente fixa).
// ==========================================
import {
  randFloat,
  escolher,
  escolherVarios,
  dataNascimentoAleatoria,
  somarDias,
  d,
} from './utils';

// ==========================================
// CONSTANTES DE APOIO
// ==========================================

// Data-base das pesagens (fim do período de seed)
const DATA_PESAGEM = new Date('2026-12-01');

// Situações possíveis e o status automático correspondente.
// A regra é a mesma de regras.ts: SAUDÁVEL=ATIVO;
// EM TRATAMENTO/EM QUARENTENA=BLOQUEADO; resto=INATIVO.
const situacoesAnimais = [
  { situacao: 'SAUDÁVEL', status: 'ATIVO' },
  { situacao: 'SAUDÁVEL', status: 'ATIVO' },
  { situacao: 'SAUDÁVEL', status: 'ATIVO' },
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

// Categorias que só existem para um sexo; nas demais o sexo é sorteado.
const SEXO_POR_CATEGORIA: Record<string, string> = {
  MATRIZ: 'FEMEA',
  POSTURA: 'FEMEA',
  TOURO: 'MACHO',
  REPRODUTOR: 'MACHO',
  'CACHAÇO': 'MACHO',
  'GARANHÃO': 'MACHO',
};

// Brincos dos pais/mães externos do 0717/LULU.
// O externos.ts cria esses animais com externo=true.
const PAI_0717 = 'X9001';
const MAE_0717 = 'X9002';

// ==========================================
// ESCOLHA DE PASTO COMPATÍVEL
// - Pasto BLOQUEADO nunca recebe.
// - EM PRODUCAO só SAUDÁVEL.
// - QUARENTENA só EM QUARENTENA.
// - TRATAMENTO só EM TRATAMENTO.
// - ISOLAMENTO recebe EM QUARENTENA ou EM TRATAMENTO.
// ==========================================
function escolherPasto(pastosAtivos: any[], especieId: string, situacao: string) {
  const compat = pastosAtivos.filter((p) => {
    if (!p.especies.includes(especieId)) return false;

    // Pasto BLOQUEADO não recebe animal
    if (p.status === 'BLOQUEADO') return false;

    const fin = String(p.finalidade || 'EM PRODUCAO').toUpperCase();

    if (situacao === 'EM QUARENTENA') {
      return fin === 'QUARENTENA' || fin === 'ISOLAMENTO';
    }
    if (situacao === 'EM TRATAMENTO') {
      return fin === 'TRATAMENTO' || fin === 'ISOLAMENTO';
    }
    // SAUDÁVEL (e demais situações ativas) só em pasto comum
    return fin === 'EM PRODUCAO';
  });

  return compat.length > 0 ? escolher(compat).id : null;
}

// ==========================================
// GERAÇÃO DE PESAGENS HISTÓRICAS
// Cria 1 a 3 pesagens entre o nascimento (ou 2024) e a data-base.
// A última pesagem é sempre o peso atual do animal.
// ==========================================
function gerarPesagens(pesoAtual: number, nascimento: Date) {
  // Quantidade de pesagens históricas (1 a 3)
  const qtd = escolher([1, 2, 3]);

  // Peso médio de ganho: começa em ~60% do peso atual e sobe até o atual
  const pesoInicial = Math.max(1, parseFloat((pesoAtual * 0.6).toFixed(1)));

  // Data de início: nascimento + 30 dias (para não pesar recém-nascido)
  const inicio = somarDias(nascimento, 30);

  // Se o início for depois da data-base, usa a própria data-base
  const baseFinal = inicio.getTime() > DATA_PESAGEM.getTime() ? DATA_PESAGEM : DATA_PESAGEM;
  const baseInicial = inicio.getTime() > DATA_PESAGEM.getTime() ? DATA_PESAGEM : inicio;

  const pesagens: { data: Date; peso: number }[] = [];

  if (qtd === 1) {
    // Só a pesagem atual
    pesagens.push({ data: baseFinal, peso: pesoAtual });
    return pesagens;
  }

  // Divide o intervalo em (qtd - 1) passos + a pesagem final
  const passos = qtd - 1;
  for (let i = 0; i < passos; i++) {
    const fracao = i / passos; // 0 .. <1
    const t = baseInicial.getTime() + fracao * (baseFinal.getTime() - baseInicial.getTime());
    const peso = parseFloat((pesoInicial + fracao * (pesoAtual - pesoInicial)).toFixed(1));
    pesagens.push({ data: new Date(t), peso });
  }

  // Pesagem final = peso atual
  pesagens.push({ data: baseFinal, peso: pesoAtual });

  return pesagens;
}

// ==========================================
// CRIAÇÃO DOS ANIMAIS INDIVIDUAIS
// ==========================================
export async function criarAnimais(prisma: any, especies: any[], pastosBase: any[]) {
  const pastosAtivos = pastosBase.filter((p) => p.status === 'ATIVO');

  for (const esp of especies.filter((e) => e.qtdAnimais > 0)) {
    console.log(`🐄 Criando animais de ${esp.nome}...`);

    // Brincos já criados desta espécie (para escolher pai/mãe)
    const brincosCriados: { brinco: string; sexo: string }[] = [];

    for (let i = 1; i <= esp.qtdAnimais; i++) {
      const nome = esp.nomes[(i - 1) % esp.nomes.length];
      const brinco = `${esp.prefixoBrinco}${String(i).padStart(3, '0')}`;
      const raca = escolher(esp.racas);

      // BRU é exclusiva do animal 0717
      const categoria = escolher<string>(
        esp.categorias
          .map((c: any) => (typeof c === 'string' ? c : c.nome))
          .filter((c: string) => c !== 'BRU')
      );

      const situacaoObj = escolher(situacoesAnimais);
      const isInativo = situacaoObj.status === 'INATIVO';

      const peso = randFloat(esp.pesoMin, esp.pesoMax, 1);

      const pasto = isInativo
        ? null
        : escolherPasto(pastosAtivos, esp.id, situacaoObj.situacao);

      const sexo = SEXO_POR_CATEGORIA[categoria] ?? escolher(['MACHO', 'FEMEA']);

      const nascimento = dataNascimentoAleatoria();

      // Genealogia: escolhe pai (MACHO) e mãe (FEMEA) entre os já criados
      const machos = brincosCriados.filter((b) => b.sexo === 'MACHO').map((b) => b.brinco);
      const femeas = brincosCriados.filter((b) => b.sexo === 'FEMEA').map((b) => b.brinco);

      // Só liga pai/mãe se houver candidatos (evita ciclo e auto-ligação)
      const paiBrinco = machos.length > 0 && randFloat(0, 1, 2) < 0.7 ? escolher(machos) : null;
      const maeBrinco = femeas.length > 0 && randFloat(0, 1, 2) < 0.7 ? escolher(femeas) : null;

      // Valor agregado em alguns (reprodutores/matrizes ou ~10% aleatório)
      const ehReprodutor = ['TOURO', 'REPRODUTOR', 'MATRIZ', 'GARANHÃO'].includes(categoria);
      const temValorAgregado = ehReprodutor || randFloat(0, 1, 2) < 0.1;
      const valorAgregado = temValorAgregado
        ? parseFloat((peso * randFloat(8, 18, 2)).toFixed(2))
        : null;
      const motivoValorAgregado = temValorAgregado
        ? ehReprodutor
          ? 'Reprodutor/matriz'
          : 'Potencial genético'
        : null;

      // Dados extras em ~15% dos animais (observação de manejo)
      const temExtras = randFloat(0, 1, 2) < 0.15;
      const dadosExtras = temExtras
        ? { observacaoManejo: escolher(['Docil', 'Agressivo', 'Calmo', 'Ativo']) }
        : null;

      // Pesagens históricas (1 a 3)
      const pesagens = gerarPesagens(peso, nascimento);

      await prisma.animal.upsert({
        where: { identificacao: brinco },
        update: {},
        create: {
          identificacao: brinco,
          nome: nome.toUpperCase(),
          sexo,
          peso,
          dataUltimaPesagem: DATA_PESAGEM,
          pesagens: { create: pesagens },
          registro: esp.registroPadrao ?? 'INDIVIDUAL',
          especieId: esp.id,
          racaId: `${esp.id}_${raca}`,
          categoriaId: `${esp.id}_${categoria}`,
          pastoId: pasto,
          situacao: situacaoObj.situacao,
          status: situacaoObj.status,
          dataNascimento: nascimento,
          origem: escolher(['NASCIDO NA FAZENDA', 'COMPRADO']),
          origemVendedor: null,
          paiBrinco,
          maeBrinco,
          valorAgregado,
          motivoValorAgregado,
          dadosExtras,
        },
      });

      brincosCriados.push({ brinco, sexo });
    }
  }

  // ==========================================
  // ANIMAL ESPECIAL: 0717 / LULU
  // - BOVINO, GIR, BRU, ALTO DA SERRA
  // - 150 kg, nascimento 06/03/2026, SAUDÁVEL/ATIVO
  // - Pai/mãe externos (brincos X9001/X9002 criados no externos.ts)
  // - 3 pesagens históricas + 1 aplicação sanitária (no sanidade.ts)
  // ==========================================
  const nascimento0717 = new Date(2026, 2, 6); // 06/03/2026
  const pesagens0717 = [
    { data: d('2026-04-06'), peso: 45 },
    { data: d('2026-08-15'), peso: 95 },
    { data: d('2026-12-01'), peso: 150 },
  ];

  await prisma.animal.upsert({
    where: { identificacao: '0717' },
    update: {},
    create: {
      identificacao: '0717',
      nome: 'LULU',
      sexo: 'FEMEA',
      peso: 150,
      dataUltimaPesagem: d('2026-12-01'),
      pesagens: { create: pesagens0717 },
      especieId: 'BOVINO',
      racaId: 'BOVINO_GIR',
      categoriaId: 'BOVINO_BRU',
      pastoId: 'ALTO DA SERRA',
      situacao: 'SAUDÁVEL',
      status: 'ATIVO',
      dataNascimento: nascimento0717,
      origem: 'NASCIDO NA FAZENDA',
      origemVendedor: null,
      paiBrinco: PAI_0717,
      maeBrinco: MAE_0717,
      valorAgregado: 2700,
      motivoValorAgregado: 'Matriz BRU (genética)',
    },
  });

  console.log('✅ Animais criados com sucesso.');
}