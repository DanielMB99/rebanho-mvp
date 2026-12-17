'use client';

// ==========================================
// TELA DE LOTES E DE CICLOS
// Mesma tela para os dois: muda a rota da API e os textos.
// ==========================================
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Pencil, Plus, Trash2, Users } from 'lucide-react';
import { API_URL } from '@/utils/api';
import { formatarData, hojeLocal } from '@/utils/datas';

const TEXTOS = {
  lotes: {
    titulo: 'Lotes',
    singular: 'lote',
    campo: 'loteId',
    relacao: 'lote',
    ajuda: 'Agrupe animais manejados juntos. Cada animal fica em um lote por vez.',
    exemplo: 'EX: ENGORDA 01',
  },
  ciclos: {
    titulo: 'Ciclos de produção',
    singular: 'ciclo',
    campo: 'cicloId',
    relacao: 'ciclo',
    ajuda: 'Acompanhe um período de produção, como engorda, lactação ou postura.',
    exemplo: 'EX: ENGORDA 2026/2027',
  },
} as const;

type Formulario = { id: string | null; nome: string; descricao: string; inicio: string; fim: string };

const inputClass =
  'block w-full mt-1 border border-gray-300 rounded-lg p-2 text-sm text-gray-900 normal-case font-normal';
const labelClass = 'text-xs font-semibold text-gray-600 uppercase';
const botaoPrincipal =
  'bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50';

