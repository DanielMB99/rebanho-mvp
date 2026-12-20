// ==========================================
// CATÁLOGO DE INSUMOS (ATUALIZADO)
// - 45 insumos originais + extras de PLANTACAO/MAQUINARIO/FAZENDA.
// - Insumos de sanidade (VACINA, MEDICAMENTO, VERMÍFUGO) levam
//   dadosExtras com carência, periodicidade, dose e via padrão —
//   o ModalNovaAplicacao e o sanidade.ts leem daí.
// - O estoque inicial é registrado como uma compra (EntradaEstoque),
//   para o custo médio existir.
// - Energia, água e serviços não têm estoque: são lançados como
//   despesa (ficam fora deste catálogo).
// - Determinístico (dados fixos; data da entrada = 01/12/2026).
// ==========================================
import { d, money, qtd } from './utils';

// ==========================================
// TIPOS
// ==========================================
type InsumoSeed = {
  nome: string;
  modulo: string;
  categoria: string;
  unidade: string;
  quantidade: number; // estoque inicial
  estoqueMinimo: number;
  custo: number; // custo unitário
  fornecedor: string;
  // Dados extras (sanidade): carência, periodicidade, dose, via
  dadosExtras?: Record<string, any>;
};

// ==========================================
// DADOS EXTRAS PADRÃO POR CATEGORIA DE SANIDADE
// Usados quando o insumo não traz os seus próprios.
// ==========================================
const EXTRAS_VACINA = {
  periodoDeCarenciaDias: 0,
  periodicidadeDias: 365,
  dosePadrao: '2 ml',
  viaPadrao: 'INTRAMUSCULAR',
};

const EXTRAS_VERMIFUGO = {
  periodoDeCarenciaDias: 14,
  periodicidadeDias: 180,
  dosePadrao: '1 ml/10 kg',
  viaPadrao: 'ORAL',
};

const EXTRAS_MEDICAMENTO = {
  periodoDeCarenciaDias: 7,
  periodicidadeDias: 0,
  dosePadrao: '1 ml/10 kg',
  viaPadrao: 'INTRAMUSCULAR',
};

