'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { API_URL } from '@/utils/api';

// ==========================================
// TIPOS
// ==========================================
type AbaRacasProps = {
  especie: string;
  racas: any[];
  recarregar: () => void;
  onMensagem: (texto: string, tipo: 'sucesso' | 'erro') => void;
};

// ==========================================
// COMPONENTE
// ==========================================
export default function AbaRacas({
  especie,
  racas,
  recarregar,
  onMensagem,
}: AbaRacasProps) {
  const [novaRaca, setNovaRaca] = useState('');

  const adicionarRaca = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!novaRaca.trim()) return;

    await fetch(`${API_URL}/api/racas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome: novaRaca.trim().toUpperCase(), especieId: especie }),
    });

    setNovaRaca('');
    onMensagem('Raça adicionada!', 'sucesso');
    recarregar();
  };

  const excluirRaca = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir?')) return;
    await fetch(`${API_URL}/api/racas/${id}`, { method: 'DELETE' });
    recarregar();
  };

  return (
    <div className="space-y-6">
      {/* FORM DE ADICIONAR */}
      <form onSubmit={adicionarRaca} className="flex gap-3 bg-gray-50 p-4 rounded-lg border border-gray-200">
        <input
          type="text"
          placeholder="Nova Raça (ex: NELORE)"
          className="flex-1 border border-gray-300 rounded-md p-2 text-sm uppercase text-gray-900 focus:ring-2 focus:ring-[#2d6a4f] focus:outline-none"
          value={novaRaca}
          onChange={(e) => setNovaRaca(e.target.value)}
        />
        <button
          type="submit"
          className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-6 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2"
        >
          <Plus size={16} /> Adicionar
        </button>
      </form>

      {/* LISTA */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {racas.map((r) => (
          <div
            key={r.id}
            className="flex justify-between items-center bg-white p-3 border border-gray-200 rounded-md shadow-sm"
          >
            <span className="font-medium text-gray-700">{r.nome}</span>
            <button
              onClick={() => excluirRaca(r.id)}
              className="text-red-400 hover:text-red-600 transition-colors"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
        {racas.length === 0 && (
          <p className="text-gray-400 text-sm col-span-2 text-center py-4">
            Nenhuma raça cadastrada.
          </p>
        )}
      </div>
    </div>
  );
}