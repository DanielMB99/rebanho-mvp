// ==========================================
// COLMEIAS DE DEMONSTRAÇÃO: cada uma com a sua rainha e revisões
// - ~30 colmeias: 20 APIS MELLIFERA + 4 JANDAÍRA + 2 URUÇU +
//   2 MANDAÇAIA + 2 TIÚBA (espécies nativas).
// - Rainhas: 1 ou 2 por colmeia (histórico de substituição).
// - Revisões: 0 a 2 por colmeia, com dados de saúde/postura/força.
// - Situações: SAUDÁVEL/ATIVO por padrão; algumas EM TRATAMENTO,
//   EM QUARENTENA, MORTO ou VENDIDO (INATIVO) para exercitar regras.
// - local = pastoId; padrão = APIARIO ('PASTO DAS ABELHAS').
//   Se o pasto não existir no banco, pastoId fica null
//   (evita FK quebrada — P2003).
// - Determinístico (dados fixos).
// ==========================================
const d = (texto: string) => new Date(`${texto}T00:00:00.000Z`);

type Revisao = [data: string, dados?: Record<string, unknown>];

// Revisão "em ordem" padrão; os dados específicos sobrescrevem.
const EM_ORDEM = {
  rainha: 'VISTA',
  saudeRainha: 'SAUDAVEL',
  postura: 'BOA',
  saudeColmeia: 'SAUDAVEL',
  forca: 'FORTE',
  reservas: 'ADEQUADA',
  problemas: [] as string[],
};

// Pasto padrão das colmeias saudáveis
const APIARIO = 'PASTO DAS ABELHAS';

