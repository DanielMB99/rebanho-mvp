'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useEffect, useState } from 'react';
import { LayoutGrid } from 'lucide-react';
import {
  CAMPOS_FORMULARIO,
  ROTULOS_SEM_PASTO_PADRAO,
  montarFormularioConfigFinal,
} from './formularioHelpers';
import { API_URL } from '@/utils/api';

// ==========================================
// TIPOS
// ==========================================
type AbaFormularioProps = {
  especie: string;
  camposSelecionados: string[];
  setCamposSelecionados: (ids: string[]) => void;
  rotuloSemPasto: string;
  setRotuloSemPasto: (v: string) => void;
  formularioConfigAtual: any | null;
  onSalvarConfig: (configFinal: any) => void;
  onMensagem: (texto: string, tipo: 'sucesso' | 'erro') => void;
};

// ==========================================
// COMPONENTE
// ==========================================
export default function AbaFormulario({
  especie,
  camposSelecionados,
  setCamposSelecionados,
  rotuloSemPasto,
  setRotuloSemPasto,
  formularioConfigAtual,
  onSalvarConfig,
  onMensagem,
}: AbaFormularioProps) {
  const [registroPadrao, setRegistroPadrao] = useState('');

  useEffect(() => {
    fetch(`${API_URL}/api/especies`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : []))
      .then((todas) =>
        setRegistroPadrao(todas.find((e: any) => e.id === especie)?.registroPadrao || 'INDIVIDUAL')
      )
      .catch(() => setRegistroPadrao('')); // vazio: não é enviado ao salvar
  }, [especie]);

  const salvarFormulario = async () => {
    try {
      // Busca o config atual da espécie (para mesclar)
      const resEsp = await fetch(`${API_URL}/api/especies`, { cache: 'no-store' });
      const todas = resEsp.ok ? await resEsp.json() : [];
      const obj = todas.find((e: any) => e.id === especie);
      const configAtual = obj?.formularioConfig ?? formularioConfigAtual;

      const configFinal = montarFormularioConfigFinal(
        configAtual,
        camposSelecionados,
        rotuloSemPasto,
        especie
      );

      const res = await fetch(`${API_URL}/api/especies/${especie}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formularioConfig: configFinal,
          ...(registroPadrao && { registroPadrao }),
        }),
      });

      if (!res.ok) throw new Error('Erro ao salvar configuração.');

      onSalvarConfig(configFinal);
      onMensagem('Configuração de formulário salva com sucesso!', 'sucesso');
    } catch (error: any) {
      onMensagem(error.message || 'Erro ao salvar.', 'erro');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-2">
        <LayoutGrid className="text-[#1b4332]" size={20} />
        <h2 className="text-lg font-bold text-gray-800">Personalizar Formulário</h2>
      </div>
      <p className="text-sm text-gray-500 mb-4">
        Selecione quais campos aparecerão na tela de cadastro de {especie}.
      </p>

      {/* RÓTULO DE "SEM PASTO" */}
      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
        <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
          Rótulo quando o animal está sem pasto/lote
        </label>
        <input
          type="text"
          className="w-full border border-gray-300 rounded-md p-2 text-sm uppercase text-gray-900 focus:ring-2 focus:ring-[#2d6a4f] focus:outline-none"
          value={rotuloSemPasto}
          onChange={(e) => setRotuloSemPasto(e.target.value)}
          placeholder={ROTULOS_SEM_PASTO_PADRAO[especie] || 'SEM PASTO'}
        />
        <p className="text-[11px] text-gray-400 mt-1">
          Exibido na lista, nos detalhes e na movimentação quando o animal não está vinculado a
          nenhum pasto/lote.
        </p>
      </div>

      {/* TIPO DE REGISTRO */}
      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
        <label htmlFor="registroPadrao" className="block text-xs font-semibold text-gray-600 uppercase mb-1">
          Novo cadastro começa como
        </label>
        <select
          id="registroPadrao"
          className="w-full border border-gray-300 rounded-md p-2 text-sm text-gray-900 bg-white"
          value={registroPadrao}
          onChange={(e) => setRegistroPadrao(e.target.value)}
        >
          {!registroPadrao && <option value="">Carregando...</option>}
          <option value="INDIVIDUAL">Animal identificado (chip, brinco ou anilha)</option>
          <option value="GRUPO">Grupo com quantidade (galpão, tanque)</option>
          <option value="COLMEIA">Colmeia, com rainha e revisões (abelhas)</option>
        </select>
        <p className="text-[11px] text-gray-400 mt-1">Animal e grupo podem ser trocados em cada cadastro. Colmeia vale para toda a espécie.</p>
      </div>

      {/* CAMPOS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {CAMPOS_FORMULARIO.map((campo) => (
          <label
            key={campo.id}
            className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
          >
            <input
              type="checkbox"
              checked={Array.isArray(camposSelecionados) && camposSelecionados.includes(campo.id)}
              onChange={(e) => {
                const atual = Array.isArray(camposSelecionados) ? camposSelecionados : [];
                if (e.target.checked) setCamposSelecionados([...atual, campo.id]);
                else setCamposSelecionados(atual.filter((id) => id !== campo.id));
              }}
              className="w-4 h-4 text-[#1b4332] rounded focus:ring-[#1b4332]"
            />
            <span className="text-sm font-medium text-gray-700">{campo.label}</span>
          </label>
        ))}
      </div>

      <div className="pt-6 border-t border-gray-200">
        <button
          onClick={salvarFormulario}
          className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-6 py-2 rounded-md text-sm font-medium transition-colors"
        >
          Salvar Configuração de Formulário
        </button>
      </div>
    </div>
  );
}