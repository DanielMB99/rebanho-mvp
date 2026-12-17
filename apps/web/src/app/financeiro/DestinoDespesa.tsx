'use client';

// ==========================================
// UM DESTINO DA DESPESA: cadeia, item, animais e rateio
// ==========================================
import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { pedir } from '@/utils/api';
import { ALVOS, RATEIOS } from '@/utils/custos';

export type Destino = {
  chave: string;
  cadeiaId: string;
  itemId: string;
  valor: string;
  alvo: string;
  alvoId: string;
  rateio: string;
  informado: Record<string, string>;
};

export const destinoNovo = (): Destino => ({
  chave: Math.random().toString(36).slice(2),
  cadeiaId: '',
  itemId: '',
  valor: '',
  alvo: 'TODOS',
  alvoId: '',
  rateio: 'IGUAL',
  informado: {},
});

type Grupos = { animais: any[]; LOTE: any[]; CICLO: any[]; PASTO: any[] };
const GRUPOS_VAZIOS: Grupos = { animais: [], LOTE: [], CICLO: [], PASTO: [] };
const COLUNA: Record<string, string> = { LOTE: 'loteId', CICLO: 'cicloId', PASTO: 'pastoId', ANIMAL: 'id' };

const campo = 'w-full border border-gray-300 rounded-lg p-2 text-sm text-gray-900 bg-white';
const rotulo = 'block text-xs font-semibold text-gray-600 uppercase mb-1';

