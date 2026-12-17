'use client';

// ==========================================
// CADEIAS DE INSUMOS: o que entra no custo de cada produto
// ==========================================
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowLeft, Pencil, Plus, Trash2 } from 'lucide-react';
import { pedir } from '@/utils/api';
import { CLASSES, RATEIOS } from '@/utils/custos';

type Item = {
  chave: string; // só para o React
  id?: string;
  nome: string;
  classe: string;
  rateioPadrao: string;
  cadeiaOrigemId: string;
};
type Formulario = { id: string | null; nome: string; especieId: string; itens: Item[] };

const campo = 'w-full border border-gray-300 rounded-lg p-2 text-sm text-gray-900 bg-white';
const rotulo = 'block text-xs font-semibold text-gray-600 uppercase mb-1';
const botao =
  'bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50';

const itemNovo = (): Item => ({
  chave: Math.random().toString(36).slice(2),
  nome: '',
  classe: 'INSUMO',
  rateioPadrao: 'IGUAL',
  cadeiaOrigemId: '',
});
const label = (lista: { valor: string; label: string }[], valor: string) =>
  lista.find((i) => i.valor === valor)?.label ?? valor;

export default function CadeiasPage() {
  const [cadeias, setCadeias] = useState<any[]>([]);
  const [especies, setEspecies] = useState<any[]>([]);
  const [form, setForm] = useState<Formulario | null>(null);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [ocupado, setOcupado] = useState(false);

  const carregar = useCallback(async () => {
    const [c, e] = await Promise.all([pedir('cadeias'), pedir('especies')]);
    setCadeias(c);
    setEspecies(e);
  }, []);

  useEffect(() => {
    carregar()
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, [carregar]);

  const executar = async (acao: () => Promise<unknown>) => {
    setErro('');
    setOcupado(true);
    try {
      await acao();
      await carregar();
      return true;
    } catch (e: any) {
      setErro(e.message);
      return false;
    } finally {
      setOcupado(false);
    }
  };

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const { id, ...resto } = form;
    const corpo = { ...resto, itens: form.itens.map(({ chave, ...item }) => item) };
    const ok = await executar(() =>
      id ? pedir(`cadeias/${id}`, 'PUT', corpo) : pedir('cadeias', 'POST', corpo)
    );
    if (ok) setForm(null);
  };

  const mudarItem = (chave: string, mudanca: Partial<Item>) =>
    setForm((f) => f && { ...f, itens: f.itens.map((i) => (i.chave === chave ? { ...i, ...mudanca } : i)) });

  const editar = (c: any) => {
    setErro('');
    setForm({
      id: c.id,
      nome: c.nome,
      especieId: c.especieId || '',
      itens: c.itens.map((i: any) => ({
        chave: i.id,
        id: i.id,
        nome: i.nome,
        classe: i.classe,
        rateioPadrao: i.rateioPadrao,
        cadeiaOrigemId: i.cadeiaOrigemId || '',
      })),
    });
  };

  const nomeEspecie = (id: string | null) =>
    id ? especies.find((e) => e.id === id)?.nome ?? id : 'LAVOURA';

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex flex-wrap items-center gap-4">
        <Link href="/configuracoes" aria-label="Voltar" className="text-gray-400 hover:text-gray-800">
          <ArrowLeft size={26} />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-800">Cadeias de insumos</h1>
          <p className="text-sm text-gray-500">
            Defina o que entra no custo de cada produto. Gastos gerais da fazenda não entram aqui.
          </p>
        </div>
        <button
          type="button"
          className={`${botao} flex items-center gap-2`}
          onClick={() => {
            setErro('');
            setForm({ id: null, nome: '', especieId: '', itens: [itemNovo()] });
          }}
        >
          <Plus size={16} /> Nova cadeia
        </button>
      </div>

      {erro && (
        <div role="alert" className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-medium border border-red-200 flex items-center gap-2">
          <AlertCircle size={18} /> {erro}
        </div>
      )}

      {form && (
        <form onSubmit={salvar} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="nome" className={rotulo}>Produto *</label>
              <input
                id="nome"
                required
                autoFocus
                placeholder="EX: BOI GORDO"
                className={campo}
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="especie" className={rotulo}>De onde vem</label>
              <select
                id="especie"
                disabled={!!form.id}
                className={`${campo} disabled:bg-gray-100`}
                value={form.especieId}
                onChange={(e) => setForm({ ...form, especieId: e.target.value })}
              >
                <option value="">LAVOURA</option>
                {especies.map((e) => (
                  <option key={e.id} value={e.id}>{e.nome}</option>
                ))}
              </select>
              {form.id && <p className="text-[11px] text-gray-500 mt-1">Não muda depois de criada.</p>}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-gray-600">
                <tr>
                  <th className="p-2">Item</th>
                  <th className="p-2">Tipo</th>
                  <th className="p-2">{form.especieId ? 'Rateio sugerido' : ''}</th>
                  <th className="p-2" />
                </tr>
              </thead>
              <tbody>
                {form.itens.map((i) => (
                  <tr key={i.chave} className="align-top">
                    <td className="p-2">
                      <input
                        required
                        aria-label="Nome do item"
                        className={campo}
                        value={i.nome}
                        onChange={(e) => mudarItem(i.chave, { nome: e.target.value })}
                      />
                    </td>
                    <td className="p-2 space-y-2">
                      <select
                        aria-label="Tipo do item"
                        className={campo}
                        value={i.classe}
                        onChange={(e) => mudarItem(i.chave, { classe: e.target.value })}
                      >
                        {CLASSES.map((c) => (
                          <option key={c.valor} value={c.valor}>{c.label}</option>
                        ))}
                      </select>
                      {i.classe === 'PRODUCAO_PROPRIA' && (
                        <select
                          required
                          aria-label="Cadeia que produz"
                          className={campo}
                          value={i.cadeiaOrigemId}
                          onChange={(e) => mudarItem(i.chave, { cadeiaOrigemId: e.target.value })}
                        >
                          <option value="">Produzido por...</option>
                          {cadeias.filter((c) => c.id !== form.id).map((c) => (
                            <option key={c.id} value={c.id}>{c.nome}</option>
                          ))}
                        </select>
                      )}
                    </td>
                    <td className="p-2">
                      {form.especieId && (
                        <select
                          aria-label="Rateio sugerido"
                          className={campo}
                          value={i.rateioPadrao}
                          onChange={(e) => mudarItem(i.chave, { rateioPadrao: e.target.value })}
                        >
                          {RATEIOS.map((r) => (
                            <option key={r.valor} value={r.valor}>{r.label}</option>
                          ))}
                        </select>
                      )}
                    </td>
                    <td className="p-2">
                      <button
                        type="button"
                        aria-label={`Remover item ${i.nome}`}
                        className="p-2 text-gray-400 hover:text-red-600"
                        onClick={() => setForm({ ...form, itens: form.itens.filter((x) => x.chave !== i.chave) })}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button
              type="button"
              className="text-sm text-[#1b4332] font-medium p-2 flex items-center gap-1"
              onClick={() => setForm({ ...form, itens: [...form.itens, itemNovo()] })}
            >
              <Plus size={16} /> Adicionar item
            </button>
          </div>

          <div className="flex gap-3 border-t pt-4">
            <button type="submit" disabled={ocupado} className={botao}>Salvar cadeia</button>
            <button type="button" onClick={() => setForm(null)} className="px-4 py-2 text-sm text-gray-700">
              Cancelar
            </button>
          </div>
        </form>
      )}

      {carregando && <p className="text-sm text-gray-500">Carregando...</p>}
      {!carregando && cadeias.length === 0 && !form && (
        <p className="text-sm text-gray-500">Nenhuma cadeia cadastrada.</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cadeias.map((c) => (
          <section key={c.id} className="bg-white p-5 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-start justify-between gap-3 border-b border-gray-200 pb-2 mb-3">
              <div>
                <h2 className="font-bold text-gray-800">{c.nome}</h2>
                <p className="text-xs text-gray-500">{nomeEspecie(c.especieId)}</p>
              </div>
              <div className="flex gap-3">
                <button type="button" aria-label={`Editar ${c.nome}`} onClick={() => editar(c)} className="text-gray-500 hover:text-gray-800">
                  <Pencil size={16} />
                </button>
                <button
                  type="button"
                  aria-label={`Excluir ${c.nome}`}
                  disabled={ocupado}
                  onClick={() => confirm(`Excluir a cadeia ${c.nome}?`) && executar(() => pedir(`cadeias/${c.id}`, 'DELETE'))}
                  className="text-gray-400 hover:text-red-600"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            <ul className="space-y-1 text-sm text-gray-800">
              {c.itens.map((i: any) => (
                <li key={i.id} className="flex justify-between gap-3">
                  <span>{i.nome}</span>
                  <span className="text-xs text-gray-500 text-right">
                    {i.cadeiaOrigem ? `vem de ${i.cadeiaOrigem.nome}` : label(CLASSES, i.classe)}
                    {c.especieId && ` · ${label(RATEIOS, i.rateioPadrao).toLowerCase()}`}
                  </span>
                </li>
              ))}
              {c.itens.length === 0 && <li className="text-gray-500 italic">Sem itens.</li>}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
