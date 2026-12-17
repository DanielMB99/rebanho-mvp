'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Trash2, PawPrint, Sprout, Tractor, Wallet, Users, Package, ChevronRight } from 'lucide-react';
import { pedir } from '@/utils/api';

// ==========================================
// COMPONENTE PRINCIPAL (CENTRAL DE LIXEIRAS)
// ==========================================
export default function LixeiraCentral() {
  const [contagem, setContagem] = useState<any | null>(null);

  useEffect(() => {
    pedir('lixeira/contagem').then(setContagem).catch(() => {});
  }, []);

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================
  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">

      {/* CABEÇALHO */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-center gap-4">
        <Link href="/inicial" className="text-gray-400 hover:text-gray-800 transition-colors">
          <ArrowLeft size={28} />
        </Link>
        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center">
          <Trash2 size={32} className="text-red-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Lixeira</h1>
          <p className="text-sm text-gray-500">Escolha o módulo para restaurar itens excluídos.</p>
        </div>
      </div>

      {/* CARDS POR MÓDULO */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        {/* CARD REBANHO */}
        <Link
          href="/lixeira/rebanho"
          className="group bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:border-blue-400 hover:shadow-md transition-all flex items-center gap-4"
        >
          <div className="w-14 h-14 bg-blue-50 rounded-full flex items-center justify-center">
            <PawPrint className="text-blue-500" size={28} />
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-500 font-medium">Rebanho</p>
            <p className="text-3xl font-bold text-gray-800">
              {contagem ? contagem.animais + contagem.pastos : '...'}
            </p>
            <p className="text-xs text-gray-400">itens excluídos</p>
          </div>
          <ChevronRight className="text-gray-300 group-hover:text-blue-500 transition-colors" size={28} />
        </Link>

        {/* CARD PLANTAÇÃO */}
        <Link
          href="/lixeira/plantacao"
          className="group bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:border-green-400 hover:shadow-md transition-all flex items-center gap-4"
        >
          <div className="w-14 h-14 bg-green-50 rounded-full flex items-center justify-center">
            <Sprout className="text-green-500" size={28} />
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-500 font-medium">Plantação</p>
            <p className="text-xs text-gray-400 mt-1">Acessar</p>
          </div>
          <ChevronRight className="text-gray-300 group-hover:text-green-500 transition-colors" size={28} />
        </Link>

        {/* CARD MAQUINÁRIO */}
        <Link
          href="/lixeira/maquinario"
          className="group bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:border-amber-400 hover:shadow-md transition-all flex items-center gap-4"
        >
          <div className="w-14 h-14 bg-amber-50 rounded-full flex items-center justify-center">
            <Tractor className="text-amber-500" size={28} />
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-500 font-medium">Maquinário</p>
            <p className="text-xs text-gray-400 mt-1">Acessar</p>
          </div>
          <ChevronRight className="text-gray-300 group-hover:text-amber-500 transition-colors" size={28} />
        </Link>

        {/* CARD FINANCEIRO */}
        <Link
          href="/lixeira/financeiro"
          className="group bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:border-purple-400 hover:shadow-md transition-all flex items-center gap-4"
        >
          <div className="w-14 h-14 bg-purple-50 rounded-full flex items-center justify-center">
            <Wallet className="text-purple-500" size={28} />
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-500 font-medium">Financeiro</p>
            <p className="text-xs text-gray-400 mt-1">Acessar</p>
          </div>
          <ChevronRight className="text-gray-300 group-hover:text-purple-500 transition-colors" size={28} />
        </Link>

        {/* CARD INSUMOS */}
        <Link
          href="/lixeira/insumos"
          className="group bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:border-amber-400 hover:shadow-md transition-all flex items-center gap-4"
        >
          <div className="w-14 h-14 bg-amber-50 rounded-full flex items-center justify-center">
            <Package className="text-amber-500" size={28} />
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-500 font-medium">Insumos</p>
            <p className="text-3xl font-bold text-gray-800">{contagem?.insumos ?? '...'}</p>
            <p className="text-xs text-gray-400">itens excluídos</p>
          </div>
          <ChevronRight className="text-gray-300 group-hover:text-amber-500 transition-colors" size={28} />
        </Link>

        {/* CARD FUNCIONÁRIOS (só gestores recebem a contagem) */}
        {typeof contagem?.funcionarios === 'number' && (
          <Link
            href="/lixeira/funcionarios"
            className="group bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:border-rose-400 hover:shadow-md transition-all flex items-center gap-4"
          >
            <div className="w-14 h-14 bg-rose-50 rounded-full flex items-center justify-center">
              <Users className="text-rose-500" size={28} />
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-500 font-medium">Funcionários</p>
              <p className="text-3xl font-bold text-gray-800">{contagem.funcionarios}</p>
              <p className="text-xs text-gray-400">itens excluídos</p>
            </div>
            <ChevronRight className="text-gray-300 group-hover:text-rose-500 transition-colors" size={28} />
          </Link>
        )}

      </div>

      {/* RETENÇÃO */}
      <p className="text-sm text-gray-500">
        Os itens ficam na lixeira até serem restaurados. Nada é apagado automaticamente.
      </p>

    </div>
  );
}