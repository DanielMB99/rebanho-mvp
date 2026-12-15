'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { X, Pencil, Trash2, Warehouse, Lock, AlertTriangle } from 'lucide-react';
import AreaFormatada from '../../../../components/AreaFormatada';

// ==========================================
// COMPONENTE (CARD DE AÇÕES — abre no clique duplo)
// ==========================================
export default function CardPastosAcoes({
  pasto,
  onFechar,
  onEditar,
  onExcluir,
}: {
  pasto: any;
  onFechar: () => void;
  onEditar: (pasto: any) => void;
  onExcluir: (pasto: any) => void;
}) {
  const bloqueado = String(pasto.status).toUpperCase() === 'BLOQUEADO';

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden border border-gray-100 relative">

        {/* CABEÇALHO */}
        <div className="bg-gradient-to-r from-[#1b4332] to-[#2d6a4f] p-6 text-white relative">
          <button
            onClick={onFechar}
            className="absolute top-4 right-4 text-white/80 hover:text-white hover:bg-white/20 rounded-full p-1 transition-colors"
          >
            <X size={24} />
          </button>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
              <Warehouse size={28} className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{pasto.nome}</h2>
              <p className="text-green-100 text-sm">
                {pasto.tipo} · {pasto.finalidade || 'ATIVO'}
              </p>
            </div>
          </div>
        </div>

        {/* CORPO */}
        <div className="p-6 space-y-4 bg-gray-50/50">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
              <p className="text-xs text-gray-500 font-medium uppercase mb-1">Área</p>
              <p className="text-sm font-bold text-gray-900">
                <AreaFormatada areaHa={pasto.hectares} />
              </p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
              <p className="text-xs text-gray-500 font-medium uppercase mb-1">Situação</p>
              <p className="text-sm font-bold text-gray-900">{pasto.situacao}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
              <p className="text-xs text-gray-500 font-medium uppercase mb-1">Status</p>
              <p className={`text-sm font-bold ${bloqueado ? 'text-red-700' : 'text-[#1b4332]'}`}>
                {pasto.status}
              </p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
              <p className="text-xs text-gray-500 font-medium uppercase mb-1">Animais</p>
              <p className="text-sm font-bold text-gray-900">{pasto._count?.animais ?? 0}</p>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-xs text-gray-500 font-medium uppercase mb-1">Espécies</p>
            <p className="text-sm font-bold text-gray-900">
              {(pasto.especies || []).map((e: any) => e.nome).join(', ') || '-'}
            </p>
          </div>

          {bloqueado && (
            <div className="flex items-start gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded p-2">
              <Lock size={14} className="mt-0.5" />
              <span>Pasto BLOQUEADO: não pode receber animais.</span>
            </div>
          )}

          {pasto.finalidade && pasto.finalidade !== 'ATIVO' && (
            <div className="flex items-start gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
              <AlertTriangle size={14} className="mt-0.5" />
              <span>
                Pasto de <strong>{pasto.finalidade}</strong>: só recebe animais na situação compatível.
              </span>
            </div>
          )}
        </div>

        {/* RODAPÉ */}
        <div className="p-4 border-t border-gray-200 flex justify-end gap-3 bg-white">
          <button
            onClick={() => onExcluir(pasto)}
            className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
          >
            <Trash2 size={16} /> Excluir
          </button>
          <button
            onClick={() => onEditar(pasto)}
            className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-6 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
          >
            <Pencil size={16} /> Editar
          </button>
        </div>

      </div>
    </div>
  );
}