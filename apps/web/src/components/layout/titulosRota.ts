// ==========================================
// MAPA DE TÍTULOS E ÍCONES POR ROTA
// Usado pelo Header para mostrar o nome do módulo
// igual ao da sidebar, com ícone.
// ==========================================
import {
  LayoutDashboard,
  PawPrint,
  Fence,
  Sprout,
  Tractor,
  CircleDollarSign,
  Users,
  Settings,
  Trash2,
  Warehouse,
  Package,
} from 'lucide-react';

export type TituloRota = {
  prefixo: string;
  titulo: string;
  Icone: any;
};

export const TITULOS_ROTA: TituloRota[] = [
  { prefixo: '/rebanho', titulo: 'Animais e Rebanho', Icone: Fence },
  { prefixo: '/plantacao', titulo: 'Plantação & Safras', Icone: Sprout },
  { prefixo: '/maquinario', titulo: 'Maquinários', Icone: Tractor },
  { prefixo: '/financeiro', titulo: 'Financeiro', Icone: CircleDollarSign },
  { prefixo: '/funcionarios', titulo: 'Funcionários', Icone: Users },
  { prefixo: '/insumos', titulo: 'Insumos', Icone: Package },
  { prefixo: '/configuracoes', titulo: 'Configurações', Icone: Settings },
  { prefixo: '/lixeira', titulo: 'Lixeira', Icone: Trash2 },
  { prefixo: '/inicial', titulo: 'Início', Icone: Warehouse },
  { prefixo: '/', titulo: 'Visão Geral', Icone: LayoutDashboard },
];

// Retorna o título + ícone da rota atual
export function obterTituloRota(pathname: string): TituloRota {
  return (
    TITULOS_ROTA.find(
      (r) => pathname === r.prefixo || pathname.startsWith(r.prefixo + '/')
    ) || TITULOS_ROTA[TITULOS_ROTA.length - 1]
  );
}