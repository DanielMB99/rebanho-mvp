'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Trash2, PawPrint, Sprout, Tractor, Wallet, Users, ChevronRight, AlertTriangle } from 'lucide-react';
import { API_URL } from '@/utils/api';

// ==========================================
// COMPONENTE PRINCIPAL (CENTRAL DE LIXEIRAS)
// ==========================================
export default function LixeiraCentral() {
  const [qtdRebanho, setQtdRebanho] = useState<number>(0);
  const [carregando, setCarregando] = useState(true);

  // ==========================================
  // CARREGA A CONTAGEM DO MÓDULO REBANHO
  // (animais + pastos; insumos = 0 por enquanto)
  // ==========================================
  const carregarContagens = async () => {
    setCarregando(true);
    try {
      let total = 0;

      const resAnimais = await fetch(`${API_URL}/api/lixeira/animais`);
      if (resAnimais.ok) {
        const arr = await resAnimais.json();
        total += arr.length;
      }

      const resPastos = await fetch(`${API_URL}/api/lixeira/pastos`);
      if (resPastos.ok) {
        const arr = await resPastos.json();
        total += arr.length;
      }

      // Insumos: backend ainda não existe — soma 0
      setQtdRebanho(total);
    } catch (error) {
      console.error("Erro ao carregar contagens da lixeira:", error);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarContagens();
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
              {carregando ? '...' : qtdRebanho}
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

        {/* CARD FUNCIONÁRIOS */}
        <Link
          href="/lixeira/funcionarios"
          className="group bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:border-rose-400 hover:shadow-md transition-all flex items-center gap-4"
        >
          <div className="w-14 h-14 bg-rose-50 rounded-full flex items-center justify-center">
            <Users className="text-rose-500" size={28} />
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-500 font-medium">Funcionários</p>
            <p className="text-xs text-gray-400 mt-1">Acessar</p>
          </div>
          <ChevronRight className="text-gray-300 group-hover:text-rose-500 transition-colors" size={28} />
        </Link>

      </div>

      {/* AVISO SOBRE LIMPEZA AUTOMÁTICA */}
      <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-r-lg">
        <div className="flex items-center gap-3">
          <AlertTriangle className="text-yellow-600" size={24} />
          <div>
            <p className="font-bold text-yellow-800">Atenção!</p>
            <p className="text-sm text-yellow-700">Itens na lixeira há mais de 90 dias são removidos permanentemente do sistema.</p>
          </div>
        </div>
      </div>

    </div>
  );
}