'use client';

// ==========================================
// MOVIMENTOS DE UM INSUMO, COM A OPÇÃO DE DESFAZER
// ==========================================
import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Undo2 } from 'lucide-react';
import { pedir } from '@/utils/api';
import { formatarReais } from '@/utils/custos';
import { formatarData } from '@/utils/datas';
import { formatarQuantidade } from '@/utils/insumos';

export default function HistoricoInsumo({
  insumoId,
  onMudou,
  onFechar,
}: {
  insumoId: string;
  onMudou: () => void;
  onFechar: () => void;
}) {
  const [insumo, setInsumo] = useState<any | null>(null);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    try {
      setInsumo(await pedir(`insumos/${insumoId}`));
    } catch (e: any) {
      setErro(e.message);
    }
  }, [insumoId]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const desfazer = async (m: any) => {
    const entrada = m.tipo === 'ENTRADA';
    const aviso = entrada
      ? 'Desfazer esta compra? A quantidade e o valor saem do estoque.'
      : 'Desfazer esta aplicação? A quantidade volta ao estoque e o custo sai de quem o recebeu.';
    if (!confirm(aviso)) return;
    setErro('');
    try {
      await pedir(`insumos/${insumoId}/${entrada ? 'entradas' : 'aplicacoes'}/${m.id}`, 'DELETE');
      await carregar();
      onMudou();
    } catch (e: any) {
      setErro(e.message);
    }
  };

  return (
    <section className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-[#1b4332]">Movimentos de {insumo?.nome ?? '...'}</h2>
        <button type="button" onClick={onFechar} className="text-sm text-gray-700">Fechar</button>
      </div>

      {erro && (
        <div role="alert" className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-medium border border-red-200 flex items-center gap-2">
          <AlertCircle size={18} className="shrink-0" /> {erro}
        </div>
      )}

      <div className="max-h-96 overflow-y-auto border border-gray-200 rounded-lg">
        <table className="w-full text-sm text-left text-gray-800">
          <thead className="bg-gray-100 sticky top-0">
            <tr>
              <th className="p-2">Data</th>
              <th className="p-2">Movimento</th>
              <th className="p-2 text-right">Quantidade</th>
              <th className="p-2 text-right">Valor</th>
              <th className="p-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {insumo?.movimentos.length === 0 && (
              <tr>
                <td colSpan={5} className="p-6 text-center text-gray-500 italic">Nenhum movimento.</td>
              </tr>
            )}
            {insumo?.movimentos.map((m: any) => (
              <tr key={m.id}>
                <td className="p-2 align-top">{formatarData(m.data)}</td>
                <td className="p-2">
                  {m.tipo === 'ENTRADA' ? 'Compra' : 'Aplicação'}
                  <span className="block text-xs text-gray-500">
                    {[
                      m.fornecedor,
                      m.loteProduto && `lote ${m.loteProduto}`,
                      m.validade && `validade ${formatarData(m.validade)}`,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </td>
                <td className="p-2 text-right align-top">
                  {m.tipo === 'ENTRADA' ? '+' : '-'}{formatarQuantidade(m.quantidade, insumo.unidade)}
                </td>
                <td className="p-2 text-right align-top">{formatarReais(m.valor)}</td>
                <td className="p-2 text-right align-top">
                  <button type="button" onClick={() => desfazer(m)} className="text-[#1b4332] font-medium inline-flex items-center gap-1">
                    <Undo2 size={14} /> Desfazer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
