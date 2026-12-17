import { formatarReais } from '@/utils/custos';

// ==========================================
// TIPOS
// ==========================================
export type DadosGeral = {
  totalAnimais: number;
  animaisAtivos?: number;
  animaisBloqueados: number;
  animaisInativos?: number;
  animaisVendidos?: number;
  animaisMortos?: number;
  animaisTransferidos?: number;
  animaisEmTratamento?: number;
  animaisEmQuarentena?: number;
  areaOcupada: number;
  taxaLotacao: number | string;
  topPastos?: any[];
  pesoMedioFormatado?: any[];
  areaPorEspecie?: any[];
  despesasMes?: number | string;
  equipe?: Equipe | null; // null para quem não é gestor
};

export type Equipe = { total: number; ativos: number; ferias: number; folha: number | string };

export type CardDefinicao = {
  id: string;
  titulo: string;
  subtitulo: string;
  icone:
    | 'PawPrint'
    | 'Tractor'
    | 'Activity'
    | 'AlertTriangle'
    | 'HeartPulse'
    | 'CircleSlash'
    | 'ShieldAlert'
    | 'BadgeCheck'
    | 'Scale'
    | 'ArrowLeftRight'
    | 'Percent'
    | 'Warehouse'
    | 'Sprout'
    | 'Layers'
    | 'TrendingUp'
    | 'Leaf'
    | 'Grid3x3'
    | 'BarChart3'
    | 'Wrench'
    | 'Truck'
    | 'DollarSign'
    | 'TrendingDown'
    | 'PiggyBank'
    | 'Users'
    | 'Clock'
    | 'UserCheck'
    | 'Plane'
    | 'Wallet';
  borda: string;
  bgIcone: string;
  corIcone: string;
  emBreve?: boolean;
  soGestor?: boolean;
  valor: (ctx: ContextoValores) => string | number;
};

export type ContextoValores = {
  totalAnimais: number;
  areaOcupadaFmt: string;
  taxaLotacao: string | number;
  animaisBloqueados: number;
  animaisAtivos: number;
  animaisInativos: number;
  animaisEmTratamento: number;
  animaisEmQuarentena: number;
  animaisVendidos: number;
  animaisMortos: number;
  animaisTransferidos: number;
  pctAtivos: number;
  pastosAtivos: number;
  especiesCadastradas: number;
  especiesAtivas: number;
  pesoMedioGeralFmt: string;
  despesasMes: number | string;
  equipe: Equipe | null;
};

// ==========================================
// CÁLCULO DOS VALORES DERIVADOS
// ==========================================
export function calcularContexto(
  dados: DadosGeral,
  areaOcupadaFmt: string,
  pesoMedioGeralFmt: string
): ContextoValores {
  const animaisAtivos = dados.animaisAtivos ?? 0;
  const pastosAtivos = dados.topPastos?.length || 0;
  const especiesCadastradas = (dados.areaPorEspecie || []).length;
  const especiesAtivas = (dados.areaPorEspecie || []).filter(
    (e: any) => Number(e.area) > 0
  ).length;

  const pctAtivos =
    dados.totalAnimais > 0 ? Math.round((animaisAtivos / dados.totalAnimais) * 100) : 0;

  return {
    totalAnimais: dados.totalAnimais,
    areaOcupadaFmt,
    taxaLotacao: dados.taxaLotacao,
    animaisBloqueados: dados.animaisBloqueados,
    animaisAtivos,
    animaisInativos: dados.animaisInativos ?? 0,
    animaisEmTratamento: dados.animaisEmTratamento ?? 0,
    animaisEmQuarentena: dados.animaisEmQuarentena ?? 0,
    animaisVendidos: dados.animaisVendidos ?? 0,
    animaisMortos: dados.animaisMortos ?? 0,
    animaisTransferidos: dados.animaisTransferidos ?? 0,
    pctAtivos,
    pastosAtivos,
    especiesCadastradas,
    especiesAtivas,
    pesoMedioGeralFmt,
    despesasMes: dados.despesasMes ?? 0,
    equipe: dados.equipe ?? null,
  };
}