// ==========================================
// CATÁLOGO
// ==========================================
const insumos: InsumoSeed[] = [
  // ==========================================
  // REBANHO — RAÇÃO / SAL / SUPLEMENTO (6)
  // ==========================================
  { nome: 'RAÇÃO ENGORDA 18%', modulo: 'REBANHO', categoria: 'RAÇÃO', unidade: 'KG', quantidade: 5000, estoqueMinimo: 1000, custo: 2.8, fornecedor: 'NUTRIBOV' },
  { nome: 'RAÇÃO BEZERRO 22%', modulo: 'REBANHO', categoria: 'RAÇÃO', unidade: 'KG', quantidade: 2000, estoqueMinimo: 500, custo: 3.5, fornecedor: 'NUTRIBOV' },
  { nome: 'RAÇÃO SUÍNO CRESCIMENTO', modulo: 'REBANHO', categoria: 'RAÇÃO', unidade: 'KG', quantidade: 3000, estoqueMinimo: 800, custo: 2.6, fornecedor: 'AGROSUL' },
  { nome: 'RAÇÃO AVES POSTURA', modulo: 'REBANHO', categoria: 'RAÇÃO', unidade: 'KG', quantidade: 1500, estoqueMinimo: 400, custo: 2.4, fornecedor: 'AGROSUL' },
  { nome: 'SAL MINERAL BOVINO', modulo: 'REBANHO', categoria: 'SAL MINERAL', unidade: 'KG', quantidade: 800, estoqueMinimo: 200, custo: 3.2, fornecedor: 'MINERNUTRI' },
  { nome: 'SUPLEMENTO PROTEICO', modulo: 'REBANHO', categoria: 'SUPLEMENTO', unidade: 'KG', quantidade: 600, estoqueMinimo: 150, custo: 4.1, fornecedor: 'MINERNUTRI' },

  // ==========================================
  // REBANHO — SANIDADE: VACINAS (3)
  // ==========================================
  {
    nome: 'VACINA FEBRE AFTOSA', modulo: 'REBANHO', categoria: 'VACINA', unidade: 'DOSE',
    quantidade: 500, estoqueMinimo: 100, custo: 8.5, fornecedor: 'VACBOV',
    dadosExtras: { ...EXTRAS_VACINA, periodicidadeDias: 365, dosePadrao: '2 ml', viaPadrao: 'INTRAMUSCULAR' },
  },
  {
    nome: 'VACINA CLOSTRIDIOSE', modulo: 'REBANHO', categoria: 'VACINA', unidade: 'DOSE',
    quantidade: 300, estoqueMinimo: 80, custo: 6, fornecedor: 'VACBOV',
    dadosExtras: { ...EXTRAS_VACINA, periodicidadeDias: 365, dosePadrao: '2 ml', viaPadrao: 'SUBCUTANEA' },
  },
  {
    nome: 'VACINA RAIVA', modulo: 'REBANHO', categoria: 'VACINA', unidade: 'DOSE',
    quantidade: 200, estoqueMinimo: 50, custo: 5.5, fornecedor: 'VACBOV',
    dadosExtras: { ...EXTRAS_VACINA, periodicidadeDias: 365, dosePadrao: '2 ml', viaPadrao: 'INTRAMUSCULAR' },
  },

  // ==========================================
  // REBANHO — SANIDADE: VERMÍFUGO (1)
  // ==========================================
  {
    nome: 'VERMÍFUGO BOVINO', modulo: 'REBANHO', categoria: 'VERMÍFUGO', unidade: 'DOSE',
    quantidade: 250, estoqueMinimo: 60, custo: 12, fornecedor: 'VETPLUS',
    dadosExtras: { ...EXTRAS_VERMIFUGO, dosePadrao: '1 ml/10 kg', viaPadrao: 'ORAL' },
  },

  // ==========================================
  // REBANHO — SANIDADE: MEDICAMENTOS (2)
  // ==========================================
  {
    nome: 'ANTIBIÓTICO VETERINÁRIO', modulo: 'REBANHO', categoria: 'MEDICAMENTO', unidade: 'DOSE',
    quantidade: 100, estoqueMinimo: 30, custo: 25, fornecedor: 'VETPLUS',
    dadosExtras: { ...EXTRAS_MEDICAMENTO, dosePadrao: '5 ml', viaPadrao: 'INTRAMUSCULAR' },
  },
  {
    nome: 'ANTI-INFLAMATÓRIO', modulo: 'REBANHO', categoria: 'MEDICAMENTO', unidade: 'DOSE',
    quantidade: 80, estoqueMinimo: 20, custo: 18, fornecedor: 'VETPLUS',
    dadosExtras: { ...EXTRAS_MEDICAMENTO, dosePadrao: '3 ml', viaPadrao: 'INTRAMUSCULAR' },
  },

  // ==========================================
  // REBANHO — HIGIENE E REPRODUÇÃO (2)
  // ==========================================
  { nome: 'DESINFETANTE DE CURRAL', modulo: 'REBANHO', categoria: 'HIGIENE', unidade: 'L', quantidade: 100, estoqueMinimo: 20, custo: 15, fornecedor: 'CLEANAGRO' },
  { nome: 'SÊMEN BOVINO NELORE', modulo: 'REBANHO', categoria: 'REPRODUÇÃO', unidade: 'DOSE', quantidade: 50, estoqueMinimo: 10, custo: 45, fornecedor: 'GENBOV' },

  // ==========================================
  // PLANTACAO (10 — 7 originais + 3 extras)
  // ==========================================
  { nome: 'SEMENTE MILHO SAFRINHA', modulo: 'PLANTACAO', categoria: 'SEMENTE', unidade: 'KG', quantidade: 400, estoqueMinimo: 100, custo: 18, fornecedor: 'SEMENTES SUL' },
  { nome: 'SEMENTE SOJA', modulo: 'PLANTACAO', categoria: 'SEMENTE', unidade: 'KG', quantidade: 600, estoqueMinimo: 150, custo: 14, fornecedor: 'SEMENTES SUL' },
  { nome: 'ADUBO NPK 20-05-20', modulo: 'PLANTACAO', categoria: 'ADUBO', unidade: 'KG', quantidade: 3000, estoqueMinimo: 500, custo: 3.8, fornecedor: 'FERTMAIS' },
  { nome: 'ADUBO UREIA', modulo: 'PLANTACAO', categoria: 'ADUBO', unidade: 'KG', quantidade: 2000, estoqueMinimo: 400, custo: 3.2, fornecedor: 'FERTMAIS' },
  { nome: 'HERBICIDA GLIFOSATO', modulo: 'PLANTACAO', categoria: 'DEFENSIVO', unidade: 'L', quantidade: 200, estoqueMinimo: 50, custo: 22, fornecedor: 'AGRODEF' },
  { nome: 'INSETICIDA', modulo: 'PLANTACAO', categoria: 'DEFENSIVO', unidade: 'L', quantidade: 120, estoqueMinimo: 30, custo: 35, fornecedor: 'AGRODEF' },
  { nome: 'CALCÁRIO DOLOMÍTICO', modulo: 'PLANTACAO', categoria: 'CORRETIVO', unidade: 'KG', quantidade: 5000, estoqueMinimo: 1000, custo: 0.6, fornecedor: 'FERTMAIS' },
  { nome: 'FUNGICIDA TRÍPLICE', modulo: 'PLANTACAO', categoria: 'DEFENSIVO', unidade: 'L', quantidade: 100, estoqueMinimo: 25, custo: 48, fornecedor: 'AGRODEF' },
  { nome: 'SEMENTE PASTAGEM', modulo: 'PLANTACAO', categoria: 'SEMENTE', unidade: 'KG', quantidade: 200, estoqueMinimo: 50, custo: 22, fornecedor: 'SEMENTES SUL' },
  { nome: 'ADUBO FOLIAR', modulo: 'PLANTACAO', categoria: 'ADUBO', unidade: 'L', quantidade: 80, estoqueMinimo: 20, custo: 32, fornecedor: 'FERTMAIS' },

  // ==========================================
  // MAQUINARIO (9 — 7 originais + 2 extras)
  // ==========================================
  { nome: 'ÓLEO MOTOR 15W40', modulo: 'MAQUINARIO', categoria: 'LUBRIFICANTE', unidade: 'L', quantidade: 80, estoqueMinimo: 20, custo: 28, fornecedor: 'LUBRAX' },
  { nome: 'ÓLEO HIDRÁULICO', modulo: 'MAQUINARIO', categoria: 'LUBRIFICANTE', unidade: 'L', quantidade: 60, estoqueMinimo: 15, custo: 24, fornecedor: 'LUBRAX' },
  { nome: 'DIESEL S10', modulo: 'MAQUINARIO', categoria: 'COMBUSTÍVEL', unidade: 'L', quantidade: 2000, estoqueMinimo: 500, custo: 6.2, fornecedor: 'POSTO AGRO' },
  { nome: 'FILTRO DE ÓLEO', modulo: 'MAQUINARIO', categoria: 'FILTRO', unidade: 'UN', quantidade: 20, estoqueMinimo: 5, custo: 45, fornecedor: 'FILTROS BR' },
  { nome: 'FILTRO DE AR', modulo: 'MAQUINARIO', categoria: 'FILTRO', unidade: 'UN', quantidade: 15, estoqueMinimo: 4, custo: 60, fornecedor: 'FILTROS BR' },
  { nome: 'CORREIA DO ALTERNADOR', modulo: 'MAQUINARIO', categoria: 'PEÇA', unidade: 'UN', quantidade: 8, estoqueMinimo: 2, custo: 85, fornecedor: 'PEÇAS AGRO' },
  { nome: 'PASTILHA DE FREIO', modulo: 'MAQUINARIO', categoria: 'PEÇA', unidade: 'UN', quantidade: 10, estoqueMinimo: 2, custo: 120, fornecedor: 'PEÇAS AGRO' },
  { nome: 'FLUÍDO DE ARREFECIMENTO', modulo: 'MAQUINARIO', categoria: 'LUBRIFICANTE', unidade: 'L', quantidade: 40, estoqueMinimo: 10, custo: 22, fornecedor: 'LUBRAX' },
  { nome: 'GRAXA INDUSTRIAL', modulo: 'MAQUINARIO', categoria: 'LUBRIFICANTE', unidade: 'KG', quantidade: 30, estoqueMinimo: 8, custo: 18, fornecedor: 'LUBRAX' },

  // ==========================================
  // FAZENDA (19 — 17 originais + 2 extras)
  // ==========================================
  { nome: 'LUVA DE RASPA', modulo: 'FAZENDA', categoria: 'EPI', unidade: 'PAR', quantidade: 40, estoqueMinimo: 10, custo: 12, fornecedor: 'EPI BRASIL' },
  { nome: 'BOTA DE BORRACHA', modulo: 'FAZENDA', categoria: 'EPI', unidade: 'PAR', quantidade: 25, estoqueMinimo: 5, custo: 45, fornecedor: 'EPI BRASIL' },
  { nome: 'CAPACETE', modulo: 'FAZENDA', categoria: 'EPI', unidade: 'UN', quantidade: 15, estoqueMinimo: 3, custo: 30, fornecedor: 'EPI BRASIL' },
  { nome: 'MÁSCARA PFF2', modulo: 'FAZENDA', categoria: 'EPI', unidade: 'UN', quantidade: 100, estoqueMinimo: 20, custo: 3.5, fornecedor: 'EPI BRASIL' },
  { nome: 'CAMISA UNIFORME', modulo: 'FAZENDA', categoria: 'UNIFORME', unidade: 'UN', quantidade: 30, estoqueMinimo: 10, custo: 35, fornecedor: 'CONFECÇÃO RURAL' },
  { nome: 'CALÇA UNIFORME', modulo: 'FAZENDA', categoria: 'UNIFORME', unidade: 'UN', quantidade: 30, estoqueMinimo: 10, custo: 55, fornecedor: 'CONFECÇÃO RURAL' },
  { nome: 'MARMITA', modulo: 'FAZENDA', categoria: 'ALIMENTAÇÃO', unidade: 'UN', quantidade: 200, estoqueMinimo: 50, custo: 12, fornecedor: 'COZINHA CENTRAL' },
  { nome: 'CAFÉ', modulo: 'FAZENDA', categoria: 'ALIMENTAÇÃO', unidade: 'KG', quantidade: 50, estoqueMinimo: 10, custo: 25, fornecedor: 'COZINHA CENTRAL' },
  { nome: 'DETERGENTE', modulo: 'FAZENDA', categoria: 'LIMPEZA', unidade: 'L', quantidade: 40, estoqueMinimo: 10, custo: 8, fornecedor: 'CLEANAGRO' },
  { nome: 'ARAME LISO 500M', modulo: 'FAZENDA', categoria: 'MANUTENÇÃO PREDIAL', unidade: 'UN', quantidade: 10, estoqueMinimo: 3, custo: 180, fornecedor: 'CERCABEM' },
  { nome: 'MOURÃO DE EUCALIPTO', modulo: 'FAZENDA', categoria: 'MANUTENÇÃO PREDIAL', unidade: 'UN', quantidade: 100, estoqueMinimo: 20, custo: 15, fornecedor: 'CERCABEM' },
  { nome: 'TINTA ACRÍLICA', modulo: 'FAZENDA', categoria: 'MANUTENÇÃO PREDIAL', unidade: 'L', quantidade: 20, estoqueMinimo: 5, custo: 40, fornecedor: 'TINTAS SUL' },
  { nome: 'ENXADA', modulo: 'FAZENDA', categoria: 'FERRAMENTA', unidade: 'UN', quantidade: 8, estoqueMinimo: 2, custo: 45, fornecedor: 'FERRAMENTAS AGRO' },
  { nome: 'PÁ DE CORTE', modulo: 'FAZENDA', categoria: 'FERRAMENTA', unidade: 'UN', quantidade: 6, estoqueMinimo: 2, custo: 55, fornecedor: 'FERRAMENTAS AGRO' },
  { nome: 'MANGUEIRA 3/4', modulo: 'FAZENDA', categoria: 'MANUTENÇÃO PREDIAL', unidade: 'M', quantidade: 50, estoqueMinimo: 10, custo: 8, fornecedor: 'CERCABEM' },
  { nome: 'LÂMPADA LED', modulo: 'FAZENDA', categoria: 'MANUTENÇÃO PREDIAL', unidade: 'UN', quantidade: 30, estoqueMinimo: 8, custo: 12, fornecedor: 'TINTAS SUL' },
  { nome: 'SABÃO EM PÓ', modulo: 'FAZENDA', categoria: 'LIMPEZA', unidade: 'KG', quantidade: 20, estoqueMinimo: 5, custo: 14, fornecedor: 'CLEANAGRO' },
  { nome: 'ESPAÇADOR DE CERCA', modulo: 'FAZENDA', categoria: 'MANUTENÇÃO PREDIAL', unidade: 'UN', quantidade: 60, estoqueMinimo: 15, custo: 4, fornecedor: 'CERCABEM' },
  { nome: 'LUVA NITRÍLICA', modulo: 'FAZENDA', categoria: 'EPI', unidade: 'PAR', quantidade: 50, estoqueMinimo: 12, custo: 9, fornecedor: 'EPI BRASIL' },
];

