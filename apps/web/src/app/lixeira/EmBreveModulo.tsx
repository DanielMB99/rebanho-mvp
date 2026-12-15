'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import Link from 'next/link';
import { ArrowLeft, Trash2, AlertTriangle, Construction } from 'lucide-react';
import { LucideIcon } from 'lucide-react';

// ==========================================
// PROPS
// ==========================================
type EmBreveModuloProps = {
  titulo: string;         // Ex.: "Lixeira - Plantação"
  descricao: string;      // Ex.: "Restauração de itens da Plantação"
  Icone: LucideIcon;      // Ícone do módulo (lucide)
  corIcone: string;       // Classe tailwind da cor do ícone (ex.: "text-green-500")
  corFundoIcone: string;  // Classe tailwind do fundo do círculo (ex.: "bg-green-50")
};

// ==========================================
// COMPONENTE
// ==========================================
export default function EmBreveModulo({
  titulo,
  descricao,
  Icone,
  corIcone,
  corFundoIcone,
}: EmBreveModuloProps) {
  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">

      {/* CABEÇALHO */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-center gap-4">
        <Link href="/lixeira" className="text-gray-400 hover:text-gray-800 transition-colors">
          <ArrowLeft size={28} />
        </Link>
        <div className={`w-16 h-16 ${corFundoIcone} rounded-full flex items-center justify-center`}>
          <Icone size={32} className={corIcone} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{titulo}</h1>
          <p className="text-sm text-gray-500">{descricao}</p>
        </div>
      </div>

      {/* CONTEÚDO EM BREVE */}
      <div className="bg-white p-10 rounded-lg shadow-sm border border-gray-200 flex flex-col items-center justify-center text-center min-h-[300px]">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <Construction size={40} className="text-gray-400" />
        </div>
        <h2 className="text-xl font-bold text-gray-700">Em breve</h2>
        <p className="text-sm text-gray-500 mt-2 max-w-md">
          A lixeira deste módulo ainda está em desenvolvimento.
          Assim que o módulo for lançado, os itens excluídos aparecerão aqui.
        </p>
        <Link
          href="/lixeira"
          className="mt-6 bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-5 py-2 rounded-lg text-sm font-bold transition-colors flex items-center gap-2"
        >
          <Trash2 size={16} /> Voltar para a Lixeira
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