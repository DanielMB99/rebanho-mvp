'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Beef, Plus, Settings } from 'lucide-react';

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================
export default function ConfiguracoesAnimaisHub() {
  const [especies, setEspecies] = useState<any[]>([]);

  // Busca as espécies cadastradas
  useEffect(() => {
    async function carregarEspecies() {
      const res = await fetch('http://127.0.0.1:3333/api/especies');
      if (res.ok) setEspecies(await res.json());
    }
    carregarEspecies();
  }, []);

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      
      {/* CABEÇALHO */}
      <div className="flex items-center gap-4">
        <Link href="/configuracoes" className="text-gray-500 hover:text-gray-800">
          <ArrowLeft size={24} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Configurações de Animais</h1>
          <p className="text-sm text-gray-500">Selecione uma espécie para gerenciar suas Raças e Categorias.</p>
        </div>
      </div>

      {/* GRID DE CARTÕES */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Cartões Dinâmicos para cada Espécie */}
        {especies.map((esp) => (
          <Link 
            key={esp.id} 
            href={`/configuracoes/animais/${esp.id.toLowerCase()}`}
            className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md hover:border-[#2d6a4f] transition-all group"
          >
            <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4 bg-green-50 text-green-600 group-hover:scale-110 transition-transform">
              <Beef size={32} />
            </div>
            <h2 className="text-lg font-bold text-gray-800 mb-1 group-hover:text-[#1b4332] transition-colors">
              {esp.nome}
            </h2>
            <p className="text-sm text-gray-500">
              Gerenciar Raças e Categorias
            </p>
          </Link>
        ))}

        {/* Cartão para Gerenciar as Espécies */}
        <Link 
          href="/configuracoes/animais/especies"
          className="bg-gray-50 p-6 rounded-lg shadow-sm border-2 border-dashed border-gray-300 hover:border-[#2d6a4f] hover:bg-white transition-all group flex flex-col items-center justify-center text-center"
        >
          <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4 bg-gray-200 text-gray-500 group-hover:bg-green-50 group-hover:text-green-600 transition-colors">
            <Settings size={32} />
          </div>
          <h2 className="text-lg font-bold text-gray-700 mb-1 group-hover:text-[#1b4332] transition-colors">
            Gerenciar Espécies
          </h2>
          <p className="text-sm text-gray-500">
            Adicionar ou remover espécies do sistema.
          </p>
        </Link>

      </div>
    </div>
  );
}