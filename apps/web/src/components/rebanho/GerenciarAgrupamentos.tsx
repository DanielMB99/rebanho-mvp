'use client';

// ==========================================
// TELA DE LOTES E DE CICLOS
// - Lote: membros são animais; tem campo Ciclo (opcional).
// - Ciclo: membros são LOTES; na tela, alterna a visão dos membros
//   entre lotes -> pastos -> animais (clique para alternar).
// - Cabeçalho padrão: título à esquerda, busca abaixo; pílula Tabela|Cards
//   à direita acima do botão + Novo.
// ==========================================
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle, Pencil, Plus, Trash2, Users, LayoutGrid, List, Warehouse, History,
  ArrowRightLeft, Repeat, MapPin,
} from 'lucide-react';
import { pedir } from '@/utils/api';
import { formatarData, hojeLocal } from '@/utils/datas';
import CardLotes from './CardLotes';
import TabelaScroll from '@/components/TabelaScroll';
import ModalSelecaoAnimais, { ItemSelecao } from './ModalSelecaoAnimais';
import ModalSelecaoDestino, { OpcaoDestino } from './ModalSelecaoDestino';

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
    ajuda: 'Acompanhe um período de produção (engorda, lactação, postura). Um ciclo agrupa lotes.',
    exemplo: 'EX: ENGORDA 2026/2027',
  },
} as const;

