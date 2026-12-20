'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Warehouse,
  Fence,
  Sprout,
  Tractor,
  CircleDollarSign,
  Users,
  Settings,
  Trash2,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

// ==========================================
// TIPOS
// ==========================================
type SidebarProps = {
  nomeFazenda: string;
  badgeLixeira: number;
  gestor: boolean; // ADMIN ou GERENTE
};

// ==========================================
// COMPONENTE
// ==========================================
export default function Sidebar({ nomeFazenda, badgeLixeira, gestor }: SidebarProps) {
  const pathname = usePathname();
  const [isExpanded, setIsExpanded] = useState(true);

  useEffect(() => {
    const salvo = localStorage.getItem('sidebar_expandida');
    if (salvo === 'false') setIsExpanded(false);
  }, []);

  const toggleSidebar = () => {
    setIsExpanded((prev) => {
      const novo = !prev;
      localStorage.setItem('sidebar_expandida', String(novo));
      return novo;
    });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(href + '/');
  };

  const itemClass = (href: string) =>
    `flex items-center px-4 py-3 transition-colors border-l-4 ${
      isActive(href)
        ? 'bg-[#2d6a4f] border-green-300 text-white'
        : 'border-transparent hover:bg-[#2d6a4f] text-gray-200 hover:text-white'
    }`;

  const tooltipClass = `absolute left-full ml-2 px-2 py-1 rounded bg-gray-900 text-white text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50`;

  return (
    <aside
      className={`bg-[#1b4332] text-white flex flex-col shadow-xl transition-all duration-300 ${
        isExpanded ? 'w-64' : 'w-20'
      }`}
    >
      {/* Logo e botão de recolher */}
      <div className="h-20 flex items-center justify-between border-b border-[#2d6a4f] px-4">
        {isExpanded && (
          <Link
            href="/inicial"
            className="text-2xl font-bold tracking-wider hover:text-green-300 transition-colors"
          >
            Agrologix
          </Link>
        )}
        <button
          onClick={toggleSidebar}
          className="text-gray-300 hover:text-white focus:outline-none p-1 rounded hover:bg-[#2d6a4f] transition-colors"
          title={isExpanded ? 'Recolher menu (Ctrl+B)' : 'Expandir menu (Ctrl+B)'}
        >
          {isExpanded ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}
        </button>
      </div>

      {/* Menu principal */}
      <nav className="flex-1 py-6 space-y-1 overflow-y-auto">

        {/* Visão Geral → /visao */}
        <Link
          href="/visao"
          className={`relative group ${itemClass('/visao')}`}
          title={isExpanded ? undefined : 'Visão Geral'}
        >
          <LayoutDashboard size={26} className="min-w-[26px]" />
          {isExpanded && <span className="font-medium ml-3">Visão Geral</span>}
          {!isExpanded && <span className={tooltipClass}>Visão Geral</span>}
        </Link>

        {/* Animais e Rebanho */}
        <Link
          href="/rebanho"
          className={`relative group ${itemClass('/rebanho')}`}
          title={isExpanded ? undefined : 'Animais e Rebanho'}
        >
          <Fence size={26} className="min-w-[26px]" />
          {isExpanded && <span className="font-medium ml-3">Animais e Rebanho</span>}
          {!isExpanded && <span className={tooltipClass}>Animais e Rebanho</span>}
        </Link>

        {/* Plantação */}
        <Link
          href="/plantacao"
          className={`relative group ${itemClass('/plantacao')}`}
          title={isExpanded ? undefined : 'Plantação e Safras'}
        >
          <Sprout size={26} className="min-w-[26px]" />
          {isExpanded && <span className="font-medium ml-3">Plantação e Safras</span>}
          {!isExpanded && <span className={tooltipClass}>Plantação e Safras</span>}
        </Link>

        {/* Maquinários */}
        <Link
          href="/maquinario"
          className={`relative group ${itemClass('/maquinario')}`}
          title={isExpanded ? undefined : 'Maquinários'}
        >
          <Tractor size={26} className="min-w-[26px]" />
          {isExpanded && <span className="font-medium ml-3">Maquinários</span>}
          {!isExpanded && <span className={tooltipClass}>Maquinários</span>}
        </Link>

        {/* Insumos */}
        <Link
          href="/insumos"
          className={`relative group ${itemClass('/insumos')}`}
          title={isExpanded ? undefined : 'Insumos'}
        >
          <Package size={26} className="min-w-[26px]" />
          {isExpanded && <span className="font-medium ml-3">Insumos</span>}
          {!isExpanded && <span className={tooltipClass}>Insumos</span>}
        </Link>

        {/* Financeiro */}
        <Link
          href="/financeiro"
          className={`relative group ${itemClass('/financeiro')}`}
          title={isExpanded ? undefined : 'Financeiro'}
        >
          <CircleDollarSign size={26} className="min-w-[26px]" />
          {isExpanded && <span className="font-medium ml-3">Financeiro</span>}
          {!isExpanded && <span className={tooltipClass}>Financeiro</span>}
        </Link>

        {/* Funcionários: só gestores, por causa dos salários */}
        {gestor && (
          <Link
            href="/funcionarios"
            className={`relative group ${itemClass('/funcionarios')}`}
            title={isExpanded ? undefined : 'Funcionários'}
          >
            <Users size={26} className="min-w-[26px]" />
            {isExpanded && <span className="font-medium ml-3">Funcionários</span>}
            {!isExpanded && <span className={tooltipClass}>Funcionários</span>}
          </Link>
        )}

      </nav>

      {/* Rodapé */}
      <div className="p-4 border-t border-[#2d6a4f] space-y-2">
        <div className={`flex ${isExpanded ? 'flex-row gap-4' : 'flex-col items-center gap-3'}`}>

          <Link
            href="/configuracoes"
            className={`relative group flex items-center transition-colors ${
              isActive('/configuracoes') ? 'text-white' : 'text-gray-300 hover:text-white'
            }`}
            title={isExpanded ? undefined : 'Configurações'}
          >
            <Settings size={20} />
            {isExpanded && <span className="text-sm ml-2">Configurações</span>}
            {!isExpanded && <span className={tooltipClass}>Configurações</span>}
          </Link>

          <Link
            href="/lixeira"
            className={`relative group flex items-center transition-colors ${
              isActive('/lixeira') ? 'text-white' : 'text-gray-300 hover:text-white'
            }`}
            title={isExpanded ? undefined : 'Lixeira'}
          >
            <div className="relative">
              <Trash2 size={20} />
              {badgeLixeira > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">
                  {badgeLixeira > 99 ? '99+' : badgeLixeira}
                </span>
              )}
            </div>
            {isExpanded && <span className="text-sm ml-2">Lixeira</span>}
            {!isExpanded && <span className={tooltipClass}>Lixeira</span>}
          </Link>
        </div>

        {isExpanded && (
          <div className="text-xs text-gray-400 text-center pt-2">
            {nomeFazenda} © 2026
          </div>
        )}
      </div>
    </aside>
  );
}