// ==========================================
// LISTA DE COLMEIAS
// 8001..8020 APIS MELLIFERA
// 8021..8024 JANDAÍRA
// 8025..8026 URUÇU
// 8027..8028 MANDAÇAIA
// 8029..8030 TIÚBA
// ==========================================
const colmeias: {
  codigo: string;
  especie: string;
  categoria?: string;
  peso: number;
  local?: string | null;
  situacao?: string;
  status?: string;
  rainhas: Record<string, unknown>[];
  revisoes: Revisao[];
}[] = [
  // ---------- APIS MELLIFERA (20) ----------
  {
    codigo: '8001', especie: 'APIS MELLIFERA', peso: 38.5,
    rainhas: [{ inicio: d('2026-03-10'), nascimento: d('2026-02-20'), origem: 'COMPRADA', marcacao: 'BRANCA' }],
    revisoes: [['2026-11-15'], ['2026-12-10', { proximaRevisao: d('2027-01-10') }]],
  },
  {
    codigo: '8002', especie: 'APIS MELLIFERA', peso: 33.2,
    rainhas: [
      { inicio: d('2024-09-05'), origem: 'NATURAL', fim: d('2026-04-12'), motivoFim: 'SUBSTITUICAO' },
      { inicio: d('2026-04-12'), nascimento: d('2026-03-25'), origem: 'CRIADA', marcacao: 'BRANCA' },
    ],
    revisoes: [['2026-11-15'], ['2026-12-10', { rainha: 'SO_POSTURA', saudeRainha: null, proximaRevisao: d('2027-01-10') }]],
  },
  {
    codigo: '8003', especie: 'APIS MELLIFERA', peso: 24.8,
    rainhas: [{ inicio: d('2024-08-18'), nascimento: d('2024-08-01'), origem: 'CRIADA', marcacao: 'VERDE' }],
    revisoes: [
      ['2026-11-15', { postura: 'IRREGULAR', forca: 'MEDIA' }],
      ['2026-12-10', {
        saudeRainha: 'VELHA', postura: 'IRREGULAR', saudeColmeia: 'ATENCAO', forca: 'MEDIA',
        observacao: 'Cria falhada em dois quadros. Trocar a rainha.', proximaRevisao: d('2026-12-28'),
      }],
    ],
  },
  {
    codigo: '8004', especie: 'APIS MELLIFERA', peso: 19.4, local: 'TRATAMENTO LESTE',
    situacao: 'EM TRATAMENTO', status: 'BLOQUEADO',
    rainhas: [{ inicio: d('2026-02-02'), origem: 'NATURAL', marcacao: null }],
    revisoes: [
      ['2026-12-08', {
        saudeColmeia: 'DOENTE', forca: 'FRACA', reservas: 'BAIXA', problemas: ['VARROA'],
        tratamento: 'Ácido oxálico por gotejamento', proximaRevisao: d('2026-12-22'),
      }],
    ],
  },
  {
    codigo: '8005', especie: 'APIS MELLIFERA', categoria: 'ENXAME', peso: 12.6, local: 'QUARENTENA SUL',
    situacao: 'EM QUARENTENA', status: 'BLOQUEADO',
    rainhas: [{ inicio: d('2026-12-01'), origem: 'NATURAL' }],
    revisoes: [],
  },
  {
    codigo: '8006', especie: 'APIS MELLIFERA', peso: 36.0,
    rainhas: [{ inicio: d('2026-01-15'), origem: 'CRIADA', marcacao: 'AMARELA' }],
    revisoes: [['2026-11-20'], ['2026-12-12', { proximaRevisao: d('2027-01-12') }]],
  },
  {
    codigo: '8007', especie: 'APIS MELLIFERA', peso: 31.4,
    rainhas: [{ inicio: d('2025-11-08'), origem: 'COMPRADA', marcacao: 'AZUL' }],
    revisoes: [['2026-12-12', { proximaRevisao: d('2027-01-12') }]],
  },
  {
    codigo: '8008', especie: 'APIS MELLIFERA', peso: 28.7,
    rainhas: [{ inicio: d('2026-04-20'), origem: 'NATURAL', marcacao: 'BRANCA' }],
    revisoes: [['2026-12-12', { forca: 'MEDIA', proximaRevisao: d('2027-01-12') }]],
  },
  {
    codigo: '8009', especie: 'APIS MELLIFERA', peso: 22.1,
    rainhas: [{ inicio: d('2025-06-30'), origem: 'CRIADA', marcacao: 'VERDE' }],
    revisoes: [['2026-12-12', { postura: 'IRREGULAR', forca: 'MEDIA', proximaRevisao: d('2026-12-26') }]],
  },
  {
    codigo: '8010', especie: 'APIS MELLIFERA', categoria: 'NÚCLEO', peso: 2.9,
    rainhas: [{ inicio: d('2026-11-10'), origem: 'CRIADA' }],
    revisoes: [['2026-12-12', { forca: 'FRACA', proximaRevisao: d('2026-12-26') }]],
  },
  {
    codigo: '8011', especie: 'APIS MELLIFERA', peso: 8.3, local: null, situacao: 'MORTO', status: 'INATIVO',
    rainhas: [{ inicio: d('2025-02-11'), origem: 'COMPRADA', marcacao: 'AZUL', fim: d('2026-10-02'), motivoFim: 'PERDIDA' }],
    revisoes: [],
  },
  {
    codigo: '8012', especie: 'APIS MELLIFERA', peso: 35.1, local: null, situacao: 'VENDIDO', status: 'INATIVO',
    rainhas: [{ inicio: d('2025-03-30'), origem: 'CRIADA', marcacao: 'AZUL' }],
    revisoes: [['2026-09-18']],
  },
  // NOVAS APIS MELLIFERA (8013..8020)
  {
    codigo: '8013', especie: 'APIS MELLIFERA', peso: 40.2,
    rainhas: [{ inicio: d('2026-02-28'), nascimento: d('2026-02-10'), origem: 'COMPRADA', marcacao: 'AMARELA' }],
    revisoes: [['2026-12-12', { proximaRevisao: d('2027-01-12') }]],
  },
  {
    codigo: '8014', especie: 'APIS MELLIFERA', peso: 37.8,
    rainhas: [{ inicio: d('2025-12-05'), origem: 'NATURAL', marcacao: 'BRANCA' }],
    revisoes: [['2026-12-12', { proximaRevisao: d('2027-01-12') }]],
  },
  {
    codigo: '8015', especie: 'APIS MELLIFERA', peso: 34.6,
    rainhas: [{ inicio: d('2026-05-18'), origem: 'CRIADA', marcacao: 'VERDE' }],
    revisoes: [['2026-12-12', { forca: 'MEDIA', proximaRevisao: d('2027-01-12') }]],
  },
  {
    codigo: '8016', especie: 'APIS MELLIFERA', peso: 29.3,
    rainhas: [{ inicio: d('2025-09-22'), origem: 'COMPRADA', marcacao: 'AZUL' }],
    revisoes: [['2026-12-12', { proximaRevisao: d('2027-01-12') }]],
  },
  {
    codigo: '8017', especie: 'APIS MELLIFERA', peso: 26.5,
    rainhas: [
      { inicio: d('2024-06-10'), origem: 'NATURAL', fim: d('2026-08-01'), motivoFim: 'SUBSTITUICAO' },
      { inicio: d('2026-08-01'), nascimento: d('2026-07-15'), origem: 'CRIADA', marcacao: 'AMARELA' },
    ],
    revisoes: [['2026-12-12', { proximaRevisao: d('2027-01-12') }]],
  },
  {
    codigo: '8018', especie: 'APIS MELLIFERA', peso: 21.7,
    rainhas: [{ inicio: d('2026-06-05'), origem: 'CRIADA', marcacao: 'VERDE' }],
    revisoes: [
      ['2026-12-12', {
        saudeColmeia: 'ATENCAO', forca: 'MEDIA', problemas: ['TRAÇA'], tratamento: 'Revisão de quadros',
        proximaRevisao: d('2026-12-26'),
      }],
    ],
  },
  {
    codigo: '8019', especie: 'APIS MELLIFERA', peso: 15.4,
    rainhas: [{ inicio: d('2026-10-30'), origem: 'NATURAL' }],
    revisoes: [['2026-12-12', { forca: 'FRACA', reservas: 'BAIXA', proximaRevisao: d('2026-12-26') }]],
  },
  {
    codigo: '8020', especie: 'APIS MELLIFERA', categoria: 'NÚCLEO', peso: 3.1,
    rainhas: [{ inicio: d('2026-11-20'), origem: 'CRIADA' }],
    revisoes: [['2026-12-12', { forca: 'FRACA', proximaRevisao: d('2026-12-26') }]],
  },

  // ---------- JANDAÍRA (4) ----------
  {
    codigo: '8021', especie: 'JANDAÍRA', peso: 4.1,
    rainhas: [{ inicio: d('2025-10-14'), origem: 'NATURAL' }],
    revisoes: [['2026-12-05', { forca: 'MEDIA', proximaRevisao: d('2027-01-20') }]],
  },
  {
    codigo: '8022', especie: 'JANDAÍRA', peso: 3.2,
    rainhas: [{ inicio: d('2025-05-20'), origem: 'NATURAL' }],
    revisoes: [
      ['2026-12-05', {
        saudeColmeia: 'ATENCAO', problemas: ['FORIDEOS'], tratamento: 'Armadilha de vinagre',
        proximaRevisao: d('2026-12-12'),
      }],
    ],
  },
  {
    codigo: '8023', especie: 'JANDAÍRA', peso: 3.8,
    rainhas: [{ inicio: d('2026-03-12'), origem: 'CRIADA' }],
    revisoes: [['2026-12-05', { proximaRevisao: d('2027-01-20') }]],
  },
  {
    codigo: '8024', especie: 'JANDAÍRA', peso: 4.5,
    rainhas: [{ inicio: d('2025-08-01'), origem: 'NATURAL' }],
    revisoes: [['2026-12-05', { forca: 'MEDIA', proximaRevisao: d('2027-01-20') }]],
  },

  // ---------- URUÇU (2) ----------
  {
    codigo: '8025', especie: 'URUÇU', peso: 6.7,
    rainhas: [{ inicio: d('2025-11-03'), origem: 'CRIADA' }],
    revisoes: [['2026-12-05', { proximaRevisao: d('2027-01-20') }]],
  },
  {
    codigo: '8026', especie: 'URUÇU', peso: 5.9,
    rainhas: [{ inicio: d('2026-04-10'), origem: 'NATURAL' }],
    revisoes: [['2026-12-05', { forca: 'MEDIA', proximaRevisao: d('2027-01-20') }]],
  },

  // ---------- MANDAÇAIA (2) ----------
  {
    codigo: '8027', especie: 'MANDAÇAIA', peso: 3.9,
    rainhas: [{ inicio: d('2025-01-12'), origem: 'NATURAL', fim: d('2026-12-05'), motivoFim: 'MORTE' }],
    revisoes: [
      ['2026-12-05', {
        rainha: 'NAO_ENCONTRADA', saudeRainha: null, postura: 'AUSENTE', saudeColmeia: 'ATENCAO', forca: 'FRACA',
        observacao: 'Introduzir rainha ou unir com outra colônia.', proximaRevisao: d('2026-12-19'),
      }],
    ],
  },
  {
    codigo: '8028', especie: 'MANDAÇAIA', peso: 4.2,
    rainhas: [{ inicio: d('2026-02-18'), origem: 'CRIADA' }],
    revisoes: [['2026-12-05', { proximaRevisao: d('2027-01-20') }]],
  },

  // ---------- TIÚBA (2) ----------
  {
    codigo: '8029', especie: 'TIÚBA', categoria: 'NÚCLEO', peso: 2.4,
    rainhas: [{ inicio: d('2026-10-22'), origem: 'CRIADA' }],
    revisoes: [['2026-12-05', { forca: 'FRACA', proximaRevisao: d('2026-12-26') }]],
  },
  {
    codigo: '8030', especie: 'TIÚBA', peso: 3.3,
    rainhas: [{ inicio: d('2025-07-14'), origem: 'NATURAL' }],
    revisoes: [['2026-12-05', { forca: 'MEDIA', proximaRevisao: d('2027-01-20') }]],
  },
];

