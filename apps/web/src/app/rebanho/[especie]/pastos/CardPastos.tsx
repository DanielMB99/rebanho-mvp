'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { Warehouse, Lock, AlertTriangle } from 'lucide-react';
import AreaFormatada from '../../../../components/AreaFormatada';

// ==========================================
// HELPERS DE COR/LABEL
// ==========================================
function corFinalidade(finalidade: string) {
  const f = String(finalidade || 'EM PRODUCAO').toUpperCase();
  if (f === 'QUARENTENA') return 'bg-orange-100 text-orange-800 border-orange-200';
  if (f === 'TRATAMENTO') return 'bg-yellow-100 text-yellow-800 border-yellow-200';
  if (f === 'ISOLAMENTO') return 'bg-red-100 text-red-800 border-red-200';
  return 'bg-green-100 text-green-800 border-green-200';
}

function labelFinalidade(finalidade: string) {
  const f = String(finalidade || 'EM PRODUCAO').toUpperCase();
  if (f === 'EM PRODUCAO' || f === 'PRODUÇÃO') return 'PRODUÇÃO';
  return f;
}

function corStatus(status: string) {
  const s = String(status || '').toUpperCase();
  if (s === 'BLOQUEADO') return 'bg-red-100 text-red-800 border-red-200';
  if (s === 'INATIVO') return 'bg-gray-100 text-gray-700 border-gray-200';
  return 'bg-green-100 text-green-800 border-green-200';
}

// ==========================================
// COMPONENTE
// ==========================================
export default function CardPastos({
  pastos,
  onCliqueDuplo,
}: {
  pastos: any[];
  onCliqueDuplo?: (pasto: any) => void;
}) {
  const lista = pastos || [];

  if (lista.length === 0) {
    return (
      <div className="text-center py-10 text-gray-400 italic">
        Nenhum pasto cadastrado.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {lista.map((p: any) => {
        const bloqueado = String(p.status).toUpperCase() === 'BLOQUEADO';
        const finalidade = String(p.finalidade || 'EM PRODUCAO').toUpperCase();

        return (
          <div
            key={p.id}
            onDoubleClick={() => onCliqueDuplo && onCliqueDuplo(p)}
            className={`bg-white p-5 rounded-xl shadow-sm border cursor-pointer hover:border-[#2d6a4f] hover:shadow-md transition-all ${
              bloqueado ? 'border-red-300' : 'border-gray-200'
            }`}
            title="Clique duplo para abrir as ações"
          >
            {/* CABEÇALHO DO CARD */}
            <div className="flex items-start justify-between mb-3">
              <h3 className="text-lg font-bold text-[#1b4332] flex items-center gap-2">
                <Warehouse size={18} /> {p.nome}
              </h3>

              {bloqueado && (
                <span className="flex items-center gap-1 text-xs font-bold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                  <Lock size={12} /> BLOQUEADO
                </span>
              )}
            </div>

            {/* INFORMAÇÕES */}
            <div className="space-y-1 text-sm text-gray-700 mb-3">
              <p>
                <strong>Área:</strong> <AreaFormatada areaHa={p.hectares} />
              </p>
              <p>
                <strong>Tipo:</strong> {p.tipo}
              </p>
              <p>
                <strong>Situação:</strong> {p.situacao}
              </p>
              <p>
                <strong>Espécies:</strong>{' '}
                {(p.especies || []).map((e: any) => e.nome).join(', ') || '-'}
              </p>
              <p>
                <strong>Animais:</strong> {p._count?.animais ?? 0}
              </p>
            </div>

            {/* SELOS */}
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-2 py-1 rounded-full text-xs font-bold border ${corFinalidade(finalidade)}`}
              >
                {labelFinalidade(finalidade)}
              </span>

              <span
                className={`px-2 py-1 rounded-full text-xs font-bold border ${corStatus(p.status)}`}
              >
                {p.status}
              </span>
            </div>

            {/* ALERTAS */}
            {bloqueado && (
              <div className="mt-3 flex items-start gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded p-2">
                <AlertTriangle size={14} className="mt-0.5" />
                <span>Pasto BLOQUEADO: não pode receber animais.</span>
              </div>
            )}

            {finalidade !== 'EM PRODUCAO' && finalidade !== 'EM PRODUÇÃO' && (
              <div className="mt-2 flex items-start gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
                <AlertTriangle size={14} className="mt-0.5" />
                <span>
                  Pasto de <strong>{labelFinalidade(finalidade)}</strong>: recebe apenas animais na situação
                  compatível.
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}