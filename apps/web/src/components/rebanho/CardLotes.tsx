'use client';

// ==========================================
// CARDS DE LOTES — ícone Warehouse
// ==========================================
import { Warehouse, Users, History, Pencil, Trash2, CalendarDays, ArrowRightLeft } from 'lucide-react';
import { formatarData } from '@/utils/datas';

export default function CardLotes({
  itens,
  pastos,
  onAbrirAnimais,
  onAbrirHistorico,
  onEditar,
  onExcluir,
  onMoverPasto,
}: {
  itens: any[];
  pastos?: any[];
  onAbrirAnimais?: (item: any) => void;
  onAbrirHistorico?: (item: any) => void;
  onEditar?: (item: any) => void;
  onExcluir?: (item: any) => void;
  onMoverPasto?: (item: any) => void;
}) {
  const lista = itens || [];

  if (lista.length === 0) {
    return (
      <div className="text-center py-10 text-gray-400 italic">
        Nenhum lote cadastrado.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {lista.map((l) => {
        const encerrado = !!l.fim;
        const temaCabecalho = encerrado
          ? 'bg-gradient-to-r from-gray-600 to-gray-500'
          : 'bg-gradient-to-r from-[#1b4332] to-[#2d6a4f]';

        return (
          <div
            key={l.id}
            className="rounded-2xl shadow-sm border border-gray-100 bg-white overflow-hidden hover:shadow-md transition-shadow"
          >
            <div className={`p-4 text-white ${temaCabecalho}`}>
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-bold flex items-center gap-2 leading-tight">
                  <Warehouse size={18} /> {l.nome}
                </h3>
                {encerrado && (
                  <span className="text-[10px] font-bold bg-white/20 px-2 py-0.5 rounded-full shrink-0">
                    ENCERRADO
                  </span>
                )}
              </div>
              <p className="text-[11px] text-white/75 mt-1">
                {l.descricao || 'Sem descrição'}
              </p>
            </div>

            <div className="p-4 space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm">
                  <p className="text-[10px] text-gray-600 font-bold uppercase flex items-center gap-1 mb-1">
                    <Users size={10} /> Cabeças
                  </p>
                  <p className="text-base font-bold text-gray-900">{l.cabecas ?? 0}</p>
                </div>
                <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm">
                  <p className="text-[10px] text-gray-600 font-bold uppercase flex items-center gap-1 mb-1">
                    <CalendarDays size={10} /> Início
                  </p>
                  <p className="text-sm font-bold text-gray-900">{formatarData(l.inicio)}</p>
                </div>
              </div>

              <div className="bg-white/70 rounded-lg p-2.5 border border-gray-100">
                <p className="text-[10px] text-gray-600 font-bold uppercase mb-1">Encerramento</p>
                <p className="text-xs text-gray-700 font-medium">
                  {l.fim ? formatarData(l.fim) : 'Em aberto'}
                </p>
              </div>

              {l.ciclo?.nome && (
                <div className="bg-white/70 rounded-lg p-2.5 border border-gray-100">
                  <p className="text-[10px] text-gray-600 font-bold uppercase mb-1">Ciclo</p>
                  <p className="text-xs text-gray-700 font-medium">{l.ciclo.nome}</p>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={encerrado}
                  onClick={() => onAbrirAnimais?.(l)}
                  className="flex items-center gap-1 text-xs font-bold text-[#1b4332] hover:text-[#2d6a4f] disabled:opacity-40"
                >
                  <Users size={14} /> Membros
                </button>
                {!encerrado && onMoverPasto && (
                  <button
                    type="button"
                    onClick={() => onMoverPasto(l)}
                    className="flex items-center gap-1 text-xs font-bold text-gray-600 hover:text-gray-900"
                    title="Mover lote para pasto"
                  >
                    <ArrowRightLeft size={14} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onAbrirHistorico?.(l)}
                  className="flex items-center gap-1 text-xs font-bold text-gray-600 hover:text-gray-900"
                  title="Histórico de movimentação"
                >
                  <History size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => onEditar?.(l)}
                  className="flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-gray-800"
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => onExcluir?.(l)}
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