async function pedir(caminho: string, metodo = 'GET', corpo?: unknown) {
  const res = await fetch(`${API_URL}/api/${caminho}`, {
    method: metodo,
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  const dados = res.status === 204 ? null : await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(dados?.error || 'Erro ao falar com o servidor.');
  return dados;
}

export default function GerenciarAgrupamentos({
  tipo,
  especie,
}: {
  tipo: keyof typeof TEXTOS;
  especie: string;
}) {
  const t = TEXTOS[tipo];
  const [itens, setItens] = useState<any[]>([]);
  const [animais, setAnimais] = useState<any[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [form, setForm] = useState<Formulario | null>(null);
  const [membrosDe, setMembrosDe] = useState<any | null>(null);
  const [marcados, setMarcados] = useState<Set<string>>(new Set());
  const [busca, setBusca] = useState('');

  const carregar = useCallback(async () => {
    const filtro = `especie=${encodeURIComponent(especie)}`;
    const [novosItens, novosAnimais] = await Promise.all([
      pedir(`${tipo}?${filtro}`),
      pedir(`animais?${filtro}`),
    ]);
    setItens(novosItens);
    setAnimais(novosAnimais);
  }, [tipo, especie]);

  useEffect(() => {
    carregar()
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, [carregar]);

  // Executa uma ação, recarrega a lista e mostra o erro se houver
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
    const corpo = {
      nome: form.nome,
      descricao: form.descricao,
      inicio: form.inicio,
      fim: form.fim || null,
      especieId: especie,
    };
    const ok = await executar(() =>
      form.id ? pedir(`${tipo}/${form.id}`, 'PUT', corpo) : pedir(tipo, 'POST', corpo)
    );
    if (ok) setForm(null);
  };

  const excluir = (item: any) => {
    if (confirm(`Excluir o ${t.singular} ${item.nome}?`)) {
      executar(() => pedir(`${tipo}/${item.id}`, 'DELETE'));
    }
  };

  const abrirMembros = (item: any) => {
    setForm(null);
    setBusca('');
    setMarcados(new Set(item.animaisIds));
    setMembrosDe(item);
  };

  const salvarMembros = async () => {
    const ok = await executar(() =>
      pedir(`${tipo}/${membrosDe.id}/animais`, 'PUT', { animaisIds: [...marcados] })
    );
    if (ok) setMembrosDe(null);
  };

  const alternar = (id: string) => {
    const novo = new Set(marcados);
    if (!novo.delete(id)) novo.add(id);
    setMarcados(novo);
  };

  // Quem já faz parte aparece sempre; inativos (vendidos, mortos) não entram
  const candidatos = useMemo(() => {
    if (!membrosDe) return [];
    const texto = busca.trim().toUpperCase();
    return animais.filter(
      (a) =>
        (a.status !== 'INATIVO' || membrosDe.animaisIds.includes(a.id)) &&
        (!texto ||
          [a.identificacao, a.nome, a.categoria?.nome, a.pasto?.nome].some((v) =>
            String(v || '').toUpperCase().includes(texto)
          ))
    );
  }, [animais, membrosDe, busca]);

  const marcarVisiveis = () =>
    setMarcados(new Set([...marcados, ...candidatos.map((a) => a.id as string)]));

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1b4332]">{t.titulo}</h1>
          <p className="text-sm text-gray-500">{t.ajuda}</p>
        </div>
        <button
          type="button"
          className={`${botaoPrincipal} flex items-center gap-2`}
          onClick={() => {
            setMembrosDe(null);
            setForm({ id: null, nome: '', descricao: '', inicio: hojeLocal(), fim: '' });
          }}
        >
          <Plus size={16} /> Novo {t.singular}
        </button>
      </div>

      {erro && (
        <div role="alert" className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-medium border border-red-200 flex items-center gap-2">
          <AlertCircle size={18} /> {erro}
        </div>
      )}

      {form && (
        <form onSubmit={salvar} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <label className={labelClass}>
              Nome *
              <input
                required
                autoFocus
                className={inputClass}
                placeholder={t.exemplo}
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
              />
            </label>
            <label className={labelClass}>
              Descrição
              <input
                className={inputClass}
                value={form.descricao}
                onChange={(e) => setForm({ ...form, descricao: e.target.value })}
              />
            </label>
            <label className={labelClass}>
              Início *
              <input
                type="date"
                required
                className={inputClass}
                value={form.inicio}
                onChange={(e) => setForm({ ...form, inicio: e.target.value })}
              />
            </label>
            <label className={labelClass}>
              Encerramento
              <input
                type="date"
                min={form.inicio}
                className={inputClass}
                value={form.fim}
                onChange={(e) => setForm({ ...form, fim: e.target.value })}
              />
            </label>
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={ocupado} className={botaoPrincipal}>Salvar</button>
            <button type="button" onClick={() => setForm(null)} className="px-4 py-2 text-sm text-gray-700">
              Cancelar
            </button>
          </div>
        </form>
      )}

      {membrosDe && (
        <section className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold text-gray-800">
              Animais do {t.singular} {membrosDe.nome} ({marcados.size})
            </h2>
            <div className="flex gap-2">
              <input
                aria-label="Filtrar animais"
                placeholder="Brinco, nome, categoria ou pasto"
                className="border border-gray-300 rounded-lg p-2 text-sm text-gray-900 w-72"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
              <button type="button" onClick={marcarVisiveis} className="text-sm text-[#1b4332] font-medium px-2">
                Marcar visíveis
              </button>
              <button type="button" onClick={() => setMarcados(new Set())} className="text-sm text-gray-600 px-2">
                Limpar
              </button>
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-2">
            {candidatos.map((a) => {
              const outro = a[t.campo] && a[t.campo] !== membrosDe.id ? a[t.relacao]?.nome : null;
              return (
                <label key={a.id} className="flex items-center gap-3 p-2 border border-gray-200 rounded-lg text-sm text-gray-800 cursor-pointer hover:bg-gray-50">
                  <input type="checkbox" checked={marcados.has(a.id)} onChange={() => alternar(a.id)} />
                  <span>
                    <strong>{a.identificacao}</strong> {a.nome || ''}
                    <span className="text-gray-500">
                      {' '}{a.categoria?.nome || ''}
                      {a.registro === 'GRUPO' ? ` · grupo de ${a.quantidade}` : ''}
                    </span>
                    {outro && <span className="block text-xs text-amber-700">Sairá de {outro} se marcado</span>}
                  </span>
                </label>
              );
            })}
            {candidatos.length === 0 && (
              <p className="text-sm text-gray-500 italic">Nenhum animal encontrado.</p>
            )}
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={salvarMembros} disabled={ocupado} className={botaoPrincipal}>
              Salvar animais
            </button>
            <button type="button" onClick={() => setMembrosDe(null)} className="px-4 py-2 text-sm text-gray-700">
              Cancelar
            </button>
          </div>
        </section>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="p-3 font-semibold">Nome</th>
              <th className="p-3 font-semibold">Descrição</th>
              <th className="p-3 font-semibold">Início</th>
              <th className="p-3 font-semibold">Encerramento</th>
              <th className="p-3 font-semibold">Cabeças</th>
              <th className="p-3 font-semibold text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 text-gray-800">
            {itens.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-gray-500 italic">
                  {carregando ? 'Carregando...' : `Nenhum ${t.singular} cadastrado.`}
                </td>
              </tr>
            )}
            {itens.map((item) => (
              <tr key={item.id}>
                <td className="p-3 font-bold">{item.nome}</td>
                <td className="p-3">{item.descricao || '-'}</td>
                <td className="p-3">{formatarData(item.inicio)}</td>
                <td className="p-3">{item.fim ? formatarData(item.fim) : 'Em aberto'}</td>
                <td className="p-3">{item.cabecas}</td>
                <td className="p-3">
                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      disabled={!!item.fim || ocupado}
                      title={item.fim ? 'Encerrado' : 'Escolher animais'}
                      onClick={() => abrirMembros(item)}
                      className="text-[#1b4332] flex items-center gap-1 disabled:opacity-40"
                    >
                      <Users size={16} /> Animais
                    </button>
                    <button
                      type="button"
                      aria-label={`Editar ${item.nome}`}
                      onClick={() => {
                        setMembrosDe(null);
                        setForm({
                          id: item.id,
                          nome: item.nome,
                          descricao: item.descricao || '',
                          inicio: item.inicio.slice(0, 10),
                          fim: item.fim ? item.fim.slice(0, 10) : '',
                        });
                      }}
                      className="text-gray-500 hover:text-gray-800"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Excluir ${item.nome}`}
                      disabled={ocupado}
                      onClick={() => excluir(item)}
                      className="text-gray-400 hover:text-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
