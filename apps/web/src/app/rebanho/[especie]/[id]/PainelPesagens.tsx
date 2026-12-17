'use client';

// ==========================================
// HISTÓRICO DE PESAGENS DO ANIMAL
// ==========================================
import { useState } from 'react';
import { AlertCircle, Plus, Scale, Trash2 } from 'lucide-react';
import { useUnidades } from '../../../../contexts/UnidadesContext';
import { API_URL } from '@/utils/api';
import { formatarData, hojeLocal } from '@/utils/datas';
import { pesoParaKg, rotuloPeso } from '@/utils/unidades';

const UM_DIA = 24 * 60 * 60 * 1000;

// Ganho médio diário (kg/dia) em relação à pesagem anterior
function ganhoDiario(atual: any, anterior: any): number | null {
  if (!anterior) return null;
  const dias = (new Date(atual.data).getTime() - new Date(anterior.data).getTime()) / UM_DIA;
  return dias > 0 ? (atual.peso - anterior.peso) / dias : null;
}

export default function PainelPesagens({ animal, unidadePeso, onAtualizado }: {
  animal: any;
  unidadePeso?: string | null;
  onAtualizado: () => void;
}) {
  const { unidadePeso: unidadeGeral, formatarPesoEspecie } = useUnidades();
  const unidade = unidadePeso || unidadeGeral;
  const pesagens: any[] = animal.pesagens || [];
  const [data, setData] = useState(hojeLocal);
  const [peso, setPeso] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const enviar = async (caminho: string, opcoes: RequestInit) => {
    setErro('');
    setSalvando(true);
    try {
      const res = await fetch(`${API_URL}/api/animais/${animal.id}/pesagens${caminho}`, opcoes);
      if (!res.ok) {
        const corpo = await res.json().catch(() => ({}));
        throw new Error(corpo.error || 'Erro ao salvar pesagem.');
      }
      onAtualizado();
      return true;
    } catch (error: any) {
      setErro(error.message || 'Erro ao salvar pesagem.');
      return false;
    } finally {
      setSalvando(false);
    }
  };

  const registrar = async (e: React.FormEvent) => {
    e.preventDefault();
    const mesmoDia = pesagens.find((p) => p.data.slice(0, 10) === data);
    if (mesmoDia && !confirm(`Já há pesagem em ${formatarData(data)}. Substituir?`)) return;

    const ok = await enviar('', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data, peso: pesoParaKg(peso, unidade) }),
    });
    if (ok) setPeso('');
  };

  const excluir = (p: any) => {
    if (!confirm(`Excluir a pesagem de ${formatarData(p.data)}?`)) return;
    enviar(`/${p.id}`, { method: 'DELETE' });
  };

  return (
    <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-4">
      <h2 className="text-lg font-bold text-[#1b4332] flex items-center gap-2">
        <Scale size={20} /> Pesagens
      </h2>

      {erro && (
        <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-medium border border-red-200 flex items-center gap-2">
          <AlertCircle size={18} /> {erro}
        </div>
      )}

      <form onSubmit={registrar} className="flex flex-wrap items-end gap-3">
        <label className="text-xs font-semibold text-gray-600 uppercase">
          Data
          <input
            type="date"
            required
            value={data}
            onChange={(e) => setData(e.target.value)}
            className="block mt-1 border border-gray-300 rounded-lg p-2 text-sm text-gray-900"
          />
        </label>
        <label className="text-xs font-semibold text-gray-600 uppercase">
          {animal.registro === 'GRUPO' ? 'Peso médio por cabeça' : 'Peso'} ({rotuloPeso(unidade)})
          <input
            type="number"
            required
            min="0.001"
            step="any"
            value={peso}
            onChange={(e) => setPeso(e.target.value)}
            className="block mt-1 border border-gray-300 rounded-lg p-2 text-sm text-gray-900"
          />
        </label>
        <button
          type="submit"
          disabled={salvando}
          className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 disabled:opacity-50"
        >
          <Plus size={16} /> Registrar
        </button>
      </form>

      {pesagens.length === 0 ? (
        <p className="text-sm text-gray-500 italic">Nenhuma pesagem registrada.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="p-3 font-semibold">Data</th>
                <th className="p-3 font-semibold">Peso</th>
                <th className="p-3 font-semibold">Ganho por dia</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-gray-800">
              {pesagens.map((p, i) => {
                const ganho = ganhoDiario(p, pesagens[i + 1]);
                return (
                  <tr key={p.id}>
                    <td className="p-3">{formatarData(p.data)}</td>
                    <td className="p-3 font-medium">{formatarPesoEspecie(p.peso, unidadePeso)}</td>
                    <td className={`p-3 ${ganho !== null && ganho < 0 ? 'text-red-700 font-bold' : ''}`}>
                      {ganho === null
                        ? '-'
                        : `${ganho.toLocaleString('pt-BR', { maximumFractionDigits: 3, signDisplay: 'exceptZero' })} kg`}
                    </td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        onClick={() => excluir(p)}
                        disabled={salvando}
                        aria-label={`Excluir pesagem de ${formatarData(p.data)}`}
                        className="text-gray-400 hover:text-red-600 disabled:opacity-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
