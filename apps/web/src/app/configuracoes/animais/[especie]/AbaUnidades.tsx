'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useEffect, useState } from 'react';
import { Save, Weight, Ruler } from 'lucide-react';

// ==========================================
// PROPS
// ==========================================
type AbaUnidadesProps = {
  especie: string;
  onMensagem: (texto: string, tipo: 'sucesso' | 'erro') => void;
};

// ==========================================
// COMPONENTE
// ==========================================
export default function AbaUnidades({ especie, onMensagem }: AbaUnidadesProps) {
  const [unidadePeso, setUnidadePeso] = useState('KG');
  const [unidadeArea, setUnidadeArea] = useState('HECTARE');
  const [carregando, setCarregando] = useState(true);

  // Carrega valores atuais da espécie
  useEffect(() => {
    const carregar = async () => {
      try {
        const res = await fetch('http://127.0.0.1:3333/api/especies');
        if (res.ok) {
          const lista = await res.json();
          const obj = lista.find((e: any) => e.id === especie);
          if (obj) {
            setUnidadePeso(obj.unidadePeso || 'KG');
            setUnidadeArea(obj.unidadeArea || 'HECTARE');
          }
        }
      } finally {
        setCarregando(false);
      }
    };
    carregar();
  }, [especie]);

  // Salva no banco
  const salvar = async () => {
    const res = await fetch(`http://127.0.0.1:3333/api/especies/${especie}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ unidadePeso, unidadeArea }),
    });

    if (res.ok) {
      onMensagem('Unidades salvas com sucesso!', 'sucesso');
    } else {
      onMensagem('Erro ao salvar unidades.', 'erro');
    }
  };

  if (carregando) {
    return <p className="text-gray-400">Carregando...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* PESO */}
        <div className="border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3 border-b pb-2">
            <Weight size={20} className="text-[#1b4332]" />
            <h3 className="font-bold text-gray-800">Unidade de Peso</h3>
          </div>
          <select
            className="w-full border border-gray-300 rounded p-2 text-sm text-gray-900 bg-white"
            value={unidadePeso}
            onChange={(e) => setUnidadePeso(e.target.value)}
          >
            <option value="KG">Quilogramas (kg)</option>
            <option value="ARROBA">Arrobas (@)</option>
          </select>
        </div>

        {/* ÁREA */}
        <div className="border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3 border-b pb-2">
            <Ruler size={20} className="text-[#1b4332]" />
            <h3 className="font-bold text-gray-800">Unidade de Área</h3>
          </div>
          <select
            className="w-full border border-gray-300 rounded p-2 text-sm text-gray-900 bg-white"
            value={unidadeArea}
            onChange={(e) => setUnidadeArea(e.target.value)}
          >
            <option value="HECTARE">Hectares (ha)</option>
            <option value="KM2">Quilômetros² (km²)</option>
            <option value="M2">Metros² (m²)</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={salvar}
          className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-6 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
        >
          <Save size={16} /> Salvar Unidades
        </button>
      </div>
    </div>
  );
}