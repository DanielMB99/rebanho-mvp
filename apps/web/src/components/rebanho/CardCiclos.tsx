'use client';

// ==========================================
// CARDS DE CICLOS
// Ícone Repeat, faixa colorida, destaques (lotes/cabeças/início),
// ações (membros, editar, excluir).
// ==========================================
import { Repeat, Users, CalendarDays, Pencil, Trash2, Layers } from 'lucide-react';
import { formatarData } from '@/utils/datas';

export default function CardCiclos({
  itens,
  onEditar,
  onExcluir,
  onAbrirMembros,
}: {
  itens: any[];
  onEditar?: (item: any) => void;
  onExcluir?: (item: any) => void;
  onAbrirMembros?: (item: any) => void;
}) {
  const lista = itens || [];

  if (lista.length === 0) {
    return (
      <div className="text-center py-10 text-gray-400 italic">
        Nenhum ciclo cadastrado.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {lista.map((c) => {
        const encerrado = !!c.fim;
        const temaCabecalho = encerrado
          ? 'bg-gradient-to-r from-gray-600 to-gray-500'
          : 'bg-gradient-to-r from-[#1b4332] to-[#2d6a4f]';

        return (
          <div
            key={c.id}
            className="rounded-2xl shadow-sm border border-gray-100 bg-white overflow-hidden hover:shadow-md transition-shadow"
          >
            <div className={`p-4 text-white ${temaCabecalho}`}>
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-bold flex items-center gap-2 leading-tight">
                  <Repeat size={18} /> {c.nome}
                </h3>
                {encerrado && (
                  <span className="text-[10px] font-bold bg-white/20 px-2 py-0.5 rounded-full shrink-0">
                    ENCERRADO
                  </span>
                )}
              </div>
              <p className="text-[11px] text-white/75 mt-1">
                {c.descricao || 'Sem descrição'}
              </p>
            </div>

            <div className="p-4 space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm">
                  <p className="text-[10px] text-gray-600 font-bold uppercase flex items-center gap-1 mb-1">
                    <Layers size={10} /> Lotes
                  </p>
                  <p className="text-base font-bold text-gray-900">{c._lotes?.length ?? c.totalLotes ?? 0}</p>
                </div>
                <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm">
                  <p className="text-[10px] text-gray-600 font-bold uppercase flex items-center gap-1 mb-1">
                    <Users size={10} /> Cabeças
                  </p>
                  <p className="text-base font-bold text-gray-900">{c.cabecas ?? 0}</p>
                </div>
              </div>

              <div className="bg-white/70 rounded-lg p-2.5 border border-gray-100">
                <p className="text-[10px] text-gray-600 font-bold uppercase flex items-center gap-1 mb-1">
                  <CalendarDays size={10} /> Início
                </p>
                <p className="text-xs text-gray-700 font-medium">{formatarData(c.inicio)}</p>
              </div>

              <div className="bg-white/70 rounded-lg p-2.5 border border-gray-100">
                <p className="text-[10px] text-gray-600 font-bold uppercase mb-1">Encerramento</p>
                <p className="text-xs text-gray-700 font-medium">
                  {c.fim ? formatarData(c.fim) : 'Em aberto'}
                </p>
              </div>

              <div className="bg-white/70 rounded-lg p-2.5 border border-gray-100">
                <p className="text-[10px] text-gray-600 font-bold uppercase mb-1">Lotes do ciclo</p>
                <p className="text-xs text-gray-700 font-medium">
                  {(c._lotes || []).map((l: any) => l.nome).join(', ') || '-'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={encerrado}
                  onClick={() => onAbrirMembros?.(c)}
                  className="flex items-center gap-1 text-xs font-bold text-[#1b4332] hover:text-[#2d6a4f] disabled:opacity-40"
                >
                  <Users size={14} /> Membros
                </button>
                <button
                  type="button"
                  onClick={() => onEditar?.(c)}
                  className="flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-gray-800"
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => onExcluir?.(c)}
                  className="flex items-center gap-1 text-xs font-bold text-red-600 hover:text-red-800"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}