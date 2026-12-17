'use client';

// ==========================================
// PARA ONDE VAI O CUSTO: gasto geral ou uma ou mais cadeias
// Usado em despesas, aplicação de insumos e pagamentos.
// ==========================================
import { Plus } from 'lucide-react';
import { formatarReais } from '@/utils/custos';
import { formatarQuantidade } from '@/utils/insumos';
import DestinoDespesa, { Destino, destinoNovo } from './DestinoDespesa';

export type Destinos = { geral: boolean; lista: Destino[] };

export const destinosNovos = (geral = false): Destinos => ({ geral, lista: [destinoNovo()] });

// Formato que a API espera. Insumos dividem a quantidade; o resto, o valor.
export function destinosParaApi({ geral, lista }: Destinos, total: string, unidade?: string) {
  if (geral) return [];
  return lista.map(({ itemId, valor, alvo, alvoId, rateio, informado }) => ({
    itemId,
    [unidade ? 'quantidade' : 'valor']: lista.length === 1 ? total : valor,
    alvo,
    alvoId,
    rateio,
    informado,
  }));
}

export default function EditorDestinos({
  destinos,
  cadeias,
  total,
  unidade,
  onMudar,
}: {
  destinos: Destinos;
  cadeias: any[];
  total: string;
  unidade?: string; // do insumo; sem ela, o que se divide é dinheiro
  onMudar: (destinos: Destinos) => void;
}) {
  const { geral, lista } = destinos;
  const formatar = (v: number | string) =>
    unidade ? formatarQuantidade(v, unidade) : formatarReais(v);

  // Em milésimos, para não acumular erro de ponto flutuante
  const milesimos = (v: string) => Math.round(Number(v || 0) * 1000);
  const distribuido = lista.reduce((acc, d) => acc + milesimos(d.valor), 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-6 text-sm text-gray-800">
        <label className="flex items-center gap-2">
          <input type="radio" name="tipo" checked={!geral} onChange={() => onMudar({ geral: false, lista })} />
          Custo de uma ou mais cadeias
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" name="tipo" checked={geral} onChange={() => onMudar({ geral: true, lista })} />
          Gasto geral da fazenda (entra uma vez, no fechamento)
        </label>
      </div>

      {!geral && (
        <div className="space-y-3">
          {lista.map((d) => (
            <DestinoDespesa
              key={d.chave}
              destino={d}
              cadeias={cadeias}
              unico={lista.length === 1}
              unidade={unidade}
              onMudar={(m) =>
                onMudar({ geral, lista: lista.map((x) => (x.chave === d.chave ? { ...x, ...m } : x)) })
              }
              onRemover={() => onMudar({ geral, lista: lista.filter((x) => x.chave !== d.chave) })}
            />
          ))}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              className="text-sm text-[#1b4332] font-medium flex items-center gap-1"
              onClick={() => onMudar({ geral, lista: [...lista, destinoNovo()] })}
            >
              <Plus size={16} /> Dividir com outra cadeia
            </button>
            {lista.length > 1 && (
              <p className={`text-sm ${distribuido === milesimos(total) ? 'text-gray-600' : 'text-amber-700 font-medium'}`}>
                Distribuído: {formatar(distribuido / 1000)} de {formatar(total || 0)}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