// ==========================================
// CRIAÇÃO DOS INSUMOS
// - O estoque inicial vira uma EntradaEstoque (compra) para o custo
//   médio existir.
// - Não recria se o insumo já existe (não desfaz edições).
// - Valor do estoque = quantidade * custo (Decimal como string).
// - dadosExtras (sanidade) é gravado no Insumo.
// ==========================================
export async function criarInsumos(prisma: any) {
  // Data fixa da entrada inicial (determinístico)
  const data = d('2026-12-01');

  for (const i of insumos) {
    // Não recria se já existe (idempotente sem sobrescrever edições)
    const existente = await prisma.insumo.findFirst({ where: { nome: i.nome } });
    if (existente) continue;

    // Valor total da compra inicial (2 casas para Decimal)
    const valor = money(i.quantidade * i.custo);

    await prisma.insumo.create({
      data: {
        nome: i.nome,
        modulo: i.modulo,
        categoria: i.categoria,
        unidade: i.unidade,
        fornecedor: i.fornecedor,
        estoqueMinimo: qtd(i.estoqueMinimo),
        quantidade: qtd(i.quantidade),
        valorEstoque: valor,
        // Dados extras de sanidade (carência, periodicidade, dose, via)
        ...(i.dadosExtras ? { dadosExtras: i.dadosExtras } : {}),
        // Entrada inicial = compra (gera custo médio)
        entradas: {
          create: {
            data,
            quantidade: qtd(i.quantidade),
            valor,
            fornecedor: i.fornecedor,
          },
        },
      },
    });
  }

  console.log('✅ Insumos criados.');
}