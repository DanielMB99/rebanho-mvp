'use client';

// ==========================================
// LANÇAMENTO DE DESPESA, COM CONFERÊNCIA DO RATEIO ANTES DE GRAVAR
// ==========================================
import { useState } from 'react';
import { AlertCircle, Plus } from 'lucide-react';
import { pedir } from '@/utils/api';
import { formatarReais, somarReais } from '@/utils/custos';
import { hojeLocal } from '@/utils/datas';
import DestinoDespesa, { Destino, destinoNovo } from './DestinoDespesa';

const campo = 'w-full border border-gray-300 rounded-lg p-2 text-sm text-gray-900 bg-white';
const rotulo = 'block text-xs font-semibold text-gray-600 uppercase mb-1';
const botao =
  'bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50';

export default function FormularioDespesa({
  cadeias,
  onSalvo,
  onCancelar,
}: {
  cadeias: any[];
  onSalvo: (data: string) => void;
  onCancelar: () => void;
}) {
  const [descricao, setDescricao] = useState('');
  const [data, setData] = useState(hojeLocal);
  const [valor, setValor] = useState('');
  const [geral, setGeral] = useState(false);
  const [destinos, setDestinos] = useState<Destino[]>(() => [destinoNovo()]);
  const [parcelas, setParcelas] = useState<any[] | null>(null);
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);

  // Qualquer mudança invalida a conferência já feita
  const mudar = (acao: () => void) => {
    acao();
    setParcelas(null);
    setErro('');
  };
  const mudarDestino = (chave: string, mudanca: Partial<Destino>) =>
    mudar(() => setDestinos((ds) => ds.map((d) => (d.chave === chave ? { ...d, ...mudanca } : d))));

  const distribuido = somarReais(destinos.map((d) => d.valor));

  const enviar = async (caminho: string) => {
    setErro('');
    setOcupado(true);
    try {
      return await pedir(caminho, 'POST', {
        descricao,
        data,
        valor,
        destinos: geral
          ? []
          : destinos.map((d) => ({
              itemId: d.itemId,
              valor: destinos.length === 1 ? valor : d.valor,
              alvo: d.alvo,
              alvoId: d.alvoId,
              rateio: d.rateio,
              informado: d.informado,
            })),
      });
    } catch (e: any) {
      setErro(e.message);
      return null;
    } finally {
      setOcupado(false);
    }
  };

  const enviarFormulario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parcelas) {
      setParcelas(await enviar('despesas/simular'));
      return;
    }
    if (await enviar('despesas')) onSalvo(data);
  };

  return (
    <form onSubmit={enviarFormulario} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 space-y-5">
      <h2 className="text-lg font-bold text-[#1b4332]">Nova despesa</h2>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-2">
          <label htmlFor="descricao" className={rotulo}>Descrição *</label>
          <input id="descricao" required autoFocus className={campo} value={descricao} onChange={(e) => mudar(() => setDescricao(e.target.value))} />
        </div>
        <div>
          <label htmlFor="data" className={rotulo}>Data *</label>
          <input id="data" type="date" required className={campo} value={data} onChange={(e) => mudar(() => setData(e.target.value))} />
        </div>
        <div>
          <label htmlFor="valor" className={rotulo}>Valor total (R$) *</label>
          <input id="valor" type="number" min="0.01" step="0.01" required className={campo} value={valor} onChange={(e) => mudar(() => setValor(e.target.value))} />
        </div>
      </div>

      <div className="flex flex-wrap gap-6 text-sm text-gray-800">
        <label className="flex items-center gap-2">
          <input type="radio" name="tipo" checked={!geral} onChange={() => mudar(() => setGeral(false))} />
          Custo de uma ou mais cadeias
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" name="tipo" checked={geral} onChange={() => mudar(() => setGeral(true))} />
          Gasto geral da fazenda (entra uma vez, no fechamento)
        </label>
      </div>

      {!geral && (
        <div className="space-y-3">
          {destinos.map((d) => (
            <DestinoDespesa
              key={d.chave}
              destino={d}
              cadeias={cadeias}
              unico={destinos.length === 1}
              onMudar={(m) => mudarDestino(d.chave, m)}
              onRemover={() => mudar(() => setDestinos(destinos.filter((x) => x.chave !== d.chave)))}
            />
          ))}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              className="text-sm text-[#1b4332] font-medium flex items-center gap-1"
              onClick={() => mudar(() => setDestinos([...destinos, destinoNovo()]))}
            >
              <Plus size={16} /> Dividir com outra cadeia
            </button>
            {destinos.length > 1 && (
              <p className={`text-sm ${distribuido === Number(valor) ? 'text-gray-600' : 'text-amber-700 font-medium'}`}>
                Distribuído: {formatarReais(distribuido)} de {formatarReais(valor || 0)}
              </p>
            )}
          </div>
        </div>
      )}

      {erro && (
        <div role="alert" className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-medium border border-red-200 flex items-center gap-2">
          <AlertCircle size={18} className="shrink-0" /> {erro}
        </div>
      )}

      {parcelas && <TabelaParcelas parcelas={parcelas} cadeias={cadeias} />}

      <div className="flex gap-3 border-t pt-4">
        <button type="submit" disabled={ocupado} className={botao}>
          {parcelas ? 'Confirmar lançamento' : 'Conferir rateio'}
        </button>
        <button type="button" onClick={onCancelar} className="px-4 py-2 text-sm text-gray-700">Cancelar</button>
      </div>
    </form>
  );
}

// Usada na conferência e no detalhe de uma despesa já lançada
export function TabelaParcelas({ parcelas, cadeias }: { parcelas: any[]; cadeias: any[] }) {
  return (
    <div className="max-h-80 overflow-y-auto border border-gray-200 rounded-lg">
      <table className="w-full text-sm text-left text-gray-800">
        <thead className="bg-gray-100 sticky top-0">
          <tr>
            <th className="p-2">Cadeia</th>
            <th className="p-2">Animal</th>
            <th className="p-2 text-right">Valor</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {parcelas.map((p, i) => (
            <tr key={i}>
              <td className="p-2">
                {p.cadeiaId
                  ? p.cadeia?.nome ?? cadeias.find((c) => c.id === p.cadeiaId)?.nome
                  : 'GASTO GERAL DA FAZENDA'}
              </td>
              <td className="p-2">
                {p.animal
                  ? `${p.animal.identificacao} ${p.animal.nome || ''}${p.animal.quantidade > 1 ? ` (${p.animal.quantidade} cabeças)` : ''}`
                  : '-'}
              </td>
              <td className="p-2 text-right">{formatarReais(p.valor)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-gray-50 font-bold sticky bottom-0">
          <tr>
            <td className="p-2" colSpan={2}>Total</td>
            <td className="p-2 text-right">{formatarReais(somarReais(parcelas.map((p) => p.valor)))}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
