'use client';

// ==========================================
// FINANCEIRO: DESPESAS DO MÊS
// (receitas e painel de lucro entram nas próximas etapas)
// ==========================================
import { Fragment, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, Plus, Trash2 } from 'lucide-react';
import { pedir } from '@/utils/api';
import { formatarReais, somarReais } from '@/utils/custos';
import { formatarData, hojeLocal } from '@/utils/datas';
import FormularioDespesa, { TabelaParcelas } from './FormularioDespesa';

// Despesas geradas por outro módulo são desfeitas lá
const ORIGENS: Record<string, { texto: string; href: string }> = {
  INSUMO: { texto: 'Veio dos insumos', href: '/insumos' },
  PAGAMENTO: { texto: 'Veio dos pagamentos', href: '/funcionarios' },
};

export default function FinanceiroPage() {
  const [mes, setMes] = useState(() => hojeLocal().slice(0, 7));
  const [despesas, setDespesas] = useState<any[]>([]);
  const [cadeias, setCadeias] = useState<any[]>([]);
  const [aberta, setAberta] = useState<any | null>(null);
  const [formAberto, setFormAberto] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async (qualMes: string) => {
    try {
      const [d, c] = await Promise.all([pedir(`despesas?mes=${qualMes}`), pedir('cadeias')]);
      setDespesas(d);
      setCadeias(c);
      setErro('');
    } catch (e: any) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar(mes);
  }, [carregar, mes]);

  const alternarDetalhe = async (id: string) => {
    if (aberta?.id === id) return setAberta(null);
    try {
      setAberta(await pedir(`despesas/${id}`));
    } catch (e: any) {
      setErro(e.message);
    }
  };

  const excluir = async (d: any) => {
    if (!confirm(`Excluir "${d.descricao}"? O custo sai de todos os animais que o receberam.`)) return;
    try {
      await pedir(`despesas/${d.id}`, 'DELETE');
      setAberta(null);
      await carregar(mes);
    } catch (e: any) {
      setErro(e.message);
    }
  };

  const destinos = despesas.flatMap((d) => d.destinos);
  const resumo = [
    { nome: 'Total do mês', valor: somarReais(destinos.map((x) => x.valor)) },
    { nome: 'Nas cadeias', valor: somarReais(destinos.filter((x) => x.cadeia).map((x) => x.valor)) },
    { nome: 'Gastos gerais', valor: somarReais(destinos.filter((x) => !x.cadeia).map((x) => x.valor)) },
  ];

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex flex-wrap items-center gap-4">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-800">Despesas</h1>
          <p className="text-sm text-gray-500">
            O que pode ser lançado em cada produto vem das{' '}
            <Link href="/configuracoes/cadeias" className="text-[#1b4332] underline">cadeias de insumos</Link>.
          </p>
        </div>
        <input
          type="month"
          aria-label="Mês"
          className="border border-gray-300 rounded-lg p-2 text-sm text-gray-900"
          value={mes}
          onChange={(e) => {
            if (!e.target.value) return;
            setAberta(null);
            setMes(e.target.value);
          }}
        />
        {!formAberto && (
          <button
            type="button"
            onClick={() => setFormAberto(true)}
            className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
          >
            <Plus size={16} /> Nova despesa
          </button>
        )}
      </div>

      {erro && (
        <div role="alert" className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-medium border border-red-200 flex items-center gap-2">
          <AlertCircle size={18} /> {erro}
        </div>
      )}

      {formAberto && (
        <FormularioDespesa
          cadeias={cadeias}
          onCancelar={() => setFormAberto(false)}
          onSalvo={(data) => {
            setFormAberto(false);
            const mesDaDespesa = data.slice(0, 7);
            if (mesDaDespesa === mes) carregar(mes);
            else setMes(mesDaDespesa);
          }}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {resumo.map((r) => (
          <div key={r.nome} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <p className="text-sm text-gray-500 font-medium">{r.nome}</p>
            <p className="text-2xl font-bold text-gray-800">{formatarReais(r.valor)}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-800">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="p-3 font-semibold">Data</th>
              <th className="p-3 font-semibold">Descrição</th>
              <th className="p-3 font-semibold">Destino</th>
              <th className="p-3 font-semibold text-right">Valor</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {despesas.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-gray-500 italic">
                  {carregando ? 'Carregando...' : 'Nenhuma despesa neste mês.'}
                </td>
              </tr>
            )}
            {despesas.map((d) => (
              <Fragment key={d.id}>
                <tr>
                  <td className="p-3 align-top">{formatarData(d.data)}</td>
                  <td className="p-3 align-top font-medium">
                    {d.descricao}
                    {ORIGENS[d.origem] && d.id !== 'folha' && (
                      <Link href={ORIGENS[d.origem].href} className="block text-xs font-normal text-gray-500 underline">
                        {ORIGENS[d.origem].texto}
                      </Link>
                    )}
                  </td>
                  <td className="p-3 align-top">
                    {d.destinos.map((x: any, i: number) => (
                      <p key={i}>
                        {x.cadeia ? `${x.cadeia} · ${x.item}` : 'Gasto geral da fazenda'}
                        {d.destinos.length > 1 && `: ${formatarReais(x.valor)}`}
                        {x.animais > 0 && <span className="text-gray-500"> ({x.animais} registros)</span>}
                      </p>
                    ))}
                  </td>
                  <td className="p-3 align-top text-right font-bold">{formatarReais(d.valor)}</td>
                  <td className="p-3 align-top">
                    <div className="flex justify-end gap-3">
                      {/* A folha vem somada, sem detalhe, para quem não é gestor */}
                      {d.id !== 'folha' && (
                        <button type="button" onClick={() => alternarDetalhe(d.id)} className="text-[#1b4332] font-medium">
                          {aberta?.id === d.id ? 'Fechar' : 'Ver rateio'}
                        </button>
                      )}
                      {d.origem === 'MANUAL' && (
                        <button type="button" aria-label={`Excluir ${d.descricao}`} onClick={() => excluir(d)} className="text-gray-400 hover:text-red-600">
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
                {aberta?.id === d.id && (
                  <tr>
                    <td colSpan={5} className="p-3 bg-gray-50">
                      <TabelaParcelas parcelas={aberta.parcelas} cadeias={cadeias} />
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
