'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { Warehouse } from 'lucide-react';

// ==========================================
// COMPONENTE DE CABEÇALHO
// ==========================================
export default function CabecalhoMovimentacao({ 
  especie, 
  selecionadosCount, 
  onAbrirCardLote, 
  onAbrirCardPasto 
}: { 
  especie: string; 
  selecionadosCount: number;
  onAbrirCardLote: () => void;
  onAbrirCardPasto: () => void;
}) {
  return (
    <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center flex-wrap gap-3">
      <div>
        <h2 className="text-lg font-bold text-gray-800">Movimentação de {especie}S</h2>
        <p className="text-xs text-gray-500">Selecione os animais ou dê clique duplo para mover individualmente.</p>
      </div>
      
      <div className="flex items-center gap-3">
        {selecionadosCount > 0 && (
          <button 
            onClick={onAbrirCardLote}
            className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded text-sm font-medium transition-colors"
          >
            Mover {selecionadosCount} Selecionado(s)
          </button>
        )}

        <button 
          onClick={onAbrirCardPasto}
          className="bg-[#2d6a4f] hover:bg-[#1b4332] text-white px-4 py-2 rounded text-sm font-medium transition-colors flex items-center gap-2"
        >
          <Warehouse size={16} /> Mover Pasto Inteiro
        </button>
      </div>
    </div>
  );
}