// ==========================================
// DEFINIÇÃO DOS 32 CARDS (8 GRUPOS × 4)
// ==========================================
export const CARDS: CardDefinicao[] = [
  // ===== Grupo 1 — Visão geral =====
  {
    id: 'total-cabecas',
    titulo: 'Total de Cabeças',
    subtitulo: 'Todos os animais',
    icone: 'PawPrint',
    borda: 'border-blue-500',
    bgIcone: 'bg-blue-50',
    corIcone: 'text-blue-500',
    valor: (c) => c.totalAnimais,
  },
  {
    id: 'area-ocupada',
    titulo: 'Área Ocupada',
    subtitulo: 'Soma de pastos ativos',
    icone: 'Tractor',
    borda: 'border-green-500',
    bgIcone: 'bg-green-50',
    corIcone: 'text-green-500',
    valor: (c) => c.areaOcupadaFmt,
  },
  {
    id: 'taxa-lotacao',
    titulo: 'Taxa de Lotação',
    subtitulo: 'Média geral',
    icone: 'Activity',
    borda: 'border-orange-500',
    bgIcone: 'bg-orange-50',
    corIcone: 'text-orange-500',
    valor: (c) => `${c.taxaLotacao} UA/ha`,
  },
  {
    id: 'bloqueados',
    titulo: 'Bloqueados',
    subtitulo: 'Em tratamento/quarentena',
    icone: 'AlertTriangle',
    borda: 'border-red-500',
    bgIcone: 'bg-red-50',
    corIcone: 'text-red-500',
    valor: (c) => c.animaisBloqueados,
  },

  // ===== Grupo 2 — Status dos animais =====
  {
    id: 'ativos',
    titulo: 'Animais Ativos',
    subtitulo: 'Status ATIVO',
    icone: 'HeartPulse',
    borda: 'border-emerald-500',
    bgIcone: 'bg-emerald-50',
    corIcone: 'text-emerald-500',
    valor: (c) => c.animaisAtivos,
  },
  {
    id: 'inativos',
    titulo: 'Animais Inativos',
    subtitulo: 'Status INATIVO',
    icone: 'CircleSlash',
    borda: 'border-gray-500',
    bgIcone: 'bg-gray-100',
    corIcone: 'text-gray-600',
    valor: (c) => c.animaisInativos,
  },
  {
    id: 'em-tratamento',
    titulo: 'Em Tratamento',
    subtitulo: 'Situação atual',
    icone: 'ShieldAlert',
    borda: 'border-yellow-500',
    bgIcone: 'bg-yellow-50',
    corIcone: 'text-yellow-600',
    valor: (c) => c.animaisEmTratamento,
  },
  {
    id: 'em-quarentena',
    titulo: 'Em Quarentena',
    subtitulo: 'Situação atual',
    icone: 'CircleSlash',
    borda: 'border-orange-600',
    bgIcone: 'bg-orange-50',
    corIcone: 'text-orange-600',
    valor: (c) => c.animaisEmQuarentena,
  },

  // ===== Grupo 3 — Saídas =====
  {
    id: 'vendidos',
    titulo: 'Vendidos',
    subtitulo: 'Saídas por venda',
    icone: 'BadgeCheck',
    borda: 'border-indigo-500',
    bgIcone: 'bg-indigo-50',
    corIcone: 'text-indigo-500',
    valor: (c) => c.animaisVendidos,
  },
  {
    id: 'mortos',
    titulo: 'Mortos',
    subtitulo: 'Saídas por morte',
    icone: 'Scale',
    borda: 'border-gray-500',
    bgIcone: 'bg-gray-100',
    corIcone: 'text-gray-600',
    valor: (c) => c.animaisMortos,
  },
  {
    id: 'transferidos',
    titulo: 'Transferidos',
    subtitulo: 'Saídas por transferência',
    icone: 'ArrowLeftRight',
    borda: 'border-sky-500',
    bgIcone: 'bg-sky-50',
    corIcone: 'text-sky-500',
    valor: (c) => c.animaisTransferidos,
  },
  {
    id: 'pct-ativos',
    titulo: '% Ativos',
    subtitulo: 'Do total de cabeças',
    icone: 'Percent',
    borda: 'border-lime-500',
    bgIcone: 'bg-lime-50',
    corIcone: 'text-lime-600',
    valor: (c) => `${c.pctAtivos}%`,
  },

  // ===== Grupo 4 — Estrutura do rebanho =====
  {
    id: 'pastos-em-uso',
    titulo: 'Pastos em Uso',
    subtitulo: 'Pastos com animais',
    icone: 'Warehouse',
    borda: 'border-teal-500',
    bgIcone: 'bg-teal-50',
    corIcone: 'text-teal-500',
    valor: (c) => c.pastosAtivos,
  },
  {
    id: 'especies-cadastradas',
    titulo: 'Espécies Cadastradas',
    subtitulo: 'Total de espécies',
    icone: 'Sprout',
    borda: 'border-fuchsia-500',
    bgIcone: 'bg-fuchsia-50',
    corIcone: 'text-fuchsia-500',
    valor: (c) => c.especiesCadastradas,
  },
  {
    id: 'especies-ativas',
    titulo: 'Espécies Ativas',
    subtitulo: 'Com área ocupada',
    icone: 'Layers',
    borda: 'border-cyan-500',
    bgIcone: 'bg-cyan-50',
    corIcone: 'text-cyan-500',
    valor: (c) => c.especiesAtivas,
  },
  {
    id: 'peso-medio-geral',
    titulo: 'Peso Médio Geral',
    subtitulo: 'Média por espécie',
    icone: 'TrendingUp',
    borda: 'border-purple-500',
    bgIcone: 'bg-purple-50',
    corIcone: 'text-purple-500',
    valor: (c) => c.pesoMedioGeralFmt,
  },

  // ===== Grupo 5 — Plantação (Em breve) =====
  {
    id: 'area-plantada',
    titulo: 'Área Plantada',
    subtitulo: 'Em breve',
    icone: 'Sprout',
    borda: 'border-lime-500',
    bgIcone: 'bg-lime-50',
    corIcone: 'text-lime-600',
    emBreve: true,
    valor: () => '—',
  },
  {
    id: 'safras-ativas',
    titulo: 'Safras Ativas',
    subtitulo: 'Em breve',
    icone: 'Leaf',
    borda: 'border-green-600',
    bgIcone: 'bg-green-50',
    corIcone: 'text-green-600',
    emBreve: true,
    valor: () => '—',
  },
  {
    id: 'talhoes',
    titulo: 'Talhões Cadastrados',
    subtitulo: 'Em breve',
    icone: 'Grid3x3',
    borda: 'border-amber-500',
    bgIcone: 'bg-amber-50',
    corIcone: 'text-amber-600',
    emBreve: true,
    valor: () => '—',
  },
  {
    id: 'produtividade-media',
    titulo: 'Produtividade Média',
    subtitulo: 'Em breve',
    icone: 'BarChart3',
    borda: 'border-yellow-500',
    bgIcone: 'bg-yellow-50',
    corIcone: 'text-yellow-600',
    emBreve: true,
    valor: () => '—',
  },

  // ===== Grupo 6 — Maquinário (Em breve) =====
  {
    id: 'total-maquinas',
    titulo: 'Total de Máquinas',
    subtitulo: 'Em breve',
    icone: 'Tractor',
    borda: 'border-amber-500',
    bgIcone: 'bg-amber-50',
    corIcone: 'text-amber-600',
    emBreve: true,
    valor: () => '—',
  },
  {
    id: 'em-manutencao',
    titulo: 'Em Manutenção',
    subtitulo: 'Em breve',
    icone: 'Wrench',
    borda: 'border-orange-500',
    bgIcone: 'bg-orange-50',
    corIcone: 'text-orange-500',
    emBreve: true,
    valor: () => '—',
  },
  {
    id: 'disponiveis',
    titulo: 'Disponíveis',
    subtitulo: 'Em breve',
    icone: 'Truck',
    borda: 'border-teal-500',
    bgIcone: 'bg-teal-50',
    corIcone: 'text-teal-500',
    emBreve: true,
    valor: () => '—',
  },
  {
    id: 'valor-frota',
    titulo: 'Valor da Frota',
    subtitulo: 'Em breve',
    icone: 'DollarSign',
    borda: 'border-green-600',
    bgIcone: 'bg-green-50',
    corIcone: 'text-green-600',
    emBreve: true,
    valor: () => '—',
  },

  // ===== Grupo 7 — Financeiro =====
  {
    id: 'receitas-mes',
    titulo: 'Receitas do Mês',
    subtitulo: 'Em breve',
    icone: 'TrendingUp',
    borda: 'border-green-600',
    bgIcone: 'bg-green-50',
    corIcone: 'text-green-600',
    emBreve: true,
    valor: () => '—',
  },
  {
    id: 'despesas-mes',
    titulo: 'Despesas do Mês',
    subtitulo: 'Insumos, folha e demais gastos',
    icone: 'TrendingDown',
    borda: 'border-red-500',
    bgIcone: 'bg-red-50',
    corIcone: 'text-red-500',
    valor: (c) => formatarReais(c.despesasMes),
  },
  {
    id: 'saldo',
    titulo: 'Saldo',
    subtitulo: 'Em breve',
    icone: 'PiggyBank',
    borda: 'border-blue-500',
    bgIcone: 'bg-blue-50',
    corIcone: 'text-blue-500',
    emBreve: true,
    valor: () => '—',
  },
  {
    id: 'lancamentos-pendentes',
    titulo: 'Lançamentos Pendentes',
    subtitulo: 'Em breve',
    icone: 'Clock',
    borda: 'border-amber-500',
    bgIcone: 'bg-amber-50',
    corIcone: 'text-amber-600',
    emBreve: true,
    valor: () => '—',
  },

  // ===== Grupo 8 — Funcionários (só gestores) =====
  {
    id: 'total-funcionarios',
    titulo: 'Total de Funcionários',
    subtitulo: 'Todas as situações',
    icone: 'Users',
    borda: 'border-rose-500',
    bgIcone: 'bg-rose-50',
    corIcone: 'text-rose-500',
    soGestor: true,
    valor: (c) => c.equipe?.total ?? '—',
  },
  {
    id: 'funcionarios-ativos',
    titulo: 'Funcionários Ativos',
    subtitulo: 'Trabalhando agora',
    icone: 'UserCheck',
    borda: 'border-emerald-500',
    bgIcone: 'bg-emerald-50',
    corIcone: 'text-emerald-500',
    soGestor: true,
    valor: (c) => c.equipe?.ativos ?? '—',
  },
  {
    id: 'funcionarios-ferias',
    titulo: 'Em Férias',
    subtitulo: 'Afastados por férias',
    icone: 'Plane',
    borda: 'border-sky-500',
    bgIcone: 'bg-sky-50',
    corIcone: 'text-sky-500',
    soGestor: true,
    valor: (c) => c.equipe?.ferias ?? '—',
  },
  {
    id: 'folha-mensal',
    titulo: 'Folha Mensal',
    subtitulo: 'Pagamentos deste mês',
    icone: 'Wallet',
    borda: 'border-purple-500',
    bgIcone: 'bg-purple-50',
    corIcone: 'text-purple-500',
    soGestor: true,
    valor: (c) => (c.equipe ? formatarReais(c.equipe.folha) : '—'),
  },
];

// ==========================================
// ÍCONES USADOS (para o componente resolver)
// ==========================================
export const ICONES_CARDS = {
  PawPrint: 'PawPrint',
  Tractor: 'Tractor',
  Activity: 'Activity',
  AlertTriangle: 'AlertTriangle',
  HeartPulse: 'HeartPulse',
  CircleSlash: 'CircleSlash',
  ShieldAlert: 'ShieldAlert',
  BadgeCheck: 'BadgeCheck',
  Scale: 'Scale',
  ArrowLeftRight: 'ArrowLeftRight',
  Percent: 'Percent',
  Warehouse: 'Warehouse',
  Sprout: 'Sprout',
  Layers: 'Layers',
  TrendingUp: 'TrendingUp',
  Leaf: 'Leaf',
  Grid3x3: 'Grid3x3',
  BarChart3: 'BarChart3',
  Wrench: 'Wrench',
  Truck: 'Truck',
  DollarSign: 'DollarSign',
  TrendingDown: 'TrendingDown',
  PiggyBank: 'PiggyBank',
  Users: 'Users',
  Clock: 'Clock',
  UserCheck: 'UserCheck',
  Plane: 'Plane',
  Wallet: 'Wallet',
} as const;