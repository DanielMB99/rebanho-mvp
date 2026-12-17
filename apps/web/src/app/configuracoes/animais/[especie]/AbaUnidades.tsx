'use client';

// ==========================================
// UNIDADES DE PESO E ÁREA DA ESPÉCIE
// Vazio segue a unidade geral, de Configurações > Unidades.
// ==========================================
import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { pedir } from '@/utils/api';

const campo =
  'block w-full mt-2 border border-gray-300 rounded p-2 text-sm text-gray-900 bg-white font-normal';

export default function AbaUnidades({ especie, onMensagem }: {
  especie: string;
  onMensagem: (texto: string, tipo: 'sucesso' | 'erro') => void;
}) {
  const [unidadePeso, setUnidadePeso] = useState('');
  const [unidadeArea, setUnidadeArea] = useState('');
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    pedir('especies')
      .then((lista) => {
        const atual = lista.find((e: any) => e.id === especie);
        setUnidadePeso(atual?.unidadePeso || '');
        setUnidadeArea(atual?.unidadeArea || '');
        setCarregando(false);
      })
      .catch((e) => onMensagem(e.message, 'erro'));
  }, [especie]);

  const salvar = async () => {
    try {
      await pedir(`especies/${especie}`, 'PUT', { unidadePeso, unidadeArea });
      onMensagem('Unidades salvas com sucesso!', 'sucesso');
    } catch (e: any) {
      onMensagem(e.message, 'erro');
    }
  };

  if (carregando) return <p className="text-gray-400">Carregando...</p>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <label className="border rounded-lg p-4 font-bold text-gray-800">
          Unidade de peso
          <select className={campo} value={unidadePeso} onChange={(e) => setUnidadePeso(e.target.value)}>
            <option value="">Seguir a unidade geral</option>
            <option value="KG">Quilogramas (kg)</option>
            <option value="ARROBA">Arrobas (@)</option>
          </select>
        </label>
        <label className="border rounded-lg p-4 font-bold text-gray-800">
          Unidade de área
          <select className={campo} value={unidadeArea} onChange={(e) => setUnidadeArea(e.target.value)}>
            <option value="">Seguir a unidade geral</option>
            <option value="HECTARE">Hectares (ha)</option>
            <option value="KM2">Quilômetros² (km²)</option>
            <option value="M2">Metros² (m²)</option>
          </select>
        </label>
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
