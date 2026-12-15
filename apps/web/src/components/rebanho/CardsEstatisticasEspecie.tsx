'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState } from 'react';
import {
  PawPrint,
  Tractor,
  Activity,
  AlertTriangle,
  HeartPulse,
  CircleSlash,
  ShieldAlert,
  BadgeCheck,
  Scale,
  ArrowLeftRight,
  Percent,
  TrendingUp,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import AreaFormatada from '../AreaFormatada';
import PesoFormatado from '../PesoFormatado';

// ==========================================
// TIPOS
// ==========================================
type DadosEspecie = {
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
  pesoMedio?: number | null;
};

type CardsEstatisticasEspecieProps = {
  dados: DadosEspecie;
};

// ==========================================
// COMPONENTE
// ==========================================
export default function CardsEstatisticasEspecie({ dados }: CardsEstatisticasEspecieProps) {
  const [pagina, setPagina] = useState(0);

  // ------------------------------------------
  // CÁLCULOS DERIVADOS
  // ------------------------------------------
  const animaisAtivos = dados.animaisAtivos ?? 0;
  const animaisInativos = dados.animaisInativos ?? 0;
  const animaisVendidos = dados.animaisVendidos ?? 0;
  const animaisMortos = dados.animaisMortos ?? 0;
  const animaisTransferidos = dados.animaisTransferidos ?? 0;
  const animaisEmTratamento = dados.animaisEmTratamento ?? 0;
  const animaisEmQuarentena = dados.animaisEmQuarentena ?? 0;

  const pctAtivos =
    dados.totalAnimais > 0 ? Math.round((animaisAtivos / dados.totalAnimais) * 100) : 0;

  // ------------------------------------------
  // LISTA DE CARDS (4 páginas de 4 = 16)
  // ------------------------------------------
  const cards = [
    // Página 1 — visão geral
    {
      titulo: 'Total de Cabeças',
      valor: dados.totalAnimais,
      subtitulo: 'Todos os animais',
      Icone: PawPrint,
      borda: 'border-blue-500',
      bgIcone: 'bg-blue-50',
      corIcone: 'text-blue-500',
    },
    {
      titulo: 'Área Ocupada',
      valor: <AreaFormatada areaHa={dados.areaOcupada} />,
      subtitulo: 'Soma de pastos ativos',
      Icone: Tractor,
      borda: 'border-green-500',
      bgIcone: 'bg-green-50',
      corIcone: 'text-green-500',
    },
    {
      titulo: 'Taxa de Lotação',
      valor: `${dados.taxaLotacao} UA/ha`,
      subtitulo: 'Média da espécie',
      Icone: Activity,
      borda: 'border-orange-500',
      bgIcone: 'bg-orange-50',
      corIcone: 'text-orange-500',
    },
    {
      titulo: 'Bloqueados',
      valor: dados.animaisBloqueados,
      subtitulo: 'Em tratamento/quarentena',
      Icone: AlertTriangle,
      borda: 'border-red-500',
      bgIcone: 'bg-red-50',
      corIcone: 'text-red-500',
    },

    // Página 2 — status
    {
      titulo: 'Animais Ativos',
      valor: animaisAtivos,
      subtitulo: 'Status ATIVO',
      Icone: HeartPulse,
      borda: 'border-emerald-500',
      bgIcone: 'bg-emerald-50',
      corIcone: 'text-emerald-500',
    },
    {
      titulo: 'Animais Inativos',
      valor: animaisInativos,
      subtitulo: 'Status INATIVO',
      Icone: CircleSlash,
      borda: 'border-gray-500',
      bgIcone: 'bg-gray-100',
      corIcone: 'text-gray-600',
    },
    {
      titulo: 'Em Tratamento',
      valor: animaisEmTratamento,
      subtitulo: 'Situação atual',
      Icone: ShieldAlert,
      borda: 'border-yellow-500',
      bgIcone: 'bg-yellow-50',
      corIcone: 'text-yellow-600',
    },
    {
      titulo: 'Em Quarentena',
      valor: animaisEmQuarentena,
      subtitulo: 'Situação atual',
      Icone: CircleSlash,
      borda: 'border-orange-600',
      bgIcone: 'bg-orange-50',
      corIcone: 'text-orange-600',
    },

    // Página 3 — saídas
    {
      titulo: 'Vendidos',
      valor: animaisVendidos,
      subtitulo: 'Saídas por venda',
      Icone: BadgeCheck,
      borda: 'border-indigo-500',
      bgIcone: 'bg-indigo-50',
      corIcone: 'text-indigo-500',
    },
    {
      titulo: 'Mortos',
      valor: animaisMortos,
      subtitulo: 'Saídas por morte',
      Icone: Scale,
      borda: 'border-gray-500',
      bgIcone: 'bg-gray-100',
      corIcone: 'text-gray-600',
    },
    {
      titulo: 'Transferidos',
      valor: animaisTransferidos,
      subtitulo: 'Saídas por transferência',
      Icone: ArrowLeftRight,
      borda: 'border-sky-500',
      bgIcone: 'bg-sky-50',
      corIcone: 'text-sky-500',
    },
    {
      titulo: '% Ativos',
      valor: `${pctAtivos}%`,
      subtitulo: 'Do total da espécie',
      Icone: Percent,
      borda: 'border-lime-500',
      bgIcone: 'bg-lime-50',
      corIcone: 'text-lime-600',
    },

    // Página 4 — indicadores
    {
      titulo: 'Peso Médio',
      valor:
        dados.pesoMedio !== null && dados.pesoMedio !== undefined ? (
          <PesoFormatado pesoKg={dados.pesoMedio} />
        ) : (
          '-'
        ),
      subtitulo: 'Média da espécie',
      Icone: TrendingUp,
      borda: 'border-purple-500',
      bgIcone: 'bg-purple-50',
      corIcone: 'text-purple-500',
    },
    {
      titulo: 'Bloqueados (%)',
      valor:
        dados.totalAnimais > 0
          ? `${Math.round((dados.animaisBloqueados / dados.totalAnimais) * 100)}%`
          : '0%',
      subtitulo: 'Do total da espécie',
      Icone: AlertTriangle,
      borda: 'border-rose-500',
      bgIcone: 'bg-rose-50',
      corIcone: 'text-rose-500',
    },
    {
      titulo: 'Inativos (%)',
      valor:
        dados.totalAnimais > 0
          ? `${Math.round((animaisInativos / dados.totalAnimais) * 100)}%`
          : '0%',
      subtitulo: 'Do total da espécie',
      Icone: CircleSlash,
      borda: 'border-gray-400',
      bgIcone: 'bg-gray-100',
      corIcone: 'text-gray-500',
    },
    {
      titulo: 'Saídas Totais',
      valor: animaisVendidos + animaisMortos + animaisTransferidos,
      subtitulo: 'Vendidos + mortos + transf.',
      Icone: ArrowLeftRight,
      borda: 'border-amber-500',
      bgIcone: 'bg-amber-50',
      corIcone: 'text-amber-600',
    },
  ];

  // 4 páginas de 4 cards
  const TAMANHO_PAGINA = 4;
  const totalPaginas = Math.ceil(cards.length / TAMANHO_PAGINA);

  const subir = () => setPagina((prev) => (prev - 1 + totalPaginas) % totalPaginas);
  const descer = () => setPagina((prev) => (prev + 1) % totalPaginas);

  const cardsVisiveis = cards.slice(
    pagina * TAMANHO_PAGINA,
    pagina * TAMANHO_PAGINA + TAMANHO_PAGINA
  );

  return (
    <div className="relative pr-10">
      {/* ==========================================
          SETAS (pílula verde, à direita, cima/baixo)
          ========================================== */}
      <div className="absolute right-0 top-1/2 -translate-y-1/2 z-10 flex flex-col gap-2">
        <button
          onClick={subir}
          className="h-7 w-7 rounded-full bg-[#1b4332] hover:bg-[#2d6a4f] text-white shadow-md flex items-center justify-center transition-colors"
          aria-label="Página anterior"
        >
          <ChevronUp size={16} />
        </button>
        <button
          onClick={descer}
          className="h-7 w-7 rounded-full bg-[#1b4332] hover:bg-[#2d6a4f] text-white shadow-md flex items-center justify-center transition-colors"
          aria-label="Próxima página"
        >
          <ChevronDown size={16} />
        </button>
      </div>

      {/* ==========================================
          GRID DE 4 CARDS VISÍVEIS (altura padronizada)
          ========================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cardsVisiveis.map((card, i) => (
          <div
            key={`${card.titulo}-${i}`}
            className={`bg-white h-28 p-4 rounded-lg shadow-sm border-l-4 ${card.borda} flex items-center gap-3`}
          >
            <div className={`w-11 h-11 rounded-full ${card.bgIcone} flex items-center justify-center shrink-0`}>
              <card.Icone size={22} className={card.corIcone} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-gray-500 font-medium truncate">{card.titulo}</p>
              <p className="text-2xl font-bold text-gray-800 leading-tight truncate">{card.valor}</p>
              <p className="text-xs text-gray-400 mt-1 truncate">{card.subtitulo}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}