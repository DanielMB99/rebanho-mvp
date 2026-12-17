// ==========================================
// COLMEIAS DE DEMONSTRAÇÃO: cada uma com a sua rainha e revisões
// ==========================================
const d = (texto: string) => new Date(`${texto}T00:00:00.000Z`);

type Revisao = [data: string, dados?: Record<string, unknown>];

const EM_ORDEM = {
  rainha: 'VISTA',
  saudeRainha: 'SAUDAVEL',
  postura: 'BOA',
  saudeColmeia: 'SAUDAVEL',
  forca: 'FORTE',
  reservas: 'ADEQUADA',
  problemas: [] as string[],
};

const APIARIO = 'PASTO DAS ABELHAS';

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
    codigo: '8006', especie: 'JANDAÍRA', peso: 4.1,
    rainhas: [{ inicio: d('2025-10-14'), origem: 'NATURAL' }],
    revisoes: [['2026-12-05', { forca: 'MEDIA', proximaRevisao: d('2027-01-20') }]],
  },
  {
    codigo: '8007', especie: 'JANDAÍRA', peso: 3.2,
    rainhas: [{ inicio: d('2025-05-20'), origem: 'NATURAL' }],
    revisoes: [
      ['2026-12-05', {
        saudeColmeia: 'ATENCAO', problemas: ['FORIDEOS'], tratamento: 'Armadilha de vinagre',
        proximaRevisao: d('2026-12-12'),
      }],
    ],
  },
  {
    codigo: '8008', especie: 'URUÇU', peso: 6.7,
    rainhas: [{ inicio: d('2025-11-03'), origem: 'CRIADA' }],
    revisoes: [['2026-12-05', { proximaRevisao: d('2027-01-20') }]],
  },
  {
    codigo: '8009', especie: 'MANDAÇAIA', peso: 3.9,
    rainhas: [{ inicio: d('2025-01-12'), origem: 'NATURAL', fim: d('2026-12-05'), motivoFim: 'MORTE' }],
    revisoes: [
      ['2026-12-05', {
        rainha: 'NAO_ENCONTRADA', saudeRainha: null, postura: 'AUSENTE', saudeColmeia: 'ATENCAO', forca: 'FRACA',
        observacao: 'Introduzir rainha ou unir com outra colônia.', proximaRevisao: d('2026-12-19'),
      }],
    ],
  },
  {
    codigo: '8010', especie: 'TIÚBA', categoria: 'NÚCLEO', peso: 2.4,
    rainhas: [{ inicio: d('2026-10-22'), origem: 'CRIADA' }],
    revisoes: [['2026-12-05', { forca: 'FRACA', proximaRevisao: d('2026-12-26') }]],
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
];

export async function criarColmeias(prisma: any) {
  const data = d('2026-12-05');
  for (const c of colmeias) {
    await prisma.animal.upsert({
      where: { identificacao: c.codigo },
      update: {},
      create: {
        identificacao: c.codigo,
        registro: 'COLMEIA',
        especieId: 'ABELHAS',
        racaId: `ABELHAS_${c.especie}`,
        categoriaId: `ABELHAS_${c.categoria ?? 'COLMEIA'}`,
        pastoId: c.local === undefined ? APIARIO : c.local,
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
}
