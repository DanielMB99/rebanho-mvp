'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState, useEffect } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';
import { API_URL } from '@/utils/api';

// ==========================================
// TIPOS
// ==========================================
type FormularioCadastroPastoProps = {
  pasto?: any | null;            // se vier, é edição
  especiesDisponiveis: any[];    // lista de espécies para selecionar
  onSalvar: () => void;          // callback após salvar
  onCancelar?: () => void;       // callback de cancelar
};

// ==========================================
// COMPONENTE
// ==========================================
export default function FormularioCadastroPasto({
  pasto,
  especiesDisponiveis,
  onSalvar,
  onCancelar,
}: FormularioCadastroPastoProps) {
  const editando = !!pasto;

  const [formData, setFormData] = useState({
    nome: pasto?.nome || '',
    hectares: pasto?.hectares ?? '',
    situacao: pasto?.situacao || 'EM USO',
    finalidade: pasto?.finalidade || 'EM PRODUCAO',
    especiesIds: (pasto?.especies || []).map((e: any) => e.id),
  });

  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  // ==========================================
  // SELECIONAR/DESELECIONAR ESPÉCIE
  // ==========================================
  const toggleEspecie = (id: string) => {
    setFormData((prev) => {
      const jaTem = prev.especiesIds.includes(id);
      return {
        ...prev,
        especiesIds: jaTem
          ? prev.especiesIds.filter((e: string) => e !== id)
          : [...prev.especiesIds, id],
      };
    });
  };

  // ==========================================
  // SUBMIT
  // ==========================================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');

    if (!formData.nome.trim()) {
      setErro('Informe o nome do pasto.');
      return;
    }
    if (!formData.hectares || Number(formData.hectares) <= 0) {
      setErro('Informe uma área (hectares) válida.');
      return;
    }
    if (formData.especiesIds.length === 0) {
      setErro('Selecione pelo menos uma espécie para o pasto.');
      return;
    }

    setSalvando(true);
    try {
      const payload = {
        nome: formData.nome.trim().toUpperCase(),
        hectares: Number(formData.hectares),
        situacao: formData.situacao,
        finalidade: formData.finalidade,
        especiesIds: formData.especiesIds,
      };

      const url = editando
        ? `${API_URL}/api/pastos/${pasto.id}`
        : `${API_URL}/api/pastos`;

      const method = editando ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Erro ao salvar pasto.');
      }

      onSalvar();
    } catch (error: any) {
      setErro(error.message || 'Erro ao salvar pasto.');
    } finally {
      setSalvando(false);
    }
  };

  const inputClass =
    'w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 bg-white focus:ring-2 focus:ring-[#2d6a4f] focus:outline-none';
  const labelClass = 'block text-xs font-semibold text-gray-600 uppercase mb-1';

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-4 border-b pb-2">
        <h2 className="text-xl font-bold text-[#1b4332]">
          {editando ? `Editar Pasto — ${pasto.nome}` : 'Novo Pasto / Lote'}
        </h2>
        {onCancelar && (
          <button onClick={onCancelar} className="text-gray-400 hover:text-gray-700">
            <X size={20} />
          </button>
        )}
      </div>

      {erro && (
        <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4 text-sm font-medium border border-red-200 flex items-center gap-2">
          <AlertCircle size={18} /> {erro}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* NOME E ÁREA */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Nome do Pasto *</label>
            <input
              type="text"
              className={`${inputClass} uppercase`}
              value={formData.nome}
              onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
              placeholder="EX: PASTO CENTRAL"
              required
            />
          </div>
          <div>
            <label className={labelClass}>Área (hectares) *</label>
            <input
              type="number"
              step="0.1"
              min="0"
              className={inputClass}
              value={formData.hectares}
              onChange={(e) => setFormData({ ...formData, hectares: e.target.value })}
              placeholder="EX: 20.5"
              required
            />
          </div>
        </div>

        {/* SITUAÇÃO E FINALIDADE */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Situação</label>
            <select
              className={`${inputClass} uppercase`}
              value={formData.situacao}
              onChange={(e) => setFormData({ ...formData, situacao: e.target.value })}
            >
              <option value="EM USO">EM USO</option>
              <option value="EM DESCANSO">EM DESCANSO</option>
              <option value="EM REFORMA">EM REFORMA</option>
              <option value="ALUGADO">ALUGADO</option>
              <option value="BLOQUEADO">BLOQUEADO</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Finalidade</label>
            <select
              className={`${inputClass} uppercase`}
              value={formData.finalidade}
              onChange={(e) => setFormData({ ...formData, finalidade: e.target.value })}
            >
              <option value="EM PRODUCAO">PRODUÇÃO</option>
              <option value="QUARENTENA">QUARENTENA</option>
              <option value="TRATAMENTO">TRATAMENTO</option>
              <option value="ISOLAMENTO">ISOLAMENTO</option>
            </select>
            <p className="text-[11px] text-gray-400 mt-1">
              Define quais situações de animal o pasto pode receber.
            </p>
          </div>
        </div>

        {/* ESPÉCIES */}
        <div>
          <label className={labelClass}>Espécies permitidas *</label>
          <div className="flex flex-wrap gap-2">
            {especiesDisponiveis.map((esp: any) => {
              const ativo = formData.especiesIds.includes(esp.id);
              return (
                <button
                  type="button"
                  key={esp.id}
                  onClick={() => toggleEspecie(esp.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                    ativo
                      ? 'bg-[#1b4332] text-white border-[#1b4332]'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
                  }`}
                >
                  {esp.nome}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-gray-400 mt-1">
            1 espécie = MONOCULTURA · 2+ = MULTICULTURA (calculado automaticamente).
          </p>
        </div>

        {/* BOTÕES */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          {onCancelar && (
            <button
              type="button"
              onClick={onCancelar}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              Cancelar
            </button>
          )}
          <button
            type="submit"
            disabled={salvando}
            className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-6 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <Save size={16} /> {salvando ? 'Salvando...' : editando ? 'Salvar Alterações' : 'Cadastrar Pasto'}
          </button>
        </div>

      </form>
    </div>
  );
}