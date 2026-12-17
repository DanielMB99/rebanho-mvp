'use client';

// ==========================================
// APLICAÇÃO DE INSUMO: sai do estoque e vira custo
// O custo vem do servidor (custo médio) e é conferido antes de gravar.
// ==========================================
import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { pedir } from '@/utils/api';
import { formatarReais } from '@/utils/custos';
import { hojeLocal } from '@/utils/datas';
import { formatarCusto, formatarQuantidade } from '@/utils/insumos';
import EditorDestinos, { Destinos, destinosNovos, destinosParaApi } from '../financeiro/EditorDestinos';
import { TabelaParcelas } from '../financeiro/FormularioDespesa';

const campo = 'w-full border border-gray-300 rounded-lg p-2 text-sm text-gray-900 bg-white';
const rotulo = 'block text-xs font-semibold text-gray-600 uppercase mb-1';

export default function FormularioAplicacao({
  insumo,
  cadeias,
  onSalvo,
  onCancelar,
}: {
  insumo: any;
  cadeias: any[];
  onSalvo: () => void;
  onCancelar: () => void;
}) {
  const [data, setData] = useState(hojeLocal);
  const [quantidade, setQuantidade] = useState('');
  const [destinos, setDestinos] = useState<Destinos>(() => destinosNovos(insumo.modulo === 'FAZENDA'));
  const [conferencia, setConferencia] = useState<{ custo: string; parcelas: any[] } | null>(null);
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);

  // Qualquer mudança invalida a conferência já feita
  const mudar = (acao: () => void) => {
    acao();
    setConferencia(null);
    setErro('');
  };

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setOcupado(true);
    const corpo = { data, quantidade, destinos: destinosParaApi(destinos, quantidade, insumo.unidade) };
    try {
      if (conferencia) {
        await pedir(`insumos/${insumo.id}/aplicacoes`, 'POST', {
          ...corpo,
          custoConferido: conferencia.custo,
        });
        return onSalvo();
      }
      setConferencia(await pedir(`insumos/${insumo.id}/aplicacoes/simular`, 'POST', corpo));
    } catch (err: any) {
      setConferencia(null);
      setErro(err.message);
    }
    setOcupado(false);
  };

  return (
    <form onSubmit={enviar} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 space-y-5">
      <div>
        <h2 className="text-lg font-bold text-[#1b4332]">Aplicar {insumo.nome}</h2>
        <p className="text-sm text-gray-500">
          Em estoque: {formatarQuantidade(insumo.quantidade, insumo.unidade)}, a{' '}
          {formatarCusto(insumo.custoMedio)} por {insumo.unidade} em média.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="quantidade" className={rotulo}>Quantidade ({insumo.unidade}) *</label>
          <input id="quantidade" type="number" min="0.001" step="0.001" required autoFocus className={campo} value={quantidade} onChange={(e) => mudar(() => setQuantidade(e.target.value))} />
        </div>
        <div>
          <label htmlFor="data" className={rotulo}>Data *</label>
          <input id="data" type="date" required className={campo} value={data} onChange={(e) => mudar(() => setData(e.target.value))} />
        </div>
      </div>

      <EditorDestinos
        destinos={destinos}
        cadeias={cadeias}
        total={quantidade}
        unidade={insumo.unidade}
        onMudar={(d) => mudar(() => setDestinos(d))}
      />

      {erro && (
        <div role="alert" className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-medium border border-red-200 flex items-center gap-2">
          <AlertCircle size={18} className="shrink-0" /> {erro}
        </div>
      )}

      {conferencia && (
        <div className="space-y-2">
          <p className="text-sm text-gray-800">
            Custo desta aplicação: <strong>{formatarReais(conferencia.custo)}</strong>
          </p>
          <TabelaParcelas parcelas={conferencia.parcelas} cadeias={cadeias} />
        </div>
      )}

      <div className="flex gap-3 border-t pt-4">
        <button type="submit" disabled={ocupado} className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50">
          {conferencia ? 'Confirmar aplicação' : 'Conferir custo'}
        </button>
        <button type="button" onClick={onCancelar} className="px-4 py-2 text-sm text-gray-700">Cancelar</button>
      </div>
    </form>
  );
}
