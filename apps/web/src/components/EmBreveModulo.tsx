'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import Link from 'next/link';
import { ArrowLeft, AlertTriangle, Construction } from 'lucide-react';
import { LucideIcon } from 'lucide-react';

// ==========================================
// PROPS
// ==========================================
type EmBreveModuloProps = {
  titulo: string;           // Ex.: "Plantação & Safras"
  descricao: string;        // Ex.: "Módulo de plantação e safras"
  Icone: LucideIcon;        // Ícone do módulo (lucide)
  corIcone: string;         // Classe tailwind da cor do ícone (ex.: "text-green-500")
  corFundoIcone: string;    // Classe tailwind do fundo do círculo (ex.: "bg-green-50")
  voltarHref?: string;      // Rota do botão voltar (default "/inicial")
  voltarTexto?: string;     // Texto do botão voltar (default "Voltar")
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
  voltarHref = '/inicial',
  voltarTexto = 'Voltar',
}: EmBreveModuloProps) {
  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">

      {/* CABEÇALHO */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-center gap-4">
        <Link href={voltarHref} className="text-gray-400 hover:text-gray-800 transition-colors">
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
          Este módulo ainda está em desenvolvimento.
          Em breve você poderá gerenciar tudo por aqui.
        </p>
        <Link
          href={voltarHref}
          className="mt-6 bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-5 py-2 rounded-lg text-sm font-bold transition-colors flex items-center gap-2"
        >
          <ArrowLeft size={16} /> {voltarTexto}
        </Link>
      </div>

      {/* AVISO SOBRE LIMPEZA AUTOMÁTICA — mantido apenas se quiser; aqui removi pois é específico da lixeira */}
    </div>
  );
}