'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState } from 'react';
import { Inter } from 'next/font/google';
import './globals.css';
import { 
  LayoutDashboard, 
  Beef, 
  Sprout, 
  Tractor, 
  CircleDollarSign, 
  Users, 
  Settings, 
  Trash2, 
  PanelLeftClose, 
  PanelLeftOpen 
} from 'lucide-react';

const inter = Inter({ subsets: ["latin"] });

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <html lang="pt-BR">
      <body className={`${inter.className} flex h-screen bg-gray-100 text-gray-900`}>
        
        {/* ==========================================
            BARRA LATERAL (SIDEBAR)
            ========================================== */}
        <aside 
          className={`bg-[#1b4332] text-white flex flex-col shadow-xl transition-all duration-300 ${
            isExpanded ? 'w-64' : 'w-20'
          }`}
        >
          
          {/* Logo e Botão de Recolher */}
          <div className="h-20 flex items-center justify-between border-b border-[#2d6a4f] px-4">
            {isExpanded && (
              <a href="/inicial" className="text-2xl font-bold tracking-wider hover:text-green-300 transition-colors">
                Agrologix
              </a>
            )}
            <button 
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-gray-300 hover:text-white focus:outline-none p-1 rounded hover:bg-[#2d6a4f] transition-colors"
              title={isExpanded ? 'Recolher menu' : 'Expandir menu'}
            >
              {isExpanded ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}
            </button>
          </div>

          {/* MENU PRINCIPAL */}
          <nav className="flex-1 py-6 space-y-2 overflow-y-auto">
            
            {/* Visão Geral */}
            <a href="/" className="flex items-center px-4 py-3 hover:bg-[#2d6a4f] transition-colors" title="Visão Geral">
              <LayoutDashboard size={24} className="min-w-[24px]" />
              {isExpanded && <span className="font-medium ml-3">Visão Geral</span>}
            </a>
            
            {/* Animais e Rebanho */}
            <a href="/rebanho" className="flex items-center px-4 py-3 hover:bg-[#2d6a4f] transition-colors" title="Animais e Rebanho">
              <Beef size={24} className="min-w-[24px]" />
              {isExpanded && <span className="font-medium ml-3">Animais e Rebanho</span>}
            </a>
            
            {/* Plantação */}
            <a href="#" className="flex items-center px-4 py-3 hover:bg-[#2d6a4f] transition-colors text-gray-300" title="Plantação & Safras">
              <Sprout size={24} className="min-w-[24px]" />
              {isExpanded && <span className="font-medium ml-3">Plantação & Safras</span>}
            </a>
            
            {/* Maquinários */}
            <a href="#" className="flex items-center px-4 py-3 hover:bg-[#2d6a4f] transition-colors text-gray-300" title="Maquinários">
              <Tractor size={24} className="min-w-[24px]" />
              {isExpanded && <span className="font-medium ml-3">Maquinários</span>}
            </a>
            
            {/* Financeiro */}
            <a href="#" className="flex items-center px-4 py-3 hover:bg-[#2d6a4f] transition-colors text-gray-300" title="Financeiro">
              <CircleDollarSign size={24} className="min-w-[24px]" />
              {isExpanded && <span className="font-medium ml-3">Financeiro</span>}
            </a>

            {/* Funcionários */}
            <a href="#" className="flex items-center px-4 py-3 hover:bg-[#2d6a4f] transition-colors text-gray-300" title="Funcionários">
              <Users size={24} className="min-w-[24px]" />
              {isExpanded && <span className="font-medium ml-3">Funcionários</span>}
            </a>

          </nav>

          {/* ==========================================
              RODAPÉ DA SIDEBAR (Configurações e Lixeira)
              ========================================== */}
          <div className="p-4 border-t border-[#2d6a4f] space-y-2">
            <div className={`flex ${isExpanded ? 'flex-row gap-4' : 'flex-col items-center gap-3'}`}>
              
              {/* LINK CORRIGIDO PARA /configuracoes */}
              <a href="/configuracoes" className="flex items-center text-gray-300 hover:text-white transition-colors" title="Configurações">
                <Settings size={20} />
                {isExpanded && <span className="text-sm ml-2">Configurações</span>}
              </a>

              <a href="/rebanho/lixeira" className="flex items-center text-gray-300 hover:text-white transition-colors" title="Lixeira">
                <Trash2 size={20} />
                {isExpanded && <span className="text-sm ml-2">Lixeira</span>}
              </a>
            </div>

            {isExpanded && (
              <div className="text-xs text-gray-400 text-center pt-2">
                Fazenda Ativa © 2026
              </div>
            )}
          </div>
        </aside>

        {/* ==========================================
            ÁREA PRINCIPAL (DIREITA)
            ========================================== */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <header className="h-16 bg-white shadow-sm flex items-center justify-between px-8 z-10">
            <h2 className="text-lg font-semibold text-gray-700">Módulo Geral de Gestão</h2>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span>Fazenda Ativa</span>
              <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
            </div>
          </header>

          <main className="flex-1 overflow-auto p-8">
            {children}
          </main>
        </div>

      </body>
    </html>
  );
}