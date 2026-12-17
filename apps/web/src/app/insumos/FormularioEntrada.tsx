'use client';

// ==========================================
// COMPRA DE INSUMO: aumenta o estoque, ainda não é custo
// ==========================================
import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { pedir } from '@/utils/api';
import { hojeLocal } from '@/utils/datas';
import { formatarCusto } from '@/utils/insumos';

const campo = 'w-full border border-gray-300 rounded-lg p-2 text-sm text-gray-900 bg-white';
const rotulo = 'block text-xs font-semibold text-gray-600 uppercase mb-1';

export default function FormularioEntrada({
  insumo,
  onSalvo,
  onCancelar,
}: {
  insumo: any;
  onSalvo: () => void;
  onCancelar: () => void;
}) {
  const [dados, setDados] = useState({
    data: hojeLocal(),
    quantidade: '',
    valor: '',
    fornecedor: insumo.fornecedor ?? '',
    loteProduto: '',
    validade: '',
  });
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const mudar = (mudanca: Partial<typeof dados>) => setDados((d) => ({ ...d, ...mudanca }));

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setOcupado(true);
    try {
      await pedir(`insumos/${insumo.id}/entradas`, 'POST', dados);
      onSalvo();
    } catch (err: any) {
      setErro(err.message);
      setOcupado(false);
    }
  };

  const unitario = Number(dados.valor) / Number(dados.quantidade);

  return (
    <form onSubmit={salvar} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 space-y-5">
      <div>
        <h2 className="text-lg font-bold text-[#1b4332]">Compra de {insumo.nome}</h2>
        <p className="text-sm text-gray-500">Entra no estoque. Só vira custo quando for aplicada.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="data" className={rotulo}>Data *</label>
          <input id="data" type="date" required className={campo} value={dados.data} onChange={(e) => mudar({ data: e.target.value })} />
        </div>
        <div>
          <label htmlFor="quantidade" className={rotulo}>Quantidade ({insumo.unidade}) *</label>
          <input id="quantidade" type="number" min="0.001" step="0.001" required autoFocus className={campo} value={dados.quantidade} onChange={(e) => mudar({ quantidade: e.target.value })} />
        </div>
        <div>
          <label htmlFor="valor" className={rotulo}>Valor total (R$) *</label>
          <input id="valor" type="number" min="0.01" step="0.01" required className={campo} value={dados.valor} onChange={(e) => mudar({ valor: e.target.value })} />
          {Number.isFinite(unitario) && unitario > 0 && (
            <p className="text-xs text-gray-500 mt-1">{formatarCusto(unitario)} por {insumo.unidade}</p>
          )}
        </div>
        <div>
          <label htmlFor="fornecedor" className={rotulo}>Fornecedor</label>
          <input id="fornecedor" className={campo} value={dados.fornecedor} onChange={(e) => mudar({ fornecedor: e.target.value })} />
        </div>
        <div>
          <label htmlFor="loteProduto" className={rotulo}>Lote do produto</label>
          <input id="loteProduto" className={campo} value={dados.loteProduto} onChange={(e) => mudar({ loteProduto: e.target.value })} />
        </div>
        <div>
          <label htmlFor="validade" className={rotulo}>Validade</label>
          <input id="validade" type="date" className={campo} value={dados.validade} onChange={(e) => mudar({ validade: e.target.value })} />
        </div>
      </div>

      {erro && (
        <div role="alert" className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-medium border border-red-200 flex items-center gap-2">
          <AlertCircle size={18} className="shrink-0" /> {erro}
        </div>
      )}

      <div className="flex gap-3 border-t pt-4">
        <button type="submit" disabled={ocupado} className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50">
          Registrar compra
        </button>
        <button type="button" onClick={onCancelar} className="px-4 py-2 text-sm text-gray-700">Cancelar</button>
      </div>
    </form>
  );
}
