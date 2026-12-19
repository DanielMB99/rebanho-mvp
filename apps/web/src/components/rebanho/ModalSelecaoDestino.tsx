'use client';

// ==========================================
// MODAL DE SELEÇÃO DE DESTINO
// Escolhe UM destino (lote, pasto ou ciclo) com busca e contagem.
// Reutilizável para: adicionar animais a lote/pasto e lotes a ciclo.
// ==========================================
import { useEffect, useMemo, useState } from 'react';
import { X, Search } from 'lucide-react';

export type OpcaoDestino = {
  id: string;
  nome: string;
  // Texto extra opcional (ex.: "12 animais", "5 cabeças", "Pasto CENTRAL")
  detalhe?: string;
  // Desabilita a opção (ex.: pasto BLOQUEADO ou incompatível)
  desabilitado?: boolean;
  motivo?: string;
};

type Props = {
  titulo: string;
  subtitulo?: string;
  placeholderBusca?: string;
  opcoes: OpcaoDestino[];
  // Permite também "sem destino" (null), ex.: "Retirar do pasto"
  permitirSemDestino?: boolean;
  rotuloSemDestino?: string;
  onConfirmar: (destinoId: string | null) => Promise<void> | void;
  onFechar: () => void;
};

export default function ModalSelecaoDestino({
  titulo,
  subtitulo,
  placeholderBusca = 'Buscar...',
  opcoes,
  permitirSemDestino = false,
  rotuloSemDestino = 'Sem destino (retirar)',
  onConfirmar,
  onFechar,
}: Props) {
  const [busca, setBusca] = useState('');
  const [selecionado, setSelecionado] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  // Filtra as opções pela busca
  const filtradas = useMemo(() => {
    const t = busca.trim().toLowerCase();
    if (!t) return opcoes;
    return opcoes.filter(
      (o) =>
        o.nome.toLowerCase().includes(t) ||
        (o.detalhe && o.detalhe.toLowerCase().includes(t))
    );
  }, [opcoes, busca]);

  const confirmar = async () => {
    setErro('');
    if (!selecionado && !permitirSemDestino) {
      setErro('Escolha uma opção.');
      return;
    }
    setSalvando(true);
    try {
      await onConfirmar(selecionado);
    } catch (e: any) {
      setErro(e.message || 'Erro ao confirmar.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    // VISUAL: fundo escurecido com blur, centralizando o modal
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      {/* VISUAL: card do modal (branco, cantos arredondados, sombra forte) */}
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        {/* Cabeçalho */}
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

        {/* Busca */}
        {/* VISUAL: campo com ícone de lupa à esquerda */}
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            autoFocus
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder={placeholderBusca}
            className="w-full border border-gray-300 rounded-lg p-2 pl-9 text-sm text-gray-900"
          />
        </div>

        {/* Lista de opções */}
        <div className="max-h-72 overflow-y-auto border border-gray-200 rounded-lg divide-y divide-gray-100">
          {permitirSemDestino && (
            <label className="flex items-center gap-3 p-3 text-sm cursor-pointer hover:bg-gray-50">
              <input
                type="radio"
                name="destino"
                checked={selecionado === null}
                onChange={() => setSelecionado(null)}
              />
              <span className="font-medium text-gray-700">{rotuloSemDestino}</span>
            </label>
          )}

          {filtradas.length === 0 && !permitirSemDestino && (
            <p className="p-4 text-sm text-gray-500 italic">Nenhuma opção encontrada.</p>
          )}

          {filtradas.map((o) => (
            <label
              key={o.id}
              className={`flex items-start gap-3 p-3 text-sm ${
                o.desabilitado ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:bg-gray-50'
              }`}
              title={o.desabilitado ? o.motivo : undefined}
            >
              <input
                type="radio"
                name="destino"
                checked={selecionado === o.id}
                disabled={o.desabilitado}
                onChange={() => setSelecionado(o.id)}
                className="mt-0.5"
              />
              <span>
                <span className="font-medium text-gray-800">{o.nome}</span>
                {o.detalhe && <span className="block text-xs text-gray-500">{o.detalhe}</span>}
                {o.desabilitado && o.motivo && (
                  <span className="block text-xs text-amber-700">{o.motivo}</span>
                )}
              </span>
            </label>
          ))}
        </div>

        {/* Rodapé */}
        <div className="flex justify-end gap-3 pt-2">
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
            disabled={salvando || (!selecionado && !permitirSemDestino)}
            className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
          >
            {salvando ? 'Salvando...' : 'Confirmar'}
          </button>
        </div>
      </div>
    </div>
  );
}