// ==========================================
// CRIAÇÃO DAS COLMEIAS
// Cada colmeia é um Animal com registro='COLMEIA', peso próprio,
// rainhas (1..2) e revisões (0..2) aninhadas.
// O pastoId só é setado se o pasto existir no banco; senão, null.
// ==========================================
export async function criarColmeias(prisma: any) {
  const data = d('2026-12-05');

  // Carrega os pastos existentes (id) para validar o local
  const pastosExistentes: { id: string }[] = await prisma.pasto.findMany({
    where: { deletado: false },
    select: { id: true },
  });
  const idsPastos = new Set<string>(pastosExistentes.map((p: { id: string }) => p.id));

  for (const c of colmeias) {
    // local ausente => apiário; local null => sem pasto (inativo)
    // Só seta pastoId se o pasto existir no banco (evita FK P2003)
    const localPretendido = c.local === undefined ? APIARIO : c.local;
    const pastoId = localPretendido && idsPastos.has(localPretendido) ? localPretendido : null;

    await prisma.animal.upsert({
      where: { identificacao: c.codigo },
      update: {},
      create: {
        identificacao: c.codigo,
        registro: 'COLMEIA',
        especieId: 'ABELHAS',
        racaId: `ABELHAS_${c.especie}`,
        categoriaId: `ABELHAS_${c.categoria ?? 'COLMEIA'}`,
        pastoId,
        situacao: c.situacao ?? 'SAUDÁVEL',
        status: c.status ?? 'ATIVO',
        origem: 'NASCIDO NA FAZENDA',
        peso: c.peso,
        dataUltimaPesagem: data,
        pesagens: { create: { data, peso: c.peso } },
        rainhas: { create: c.rainhas },
        revisoes: {
          create: c.revisoes.map(([dia, dados]) => ({ ...EM_ORDEM, ...dados, data: d(dia) })),
        },
      },
    });
  }

  console.log('✅ Colmeias criadas.');
}