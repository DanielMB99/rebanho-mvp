'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { Pencil, Trash2 } from 'lucide-react';

// ==========================================
// TIPOS
// ==========================================
type DetalhesAnimalAcoesProps = {
  excluindo: boolean;
  onExcluir: () => void;
  onEditar: () => void;
};

// ==========================================
// COMPONENTE: RODAPÉ DO CARD (AÇÕES)
// ==========================================
export default function DetalhesAnimalAcoes({
  excluindo,
  onExcluir,
  onEditar,
}: DetalhesAnimalAcoesProps) {
  return (
    // VISUAL: rodapé (espaçamento, linha superior, fundo cinza claro, botões à direita)
    <div className="p-4 border-t border-gray-200 flex justify-end gap-3 bg-gray-50">

      {/* VISUAL: botão Excluir
          fundo vermelho claro (bg-red-50)
          hover vermelho mais claro (hover:bg-red-100)
          texto vermelho escuro (text-red-700)
          borda vermelha clara (border-red-200)
          cantos arredondados (rounded-lg)
          fonte pequena (text-sm)
          translúcido quando desabilitado (disabled:opacity-50) */}
      <button
        onClick={onExcluir}
        disabled={excluindo}
        className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors disabled:opacity-50"
      >
        <Trash2 size={16} /> {excluindo ? 'Excluindo...' : 'Excluir'}
      </button>

      {/* VISUAL: botão Editar
          fundo verde da marca (bg-[#1b4332])
          hover verde mais claro (hover:bg-[#2d6a4f])
          texto branco (text-white)
          espaçamento px-6 py-2
          cantos arredondados (rounded-lg) */}
      <button
        onClick={onEditar}
        className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-6 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
      >
        <Pencil size={16} /> Editar
      </button>

    </div>
  );
}