type Formulario = {
  id: string | null;
  nome: string;
  descricao: string;
  inicio: string;
  fim: string;
  cicloId: string;
};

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
  const [lotes, setLotes] = useState<any[]>([]);
  const [ciclos, setCiclos] = useState<any[]>([]);
  const [pastos, setPastos] = useState<any[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [form, setForm] = useState<Formulario | null>(null);
  const [buscaLista, setBuscaLista] = useState('');
  const [visao, setVisao] = useState<'tabela' | 'cards'>('tabela');

  // Modal de membros (animais do lote ou lotes do ciclo)
  const [membrosDe, setMembrosDe] = useState<any | null>(null);

  // Modal de mover pasto (lote)
  const [moverPastoDe, setMoverPastoDe] = useState<any | null>(null);

  // Histórico de movimentação (lote)
  const [historicoDe, setHistoricoDe] = useState<any | null>(null);
  const [movimentacoes, setMovimentacoes] = useState<any[]>([]);

  // Para ciclo: alternar visão de membros (lotes -> pastos -> animais)
  const [visaoMembrosCiclo, setVisaoMembrosCiclo] = useState<'lotes' | 'pastos' | 'animais'>('lotes');
  const [membrosCicloExpandido, setMembrosCicloExpandido] = useState<any | null>(null);

  const carregar = useCallback(async () => {
    const filtro = `especie=${encodeURIComponent(especie)}`;
    const [novosItens, novosAnimais, novosLotes, novosCiclos, novosPastos] = await Promise.all([
      pedir(`${tipo}?${filtro}`),
      pedir(`animais?${filtro}`),
      pedir(`lotes?${filtro}`),
      pedir(`ciclos?${filtro}`),
      pedir(`pastos?${filtro}`),
    ]);
    setItens(novosItens);
    setAnimais(novosAnimais);
    setLotes(novosLotes);
    setCiclos(novosCiclos);
    setPastos(novosPastos);
  }, [tipo, especie]);

  useEffect(() => {
    carregar()
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, [carregar]);

  const itensFiltrados = useMemo(() => {
    const texto = buscaLista.trim().toUpperCase();
    if (!texto) return itens;
    return itens.filter((item) =>
      [item.nome, item.descricao].some((v) => String(v || '').toUpperCase().includes(texto))
    );
  }, [itens, buscaLista]);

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
    const corpo: any = {
      nome: form.nome,
      descricao: form.descricao,
      inicio: form.inicio,
      fim: form.fim || null,
      especieId: especie,
    };
    if (tipo === 'lotes') corpo.cicloId = form.cicloId || null;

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

  const abrirNovo = () => {
    setMembrosDe(null);
    setForm({
      id: null,
      nome: '',
      descricao: '',
      inicio: hojeLocal(),
      fim: '',
      cicloId: '',
    });
  };

  const abrirEdicao = (item: any) => {
    setMembrosDe(null);
    setForm({
      id: item.id,
      nome: item.nome,
      descricao: item.descricao || '',
      inicio: item.inicio.slice(0, 10),
      fim: item.fim ? item.fim.slice(0, 10) : '',
      cicloId: item.cicloId || '',
    });
  };

  // ==========================================
  // MEMBROS: lote = animais; ciclo = lotes
  // ==========================================
  const abrirMembros = (item: any) => {
    setForm(null);
    setMembrosDe(item);
  };

  const itensMembros: ItemSelecao[] = useMemo(() => {
    if (!membrosDe) return [];

    if (tipo === 'lotes') {
      return animais.map((a) => {
        const deOutroLote = a.loteId && a.loteId !== membrosDe.id;
        return {
          id: a.id,
          titulo: `${a.identificacao}${a.nome ? ` — ${a.nome}` : ''}`,
          subtitulo: `${a.categoria?.nome || ''}${a.pasto?.nome ? ` · ${a.pasto.nome}` : ''}`,
          desabilitado: a.status === 'INATIVO',
          motivo: a.status === 'INATIVO' ? 'Animal inativo' : undefined,
          aviso: deOutroLote ? `Sairá de ${a.lote?.nome || 'outro lote'} se marcado` : undefined,
        };
      });
    }

    // Ciclo: membros são lotes
    return lotes.map((l) => {
      const deOutroCiclo = l.cicloId && l.cicloId !== membrosDe.id;
      return {
        id: l.id,
        titulo: l.nome,
        subtitulo: l.cabecas != null ? `${l.cabecas} cabeça(s)` : undefined,
        desabilitado: !!l.fim,
        motivo: l.fim ? 'Lote encerrado' : undefined,
        aviso: deOutroCiclo ? `Sairá de ${l.ciclo?.nome || 'outro ciclo'} se marcado` : undefined,
      };
    });
  }, [membrosDe, animais, lotes, tipo]);

  const selecionadosIniciais = useMemo(() => {
    if (!membrosDe) return [];
    return tipo === 'lotes' ? membrosDe.animaisIds || [] : membrosDe.lotesIds || [];
  }, [membrosDe, tipo]);

  const salvarMembros = async (ids: string[]) => {
    if (!membrosDe) return;
    const rota = tipo === 'lotes' ? 'animais' : 'lotes';
    const corpo = tipo === 'lotes' ? { animaisIds: ids } : { lotesIds: ids };
    const res = await pedir(`${tipo}/${membrosDe.id}/${rota}`, 'PUT', corpo);
    setMembrosDe(null);
    await carregar();
    return res;
  };

  // ==========================================
  // MOVER LOTE ENTRE PASTOS
  // ==========================================
  const opcoesPasto: OpcaoDestino[] = useMemo(
    () =>
      pastos.map((p) => ({
        id: p.id,
        nome: p.nome,
        detalhe: p._count?.animais != null ? `${p._count.animais} animal(is)` : undefined,
        desabilitado: String(p.status).toUpperCase() === 'BLOQUEADO',
        motivo: String(p.status).toUpperCase() === 'BLOQUEADO' ? 'Pasto BLOQUEADO não recebe animais.' : undefined,
      })),
    [pastos]
  );

  const moverLote = async (pastoDestinoId: string | null) => {
    if (!moverPastoDe) return;
    await pedir(`lotes/${moverPastoDe.id}/mover-pasto`, 'POST', { pastoDestinoId });
    setMoverPastoDe(null);
    await carregar();
  };

  const abrirHistorico = async (item: any) => {
    setHistoricoDe(item);
    setMovimentacoes([]);
    try {
      const lista = await pedir(`lotes/${item.id}/movimentacoes`);
      setMovimentacoes(lista);
    } catch {
      setMovimentacoes([]);
    }
  };

  // ==========================================
  // VISÃO DOS MEMBROS DO CICLO (lotes -> pastos -> animais)
  // ==========================================
  const ciclosComDetalhe = useMemo(() => {
    return itensFiltrados.map((item) => {
      if (tipo !== 'ciclos') return item;
      const lotesDoCiclo = lotes.filter((l) => l.cicloId === item.id);
      const animaisDoCiclo = animais.filter((a) => lotesDoCiclo.some((l) => l.id === a.loteId));
      const pastosDoCiclo = pastos.filter((p) => animaisDoCiclo.some((a) => a.pastoId === p.id));
      return { ...item, _lotes: lotesDoCiclo, _animais: animaisDoCiclo, _pastos: pastosDoCiclo };
    });
  }, [itensFiltrados, lotes, animais, pastos, tipo]);

  const renderMembrosCiclo = (item: any) => {
    if (visaoMembrosCiclo === 'lotes') {
      return (item._lotes || []).map((l: any) => l.nome).join(', ') || '-';
    }
    if (visaoMembrosCiclo === 'pastos') {
      return (item._pastos || []).map((p: any) => p.nome).join(', ') || '-';
    }
    return `${(item._animais || []).length} animal(is)`;
  };

  // ==========================================
  // CABEÇALHO DA TABELA (thead) — usado no TabelaScroll
  // ==========================================
  const cabecalho = (
    <tr className="border-b border-gray-200">
      <th className="p-3 font-semibold">Nome</th>
      <th className="p-3 font-semibold">Descrição</th>
      <th className="p-3 font-semibold">Início</th>
      <th className="p-3 font-semibold">Encerramento</th>
      {tipo === 'lotes' && <th className="p-3 font-semibold">Ciclo</th>}
      {tipo === 'ciclos' && (
        <th className="p-3 font-semibold">
          <button
            type="button"
            onClick={() =>
              setVisaoMembrosCiclo(
                visaoMembrosCiclo === 'lotes'
                  ? 'pastos'
                  : visaoMembrosCiclo === 'pastos'
                    ? 'animais'
                    : 'lotes'
              )
            }
            className="flex items-center gap-1 text-[#1b4332] font-bold"
            title="Clique para alternar: lotes -> pastos -> animais"
          >
            <Repeat size={14} />
            {visaoMembrosCiclo === 'lotes' ? 'Lotes' : visaoMembrosCiclo === 'pastos' ? 'Pastos' : 'Animais'}
          </button>
        </th>
      )}
      <th className="p-3 font-semibold">Cabeças</th>
      <th className="p-3 font-semibold text-right">Ações</th>
    </tr>
  );

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* CABEÇALHO PADRÃO */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-start gap-4">
        {/* Esquerda: título + busca */}
        <div className="flex flex-col gap-2 w-full md:w-auto">
          <div>
            <h1 className="text-2xl font-bold text-[#1b4332] flex items-center gap-2">
              {tipo === 'lotes' ? <Warehouse size={22} /> : null}
              {t.titulo}
            </h1>
            <p className="text-sm text-gray-500">{t.ajuda}</p>
          </div>
          <input
            type="text"
            placeholder={`Buscar ${t.singular}...`}
            className="border border-gray-300 rounded p-2 text-sm text-gray-700 bg-white w-full md:w-72"
            value={buscaLista}
            onChange={(e) => setBuscaLista(e.target.value)}
          />
        </div>

        {/* Direita: pílula acima do botão novo */}
        <div className="flex flex-col items-end gap-2 w-full md:w-auto">
          {tipo === 'lotes' && (
            <div className="flex bg-[#1b4332] rounded-lg p-1">
              <button
                type="button"
                onClick={() => setVisao('tabela')}
                className={`px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1 transition-all ${
                  visao === 'tabela' ? 'bg-white text-[#1b4332] shadow-sm' : 'text-green-100 hover:text-white'
                }`}
              >
                <List size={14} /> Tabela
              </button>
              <button
                type="button"
                onClick={() => setVisao('cards')}
                className={`px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1 transition-all ${
                  visao === 'cards' ? 'bg-white text-[#1b4332] shadow-sm' : 'text-green-100 hover:text-white'
                }`}
              >
                <LayoutGrid size={14} /> Cards
              </button>
            </div>
          )}
          <button
            type="button"
            className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50 flex items-center gap-2"
            onClick={abrirNovo}
          >
            <Plus size={16} /> Novo {t.singular}
          </button>
        </div>
      </div>

      {erro && (
        <div role="alert" className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-medium border border-red-200 flex items-center gap-2">
          <AlertCircle size={18} /> {erro}
        </div>
      )}

      {/* FORMULÁRIO DE CRIAR/EDITAR */}
      {form && (
        <form onSubmit={salvar} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
          <div className={`grid grid-cols-1 gap-4 ${tipo === 'lotes' ? 'md:grid-cols-5' : 'md:grid-cols-4'}`}>
            <label className="text-xs font-semibold text-gray-600 uppercase">
              Nome *
              <input
                required
                autoFocus
                className="block w-full mt-1 border border-gray-300 rounded-lg p-2 text-sm text-gray-900 normal-case font-normal"
                placeholder={t.exemplo}
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
              />
            </label>
            <label className="text-xs font-semibold text-gray-600 uppercase">
              Descrição
              <input
                className="block w-full mt-1 border border-gray-300 rounded-lg p-2 text-sm text-gray-900 normal-case font-normal"
                value={form.descricao}
                onChange={(e) => setForm({ ...form, descricao: e.target.value })}
              />
            </label>
            <label className="text-xs font-semibold text-gray-600 uppercase">
              Início *
              <input
                type="date"
                required
                className="block w-full mt-1 border border-gray-300 rounded-lg p-2 text-sm text-gray-900 normal-case font-normal"
                value={form.inicio}
                onChange={(e) => setForm({ ...form, inicio: e.target.value })}
              />
            </label>
            <label className="text-xs font-semibold text-gray-600 uppercase">
              Encerramento
              <input
                type="date"
                min={form.inicio}
                className="block w-full mt-1 border border-gray-300 rounded-lg p-2 text-sm text-gray-900 normal-case font-normal"
                value={form.fim}
                onChange={(e) => setForm({ ...form, fim: e.target.value })}
              />
            </label>
            {tipo === 'lotes' && (
              <label className="text-xs font-semibold text-gray-600 uppercase">
                Ciclo (opcional)
                <select
                  value={form.cicloId}
                  onChange={(e) => setForm({ ...form, cicloId: e.target.value })}
                  className="block w-full mt-1 border border-gray-300 rounded-lg p-2 text-sm text-gray-900 normal-case font-normal"
                >
                  <option value="">Sem ciclo</option>
                  {ciclos.filter((c) => !c.fim).map((c) => (
                    <option key={c.id} value={c.id}>{c.nome}</option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={ocupado}
              className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
            >
              Salvar
            </button>
            <button type="button" onClick={() => setForm(null)} className="px-4 py-2 text-sm text-gray-700">
              Cancelar
            </button>
          </div>
        </form>
      )}

      {/* VISUALIZAÇÃO: CARDS (só lotes) ou TABELA */}
      {tipo === 'lotes' && visao === 'cards' ? (
        <CardLotes
          itens={itensFiltrados}
          pastos={pastos}
          onAbrirAnimais={abrirMembros}
          onAbrirHistorico={abrirHistorico}
          onEditar={abrirEdicao}
          onExcluir={excluir}
          onMoverPasto={(l) => setMoverPastoDe(l)}
        />
      ) : (
        <TabelaScroll cabecalho={cabecalho}>
          <tbody className="divide-y divide-gray-200 text-gray-800">
            {ciclosComDetalhe.length === 0 && (
              <tr>
                <td colSpan={8} className="p-8 text-center text-gray-500 italic">
                  {carregando ? 'Carregando...' : `Nenhum ${t.singular} cadastrado.`}
                </td>
              </tr>
            )}
            {ciclosComDetalhe.map((item) => (
              <tr key={item.id}>
                <td className="p-3 font-bold">{item.nome}</td>
                <td className="p-3">{item.descricao || '-'}</td>
                <td className="p-3">{formatarData(item.inicio)}</td>
                <td className="p-3">{item.fim ? formatarData(item.fim) : 'Em aberto'}</td>
                {tipo === 'lotes' && (
                  <td className="p-3">
                    {item.ciclo?.nome || '-'}
                  </td>
                )}
                {tipo === 'ciclos' && (
                  <td className="p-3">{renderMembrosCiclo(item)}</td>
                )}
                <td className="p-3">{item.cabecas ?? 0}</td>
                <td className="p-3">
                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      disabled={!!item.fim || ocupado}
                      title={item.fim ? 'Encerrado' : tipo === 'lotes' ? 'Escolher animais' : 'Escolher lotes'}
                      onClick={() => abrirMembros(item)}
                      className="text-[#1b4332] flex items-center gap-1 disabled:opacity-40"
                    >
                      <Users size={16} /> Membros
                    </button>

                    {tipo === 'lotes' && (
                      <>
                        <button
                          type="button"
                          onClick={() => setMoverPastoDe(item)}
                          title="Mover lote para pasto"
                          className="text-gray-600 hover:text-gray-900"
                        >
                          <ArrowRightLeft size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => abrirHistorico(item)}
                          title="Histórico de movimentação"
                          className="text-gray-600 hover:text-gray-900"
                        >
                          <History size={16} />
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      aria-label={`Editar ${item.nome}`}
                      onClick={() => abrirEdicao(item)}
                      className="text-gray-500 hover:text-gray-800"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Excluir ${item.nome}`}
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
        </TabelaScroll>
      )}

      {/* MODAL DE MEMBROS */}
      {membrosDe && (
        <ModalSelecaoAnimais
          titulo={
            tipo === 'lotes'
              ? `Animais do lote ${membrosDe.nome}`
              : `Lotes do ciclo ${membrosDe.nome}`
          }
          subtitulo={tipo === 'lotes' ? 'Selecione os animais do lote' : 'Selecione os lotes do ciclo'}
          placeholderBusca={tipo === 'lotes' ? 'Buscar animal...' : 'Buscar lote...'}
          itens={itensMembros}
          selecionadosIniciais={selecionadosIniciais}
          onConfirmar={salvarMembros}
          onFechar={() => setMembrosDe(null)}
        />
      )}

      {/* MODAL DE MOVER LOTE ENTRE PASTOS */}
      {moverPastoDe && (
        <ModalSelecaoDestino
          titulo={`Mover lote ${moverPastoDe.nome} para pasto`}
          subtitulo="Todos os animais do lote vão para o pasto escolhido."
          placeholderBusca="Buscar pasto..."
          opcoes={opcoesPasto}
          permitirSemDestino
          rotuloSemDestino="Sem pasto"
          onConfirmar={moverLote}
          onFechar={() => setMoverPastoDe(null)}
        />
      )}

      {/* MODAL DE HISTÓRICO */}
      {historicoDe && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-3">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <History size={18} /> Histórico — {historicoDe.nome}
            </h3>
            {movimentacoes.length === 0 ? (
              <p className="text-sm text-gray-500 italic">Nenhuma movimentação registrada.</p>
            ) : (
              <ul className="divide-y divide-gray-100 text-sm max-h-72 overflow-y-auto">
                {movimentacoes.map((m) => (
                  <li key={m.id} className="py-2">
                    <span className="font-semibold">{formatarData(m.data)}</span>
                    {' — '}
                    {m.pastoOrigem?.nome || 'Sem pasto'} → {m.pastoDestino?.nome || 'Sem pasto'}
                    {m.observacao ? ` · ${m.observacao}` : ''}
                  </li>
                ))}
              </ul>
            )}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setHistoricoDe(null)}
                className="px-4 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-100"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}