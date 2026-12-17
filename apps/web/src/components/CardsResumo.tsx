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
  Warehouse,
  Sprout,
  Layers,
  TrendingUp,
  Leaf,
  Grid3x3,
  BarChart3,
  Wrench,
  Truck,
  DollarSign,
  TrendingDown,
  PiggyBank,
  Users,
  Clock,
  UserCheck,
  Plane,
  Wallet,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import { CARDS, calcularContexto, DadosGeral } from './cardsConfig';
import AreaFormatada from './AreaFormatada';
import PesoFormatado from './PesoFormatado';

// ==========================================
// MAPA DE ÍCONES
// ==========================================
const MAPA_ICONES: Record<string, any> = {
  PawPrint, Tractor, Activity, AlertTriangle, HeartPulse, CircleSlash,
  ShieldAlert, BadgeCheck, Scale, ArrowLeftRight, Percent, Warehouse,
  Sprout, Layers, TrendingUp, Leaf, Grid3x3, BarChart3, Wrench, Truck,
  DollarSign, TrendingDown, PiggyBank, Users, Clock, UserCheck, Plane, Wallet,
};

// ==========================================
// TIPOS
// ==========================================
type CardsResumoProps = {
  dados: DadosGeral;
};

// ==========================================
// COMPONENTE
// ==========================================
export default function CardsResumo({ dados }: CardsResumoProps) {
  const [inicio, setInicio] = useState(0);

  // Peso médio geral (média dos pesos médios por espécie)
  const pesosValidos = (dados.pesoMedioFormatado || [])
    .map((p: any) => Number(p.valor))
    .filter((v: number) => !Number.isNaN(v) && v > 0);

  const pesoMedioGeral =
    pesosValidos.length > 0
      ? pesosValidos.reduce((acc, v) => acc + v, 0) / pesosValidos.length
      : null;

  // Contexto para as funções de valor do cardsConfig
  const ctx = calcularContexto(
    dados,
    '', // não usado nos cards (área formatada via componente)
    ''  // não usado nos cards (peso formatado via componente)
  );

  // ------------------------------------------
  // CARROSSEL: 8 VISÍVEIS (2 LINHAS DE 4), ROLA 4 POR CLIQUE
  // ------------------------------------------
  const VISIVEIS = 8;
  const PASSO = 4;
  const cards = CARDS.filter((c) => !c.soGestor || ctx.equipe);
  const total = cards.length;

  const avancar = () => setInicio((prev) => (prev + PASSO) % total);
  const voltar = () => setInicio((prev) => (prev - PASSO + total) % total);

  const visiveis = Array.from({ length: Math.min(VISIVEIS, total) }, (_, i) => {
    return cards[(inicio + i) % total];
  });

  // Renderiza o valor do card, trocando os cards de área/peso por componentes
  const renderValor = (card: any) => {
    if (card.id === 'area-ocupada') {
      return <AreaFormatada areaHa={dados.areaOcupada} />;
    }
    if (card.id === 'peso-medio-geral') {
      return pesoMedioGeral !== null ? <PesoFormatado pesoKg={pesoMedioGeral} /> : '-';
    }
    return card.valor(ctx);
  };

  return (
    <div className="relative pr-10">
      {/* SETAS */}
      <div className="absolute right-0 top-1/2 -translate-y-1/2 z-10 flex flex-col gap-2">
        <button
          onClick={voltar}
          className="h-7 w-7 rounded-full bg-[#1b4332] hover:bg-[#2d6a4f] text-white shadow-md flex items-center justify-center transition-colors"
          aria-label="Rolar para cima"
        >
          <ChevronUp size={16} />
        </button>
        <button
          onClick={avancar}
          className="h-7 w-7 rounded-full bg-[#1b4332] hover:bg-[#2d6a4f] text-white shadow-md flex items-center justify-center transition-colors"
          aria-label="Rolar para baixo"
        >
          <ChevronDown size={16} />
        </button>
      </div>

      {/* GRID DE 8 CARDS VISÍVEIS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {visiveis.map((card, i) => {
          const Icone = MAPA_ICONES[card.icone];
          const valor = renderValor(card);

          return (
            <div
              key={`${card.id}-${i}`}
              className={`bg-white h-28 p-4 rounded-lg shadow-sm border-l-4 ${card.borda} flex items-center gap-3 ${
                card.emBreve ? 'opacity-70' : ''
              }`}
            >
              <div className={`w-11 h-11 rounded-full ${card.bgIcone} flex items-center justify-center shrink-0`}>
                {Icone ? <Icone size={22} className={card.corIcone} /> : null}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-gray-500 font-medium truncate">{card.titulo}</p>
                <p
                  className={`text-2xl font-bold leading-tight truncate ${
                    card.emBreve ? 'text-gray-300' : 'text-gray-800'
                  }`}
                >
                  {valor}
                </p>
                <p className="text-xs text-gray-400 mt-1 truncate">{card.subtitulo}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}