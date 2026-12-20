'use client';

// ==========================================
// HISTÓRICO DE MOVIMENTAÇÕES DO ANIMAL
// Mostra as movimentações de pasto e de lote do animal.
// Reutilizável: aparece na página de detalhes e no modal.
// ==========================================
import { useEffect, useState } from 'react';
import { ArrowRight, MapPin, Warehouse } from 'lucide-react';
import { pedir } from '@/utils/api';
import { formatarData } from '@/utils/datas';

type Movimentacao = {
  id: string;
  tipo: string; // PASTO ou LOTE
  origemId: string | null;
  destinoId: string | null;
  origemLabel: string | null;
  destinoLabel: string | null;
  data: string;
  observacao: string | null;
};

export default function MovimentacoesAnimal({
  animalId,
  limite,
}: {
  animalId: string;
  // Limite opcional (ex.: 5 no modal)
  limite?: number;
}) {
  const [movs, setMovs] = useState<Movimentacao[] | null>(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    pedir(`animais/${animalId}/movimentacoes`)
      .then((r) => setMovs(r.movimentacoes || []))
      .catch((e) => setErro(e.message));
  }, [animalId]);

  if (erro) return <p role="alert" className="text-sm text-red-700">{erro}</p>;
  if (!movs) return <p className="text-sm text-gray-500">Carregando histórico...</p>;

  const lista = limite && limite > 0 ? movs.slice(0, limite) : movs;
  const ocultas = movs.length - lista.length;

  return (
    <section className="bg-white rounded-2xl shadow-sm border border-gray-100">
      <div className="p-4 border-b border-gray-200 flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-gray-800">Movimentações</h2>
        <span className="text-xs text-gray-500">{movs.length} registro(s)</span>
      </div>

      {movs.length === 0 ? (
        <p className="p-8 text-center text-sm text-gray-500">
          Nenhuma movimentação registrada para este animal.
        </p>
      ) : (
        <ul className="divide-y divide-gray-100 text-sm">
          {lista.map((m) => (
            <li key={m.id} className="p-3 flex items-start gap-3">
              {/* Ícone do tipo */}
              <span className="mt-0.5 text-[#1b4332]">
                {m.tipo === 'LOTE' ? <Warehouse size={16} /> : <MapPin size={16} />}
              </span>

              <div className="flex-1">
                {/* Linha: origem -> destino */}
                <div className="flex flex-wrap items-center gap-1.5 text-gray-800">
                  <span className="font-semibold">{m.origemLabel || 'Sem'}</span>
                  <ArrowRight size={14} className="text-gray-400" />
                  <span className="font-semibold">{m.destinoLabel || 'Sem'}</span>
                  <span className="text-[10px] font-bold uppercase text-gray-500 border border-gray-200 rounded-full px-2 py-0.5">
                    {m.tipo}
                  </span>
                </div>

                {/* Data e observação */}
                <div className="text-xs text-gray-500 mt-0.5">
                  {formatarData(m.data)}
                  {m.observacao ? ` · ${m.observacao}` : ''}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {ocultas > 0 && (
        <div className="p-3 border-t border-gray-200 text-xs text-gray-500">
          Mostrando {lista.length} de {movs.length}. Abra a página do animal para ver tudo.
        </div>
      )}
    </section>
  );
}