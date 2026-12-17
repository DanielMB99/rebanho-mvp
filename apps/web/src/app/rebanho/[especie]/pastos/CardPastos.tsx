'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { Warehouse, Lock, AlertTriangle, PawPrint, Ruler, PauseCircle } from 'lucide-react';
import { useUnidades } from '../../../../contexts/UnidadesContext';
import { corFinalidade, labelFinalidade, corStatus, temaCardPasto } from './helpersPastos';

// ==========================================
// COMPONENTE
// ==========================================
export default function CardPastos({
  pastos,
  onCliqueDuplo,
  unidadeAreaEspecie,
}: {
  pastos: any[];
  onCliqueDuplo?: (pasto: any) => void;
  unidadeAreaEspecie?: string | null;
}) {
  const lista = pastos || [];
  const { formatarAreaEspecie } = useUnidades();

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
        const qtdAnimais = p._count?.animais ?? 0;
        const tema = temaCardPasto(p);

        return (
          <div
            key={p.id}
            onDoubleClick={() => onCliqueDuplo && onCliqueDuplo(p)}
            className={`rounded-xl shadow-sm border cursor-pointer hover:shadow-lg hover:border-[#2d6a4f] transition-all overflow-hidden ${tema.border} ${tema.body}`}
            title="Clique duplo para abrir as ações"
          >
            {/* CABEÇALHO COM GRADIENTE */}
            <div className={`p-4 ${tema.header}`}>
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-bold text-white flex items-center gap-2 leading-tight">
                  <Warehouse size={18} /> {p.nome}
                </h3>
                {bloqueado && (
                  <span className="flex items-center gap-1 text-[10px] font-bold text-red-700 bg-white px-2 py-0.5 rounded-full shrink-0">
                    <Lock size={10} /> BLOQ.
                  </span>
                )}
              </div>
              <p className="text-[11px] text-white/75 mt-1 tracking-wide">
                {p.tipo} · {p.situacao}
              </p>
            </div>

            {/* CORPO */}
            <div className="p-4 space-y-3">

              {/* DESTAQUES: ÁREA E ANIMAIS */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm">
                  <p className="text-[10px] text-gray-400 font-bold uppercase flex items-center gap-1 mb-1">
                    <Ruler size={10} /> Área
                  </p>
                  <p className="text-base font-bold text-gray-900">
                    {formatarAreaEspecie(p.hectares, unidadeAreaEspecie)}
                  </p>
                </div>
                <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm">
                  <p className="text-[10px] text-gray-400 font-bold uppercase flex items-center gap-1 mb-1">
                    <PawPrint size={10} /> Animais
                  </p>
                  <p className="text-base font-bold text-gray-900">{qtdAnimais}</p>
                </div>
              </div>

              {/* ESPÉCIES */}
              <div className="bg-white/70 rounded-lg p-2.5 border border-gray-100">
                <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Espécies</p>
                <p className="text-xs text-gray-700 font-medium leading-snug">
                  {(p.especies || []).map((e: any) => e.nome).join(', ') || '-'}
                </p>
              </div>

              {/* SELOS */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${corFinalidade(finalidade)}`}>
                  {labelFinalidade(finalidade)}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${corStatus(p.status)}`}>
                  {p.status}
                </span>
              </div>

              {/* ALERTAS */}
              {bloqueado && (
                <div className="flex items-start gap-1.5 text-[10px] text-red-700 bg-red-50 border border-red-200 rounded-lg p-2">
                  <AlertTriangle size={12} className="mt-0.5 shrink-0" />
                  <span>Pasto BLOQUEADO: não recebe animais.</span>
                </div>
              )}

              {String(p.situacao).toUpperCase() === 'EM DESCANSO' && !bloqueado && (
                <div className="flex items-start gap-1.5 text-[10px] text-slate-600 bg-slate-100 border border-slate-200 rounded-lg p-2">
                  <PauseCircle size={12} className="mt-0.5 shrink-0" />
                  <span>Pasto em DESCANSO: não recebe animais no momento.</span>
                </div>
              )}

              {finalidade !== 'EM PRODUCAO' && finalidade !== 'EM PRODUÇÃO' && !bloqueado && (
                <div className="flex items-start gap-1.5 text-[10px] text-amber-700 bg-amber-50/70 border border-amber-200 rounded-lg p-2">
                  <AlertTriangle size={12} className="mt-0.5 shrink-0" />
                  <span>Recebe apenas animais em situação compatível.</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}