export default function DestinoDespesa({
  destino: d,
  cadeias,
  unico,
  unidade,
  onMudar,
  onRemover,
}: {
  destino: Destino;
  cadeias: any[];
  unico: boolean; // com um destino só, ele recebe o valor todo
  unidade?: string; // do insumo: o destino recebe quantidade, não reais
  onMudar: (mudanca: Partial<Destino>) => void;
  onRemover: () => void;
}) {
  const [grupos, setGrupos] = useState<Grupos>(GRUPOS_VAZIOS);
  const [erro, setErro] = useState('');

  const cadeia = cadeias.find((c) => c.id === d.cadeiaId);
  const especieId: string | null = cadeia?.especieId ?? null;

  useEffect(() => {
    if (!especieId) return;
    let cancelado = false;
    const filtro = `especie=${encodeURIComponent(especieId)}`;
    Promise.all([
      pedir(`animais?${filtro}`),
      pedir(`lotes?${filtro}`),
      pedir(`ciclos?${filtro}`),
      pedir(`pastos?${filtro}`),
    ])
      .then(([animais, LOTE, CICLO, PASTO]) => {
        if (cancelado) return;
        setErro('');
        setGrupos({ animais: animais.filter((a: any) => a.status !== 'INATIVO'), LOTE, CICLO, PASTO });
      })
      .catch((e) => !cancelado && setErro(e.message));
    return () => {
      cancelado = true;
    };
  }, [especieId]);

  // Mesma regra do servidor, inclusive a do pasto vazio
  const noAlvo =
    d.alvo === 'TODOS' ? grupos.animais : grupos.animais.filter((a) => a[COLUNA[d.alvo]] === d.alvoId);
  const animais = d.alvo === 'PASTO' && d.alvoId && noAlvo.length === 0 ? grupos.animais : noAlvo;

  const opcoesAlvo =
    d.alvo === 'ANIMAL'
      ? grupos.animais.map((a) => ({ id: a.id, nome: `${a.identificacao} ${a.nome || ''}` }))
      : d.alvo === 'TODOS'
        ? []
        : grupos[d.alvo as 'LOTE' | 'CICLO' | 'PASTO'];

  // Insumo não tem valor por animal digitado: o custo sai do estoque
  const rateioInicial = (item: any) => {
    const padrao = item?.rateioPadrao ?? 'IGUAL';
    return unidade && padrao === 'MANUAL' ? 'POR_CONSUMO' : padrao;
  };

  const pedeInformado = d.rateio === 'POR_CONSUMO' || d.rateio === 'MANUAL';

  return (
    <fieldset className="border border-gray-200 rounded-lg p-4 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className={rotulo} htmlFor={`cadeia-${d.chave}`}>Cadeia *</label>
          <select
            id={`cadeia-${d.chave}`}
            required
            className={campo}
            value={d.cadeiaId}
            onChange={(e) =>
              onMudar({ cadeiaId: e.target.value, itemId: '', alvo: 'TODOS', alvoId: '', rateio: 'IGUAL', informado: {} })
            }
          >
            <option value="">Selecione...</option>
            {cadeias.map((c) => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={rotulo} htmlFor={`item-${d.chave}`}>Item *</label>
          <select
            id={`item-${d.chave}`}
            required
            disabled={!cadeia}
            className={campo}
            value={d.itemId}
            onChange={(e) =>
              onMudar({
                itemId: e.target.value,
                rateio: rateioInicial(cadeia.itens.find((i: any) => i.id === e.target.value)),
                informado: {},
              })
            }
          >
            <option value="">Selecione...</option>
            {cadeia?.itens
              .filter((i: any) => i.classe !== 'PRODUCAO_PROPRIA')
              .map((i: any) => (
                <option key={i.id} value={i.id}>{i.nome}</option>
              ))}
          </select>
        </div>
        {!unico && (
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label className={rotulo} htmlFor={`valor-${d.chave}`}>{unidade ? `Quantidade nesta cadeia (${unidade}) *` : 'Valor nesta cadeia (R$) *'}</label>
              <input
                id={`valor-${d.chave}`}
                type="number"
                min={unidade ? '0.001' : '0.01'}
                step={unidade ? '0.001' : '0.01'}
                required
                className={campo}
                value={d.valor}
                onChange={(e) => onMudar({ valor: e.target.value })}
              />
            </div>
            <button type="button" aria-label="Remover destino" onClick={onRemover} className="p-2 text-gray-400 hover:text-red-600">
              <Trash2 size={18} />
            </button>
          </div>
        )}
      </div>

      {cadeia && !especieId && (
        <p className="text-xs text-gray-500">Cadeia de lavoura: o custo fica nela, sem rateio por animal.</p>
      )}

      {especieId && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={rotulo} htmlFor={`alvo-${d.chave}`}>Quem recebe</label>
            <select
              id={`alvo-${d.chave}`}
              className={campo}
              value={d.alvo}
              onChange={(e) => onMudar({ alvo: e.target.value, alvoId: '', informado: {} })}
            >
              {ALVOS.map((a) => (
                <option key={a.valor} value={a.valor}>{a.label}</option>
              ))}
            </select>
          </div>
          {d.alvo !== 'TODOS' && (
            <div>
              <label className={rotulo} htmlFor={`alvoId-${d.chave}`}>Qual *</label>
              <select
                id={`alvoId-${d.chave}`}
                required
                className={campo}
                value={d.alvoId}
                onChange={(e) => onMudar({ alvoId: e.target.value, informado: {} })}
              >
                <option value="">Selecione...</option>
                {opcoesAlvo.map((o) => (
                  <option key={o.id} value={o.id}>{o.nome}</option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className={rotulo} htmlFor={`rateio-${d.chave}`}>Rateio</label>
            <select
              id={`rateio-${d.chave}`}
              className={campo}
              value={d.rateio}
              onChange={(e) => onMudar({ rateio: e.target.value, informado: {} })}
            >
              {RATEIOS.filter((r) => !unidade || r.valor !== 'MANUAL').map((r) => (
                <option key={r.valor} value={r.valor}>{r.label}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}

      {especieId && pedeInformado && (
        <div>
          <p className={rotulo}>
            {d.rateio === 'MANUAL' ? 'Valor de cada animal (R$)' : 'Consumo de cada animal (mesma unidade para todos)'}
          </p>
          <div className="max-h-64 overflow-y-auto grid grid-cols-1 md:grid-cols-3 gap-2">
            {animais.map((a) => (
              <label key={a.id} className="flex items-center justify-between gap-2 text-sm text-gray-800 border border-gray-200 rounded-lg p-2">
                <span>
                  {a.identificacao} {a.nome || ''}
                  {a.registro === 'GRUPO' && <span className="text-gray-500"> (grupo de {a.quantidade})</span>}
                </span>
                <input
                  type="number"
                  min="0"
                  step={d.rateio === 'MANUAL' ? '0.01' : 'any'}
                  className="w-24 border border-gray-300 rounded p-1 text-right"
                  value={d.informado[a.id] ?? ''}
                  onChange={(e) => onMudar({ informado: { ...d.informado, [a.id]: e.target.value } })}
                />
              </label>
            ))}
          </div>
          {animais.length === 0 && <p className="text-sm text-gray-500 italic">Nenhum animal ativo neste destino.</p>}
        </div>
      )}
    </fieldset>
  );
}
