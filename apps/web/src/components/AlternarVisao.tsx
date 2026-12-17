'use client';

import { LayoutGrid, List } from 'lucide-react';

export type Visao = 'tabela' | 'cards';

const OPCOES = [
  { id: 'tabela' as const, rotulo: 'Tabela', Icone: List },
  { id: 'cards' as const, rotulo: 'Cards', Icone: LayoutGrid },
];

// Botão em pílula que alterna entre tabela e cards
export default function AlternarVisao({ visao, onMudar }: {
  visao: Visao;
  onMudar: (visao: Visao) => void;
}) {
  return (
    <div className="flex bg-[#1b4332] rounded-lg p-1">
      {OPCOES.map(({ id, rotulo, Icone }) => (
        <button
          key={id}
          type="button"
          aria-pressed={visao === id}
          onClick={() => onMudar(id)}
          className={`px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1 transition-all ${
            visao === id ? 'bg-white text-[#1b4332] shadow-sm' : 'text-green-100 hover:text-white'
          }`}
        >
          <Icone size={14} /> {rotulo}
        </button>
      ))}
    </div>
  );
}
