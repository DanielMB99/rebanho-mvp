'use client';

// ==========================================
// MODAL DE SELEÇÃO DE VÁRIOS ITENS
// Busca + checkboxes + "Marcar todos visíveis" + "Limpar".
// Reutilizável para: animais do lote, animais do pasto, lotes do ciclo.
// ==========================================
import { useEffect, useMemo, useState } from 'react';
import { X, Search } from 'lucide-react';

export type ItemSelecao = {
  id: string;
  titulo: string;      // ex.: "0717 — LULU"
  subtitulo?: string;  // ex.: "NOVILHO · 150 kg · PASTO CENTRAL"
  desabilitado?: boolean;
  motivo?: string;
  aviso?: string;      // ex.: "Sairá de outro lote se marcado"
};

type Props = {
  titulo: string;
  subtitulo?: string;
  placeholderBusca?: string;
  itens: ItemSelecao[];
  // IDs já selecionados ao abrir
  selecionadosIniciais?: string[];
  onConfirmar: (ids: string[]) => Promise<void> | void;
  onFechar: () => void;
};

export default function ModalSelecaoAnimais({
  titulo,
  subtitulo,
  placeholderBusca = 'Buscar...',
  itens,
  selecionadosIniciais = [],
  onConfirmar,
  onFechar,
}: Props) {
  const [busca, setBusca] = useState('');
  const [marcados, setMarcados] = useState<Set<string>>(new Set(selecionadosIniciais));
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  // Sempre que os selecionados iniciais mudarem (abrir outro destino), reinicia
  useEffect(() => {
    setMarcados(new Set(selecionadosIniciais));
  }, [selecionadosIniciais]);

  const filtrados = useMemo(() => {
    const t = busca.trim().toLowerCase();
    if (!t) return itens;
    return itens.filter(
      (i) =>
        i.titulo.toLowerCase().includes(t) ||
        (i.subtitulo && i.subtitulo.toLowerCase().includes(t))
    );
  }, [itens, busca]);

  const alternar = (id: string) => {
    const novo = new Set(marcados);
    if (!novo.delete(id)) novo.add(id);
    setMarcados(novo);
  };

  const marcarVisiveis = () => {
    const novo = new Set(marcados);
    for (const i of filtrados) {
      if (!i.desabilitado) novo.add(i.id);
    }
    setMarcados(novo);
  };

  const limpar = () => setMarcados(new Set());

  const confirmar = async () => {
    setErro('');
    setSalvando(true);
    try {
      await onConfirmar(Array.from(marcados));
    } catch (e: any) {
      setErro(e.message || 'Erro ao salvar.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-gray-800">{titulo}</h3>
            {subtitulo && <p className="text-xs text-gray-500 mt-0.5">{subtitulo}</p>}
          </div>
          <button
            type="button"
            onClick={onFechar}
            className="text-gray-600 hover:text-gray-900 rounded-full p-1 hover:bg-gray-100"
            title="Fechar"
          >
            <X size={20} />
          </button>
        </div>

        {erro && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-2">{erro}</p>
        )}

        {/* Busca + ações de marcar/limpar */}
        <div className="flex flex-wrap gap-2 items-center">
          <div className="relative flex-1 min-w-56">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              autoFocus
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder={placeholderBusca}
              className="w-full border border-gray-300 rounded-lg p-2 pl-9 text-sm text-gray-900"
            />
          </div>
          <button
            type="button"
            onClick={marcarVisiveis}
            className="text-sm font-medium text-[#1b4332] px-2"
          >
            Marcar visíveis
          </button>
          <button
            type="button"
            onClick={limpar}
            className="text-sm text-gray-600 px-2"
          >
            Limpar
          </button>
        </div>

        {/* Lista de itens */}
        <div className="max-h-80 overflow-y-auto border border-gray-200 rounded-lg divide-y divide-gray-100">
          {filtrados.length === 0 && (
            <p className="p-4 text-sm text-gray-500 italic">Nenhum item encontrado.</p>
          )}
          {filtrados.map((i) => (
            <label
              key={i.id}
              className={`flex items-start gap-3 p-3 text-sm ${
                i.desabilitado ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:bg-gray-50'
              }`}
              title={i.desabilitado ? i.motivo : undefined}
            >
              <input
                type="checkbox"
                checked={marcados.has(i.id)}
                disabled={i.desabilitado}
                onChange={() => alternar(i.id)}
                className="mt-0.5"
              />
              <span>
                <span className="font-semibold text-gray-800">{i.titulo}</span>
                {i.subtitulo && <span className="block text-xs text-gray-500">{i.subtitulo}</span>}
                {i.aviso && <span className="block text-xs text-amber-700">{i.aviso}</span>}
                {i.desabilitado && i.motivo && (
                  <span className="block text-xs text-red-700">{i.motivo}</span>
                )}
              </span>
            </label>
          ))}
        </div>

        {/* Rodapé */}
        <div className="flex items-center justify-between gap-3 pt-2">
          <span className="text-xs text-gray-500">{marcados.size} selecionado(s)</span>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onFechar}
              className="px-4 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-100"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={confirmar}
              disabled={salvando}
              className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
            >
              {salvando ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}