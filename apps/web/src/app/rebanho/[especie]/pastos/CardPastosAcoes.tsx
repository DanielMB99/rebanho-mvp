'use client';

// ==========================================
// JANELA DE AÇÕES DO PASTO
// - Animais do pasto, cabeças, peso, taxa de lotação
// - Adicionar animais / retirar animal
// - Mover lote inteiro para outro pasto
// - Histórico de movimentações do pasto (entrou/saiu)
// - Aplicar sanidade nos animais do pasto (modal já com destinoInicial = PASTO)
// ==========================================
import { useCallback, useEffect, useMemo, useState } from 'react';
import { X, Pencil, Trash2, Fence, Lock, AlertTriangle, PauseCircle, Ruler, PawPrint, ArrowRightLeft, Plus, History, Syringe, ArrowRight } from 'lucide-react';
import { useUnidades } from '../../../../contexts/UnidadesContext';
import { temaCardPasto } from './helpersPastos';
import { pedir } from '@/utils/api';
import { formatarData } from '@/utils/datas';
import ModalSelecaoAnimais, { ItemSelecao } from '@/components/rebanho/ModalSelecaoAnimais';
import ModalSelecaoDestino, { OpcaoDestino } from '@/components/rebanho/ModalSelecaoDestino';
import ModalNovaAplicacao from '@/components/rebanho/sanidade/ModalNovaAplicacao';

export default function CardPastosAcoes({
  pasto,
  unidadeAreaEspecie,
  onFechar,
  onEditar,
  onExcluir,
  onAtualizar,
}: {
  pasto: any;
  unidadeAreaEspecie?: string | null;
  onFechar: () => void;
  onEditar: (pasto: any) => void;
  onExcluir: (pasto: any) => void;
  onAtualizar?: () => void;
}) {
  const { formatarAreaEspecie } = useUnidades();
  const bloqueado = String(pasto.status).toUpperCase() === 'BLOQUEADO';
  const descanso = String(pasto.situacao).toUpperCase() === 'EM DESCANSO';
  const finalidade = String(pasto.finalidade || 'EM PRODUCAO').toUpperCase();
  const tema = temaCardPasto(pasto);

  const [animais, setAnimais] = useState<any[]>([]);
  const [animaisTodos, setAnimaisTodos] = useState<any[]>([]);
  const [lotes, setLotes] = useState<any[]>([]);
  const [pastosDestino, setPastosDestino] = useState<any[]>([]);
  const [movs, setMovs] = useState<any[]>([]);
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);

  const [modalAddAnimais, setModalAddAnimais] = useState(false);
  const [modalMoverLote, setModalMoverLote] = useState(false);
  const [loteParaMover, setLoteParaMover] = useState<any | null>(null);
  const [modalSanidade, setModalSanidade] = useState(false);
  const [insumosSanidade, setInsumosSanidade] = useState<any[]>([]);

  const carregar = useCallback(async () => {
    try {
      const det = await pedir(`pastos/${pasto.id}/animais`);
      setAnimais(det.animais || []);
      const todos = await pedir('animais');
      setAnimaisTodos(todos);
      const ls = await pedir('lotes');
      setLotes(ls);
      const ps = await pedir('pastos');
      setPastosDestino(ps);
      const m = await pedir(`pastos/${pasto.id}/movimentacoes`);
      setMovs(m.movimentacoes || []);
    } catch {}
  }, [pasto.id]);

  useEffect(() => { carregar(); }, [carregar]);

  // Insumos de sanidade (vacina, medicamento, vermífugo)
  useEffect(() => {
    pedir('insumos')
      .then((lista: any[]) =>
        setInsumosSanidade(lista.filter((i) => ['VACINA', 'MEDICAMENTO', 'VERMÍFUGO'].includes(i.categoria)))
      )
      .catch(() => {});
  }, []);

  const totalCabecas = animais.reduce((acc, a) => acc + (a.quantidade || 1), 0);
  const pesoTotal = animais.reduce((acc, a) => acc + (a.peso || 0) * (a.quantidade || 1), 0);
  const hectares = pasto.hectares || 0;
  const taxaLotacao = hectares > 0 ? (pesoTotal / 450) / hectares : 0;

  const lotesNoPasto = lotes.filter((l) => animais.some((a) => a.loteId === l.id));

  const retirarAnimal = async (animalId: string) => {
    setErro('');
    setOcupado(true);
    try {
      const res = await fetch(`/api/animais/${animalId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pastoId: null }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || 'Erro ao retirar animal.');
      }
      await carregar();
      onAtualizar?.();
    } catch (e: any) {
      setErro(e.message);
    } finally {
      setOcupado(false);
    }
  };

  const itensAdd: ItemSelecao[] = useMemo(() => {
    return animaisTodos
      .filter((a) => a.pastoId !== pasto.id)
      .map((a) => ({
        id: a.id,
        titulo: `${a.identificacao}${a.nome ? ` — ${a.nome}` : ''}`,
        subtitulo: `${a.situacao || ''}${a.pasto?.nome ? ` · ${a.pasto.nome}` : ''}`,
        desabilitado: a.status === 'INATIVO',
        motivo: a.status === 'INATIVO' ? 'Animal inativo' : undefined,
      }));
  }, [animaisTodos, pasto.id]);

  const salvarAddAnimais = async (ids: string[]) => {
    await pedir(`pastos/${pasto.id}/animais`, 'POST', { animaisIds: ids });
    setModalAddAnimais(false);
    await carregar();
    onAtualizar?.();
  };

  const opcoesPastoDestino: OpcaoDestino[] = useMemo(
    () =>
      pastosDestino
        .filter((p) => p.id !== pasto.id)
        .map((p) => ({
          id: p.id,
          nome: p.nome,
          detalhe: p._count?.animais != null ? `${p._count.animais} animal(is)` : undefined,
          desabilitado: String(p.status).toUpperCase() === 'BLOQUEADO',
          motivo: String(p.status).toUpperCase() === 'BLOQUEADO' ? 'Pasto BLOQUEADO não recebe animais.' : undefined,
        })),
    [pastosDestino, pasto.id]
  );

  const confirmarMoverLote = async (pastoDestinoId: string | null) => {
    if (!loteParaMover) return;
    await pedir(`lotes/${loteParaMover.id}/mover-pasto`, 'POST', { pastoDestinoId });
    setModalMoverLote(false);
    setLoteParaMover(null);
    await carregar();
    onAtualizar?.();
  };

  const salvarSanidadePasto = async (dados: any) => {
    await pedir('sanidade', 'POST', dados);
    setModalSanidade(false);
    await carregar();
    onAtualizar?.();
  };

  return (
    // Fundo escuro translúcido com blur; centraliza o modal; z-50 acima do restante
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      {/* Card do modal: branco, rounded-2xl, sombra forte, largura máxima, scroll interno */}
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-100 relative">
        {/* CABEÇALHO — faixa colorida conforme o tema do pasto (rounded-t-2xl no topo) */}
        <div className={`p-6 text-white relative ${tema.header}`}>
          <button
            onClick={onFechar}
            className="absolute top-4 right-4 text-white/80 hover:text-white hover:bg-white/20 rounded-full p-1 transition-colors"
          >
            <X size={24} />
          </button>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
              <Fence size={28} className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{pasto.nome}</h2>
              <p className="text-white/80 text-sm">
                {pasto.tipo} · {pasto.situacao}
              </p>
            </div>
          </div>
        </div>

        {/* CORPO — fundo do tema (body) e espaçamento vertical */}
        <div className={`p-6 space-y-4 ${tema.body}`}>
          {erro && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-2">{erro}</p>
          )}

          {/* 4 cards de resumo: área, cabeças, peso total, taxa de lotação */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
              <p className="text-[10px] text-gray-600 font-bold uppercase mb-1 flex items-center gap-1">
                <Ruler size={12} /> Área
              </p>
              <p className="text-base font-bold text-gray-900">
                {formatarAreaEspecie(pasto.hectares, unidadeAreaEspecie)}
              </p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
              <p className="text-[10px] text-gray-600 font-bold uppercase mb-1 flex items-center gap-1">
                <PawPrint size={12} /> Cabeças
              </p>
              <p className="text-base font-bold text-gray-900">{totalCabecas}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
              <p className="text-[10px] text-gray-600 font-bold uppercase mb-1">Peso total</p>
              <p className="text-base font-bold text-gray-900">{pesoTotal.toFixed(1)} kg</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
              <p className="text-[10px] text-gray-600 font-bold uppercase mb-1">Taxa de lotação</p>
              <p className="text-base font-bold text-gray-900">{taxaLotacao.toFixed(2)} UA/ha</p>
            </div>
          </div>

          {/* Espécies do pasto */}
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <p className="text-[10px] text-gray-600 font-bold uppercase mb-1">Espécies</p>
            <p className="text-sm font-bold text-gray-900">
              {(pasto.especies || []).map((e: any) => e.nome).join(', ') || '-'}
            </p>
          </div>

          {/* Aviso de pasto BLOQUEADO */}
          {bloqueado && (
            <div className="flex items-start gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
              <Lock size={14} className="mt-0.5 shrink-0" />
              <span>Pasto BLOQUEADO: não pode receber animais.</span>
            </div>
          )}
          {/* Aviso de pasto em DESCANSO */}
          {descanso && !bloqueado && (
            <div className="flex items-start gap-2 text-xs text-slate-600 bg-slate-100 border border-slate-200 rounded-lg p-3">
              <PauseCircle size={14} className="mt-0.5 shrink-0" />
              <span>Pasto em DESCANSO: não recebe animais no momento.</span>
            </div>
          )}
          {/* Aviso de finalidade diferente de produção */}
          {finalidade !== 'EM PRODUCAO' && finalidade !== 'EM PRODUÇÃO' && !bloqueado && (
            <div className="flex items-start gap-2 text-xs text-amber-700 bg-amber-50/70 border border-amber-200 rounded-lg p-3">
              <AlertTriangle size={14} className="mt-0.5 shrink-0" />
              <span>Pasto de <strong>{finalidade}</strong>: só recebe animais na situação compatível.</span>
            </div>
          )}

          {/* ANIMAIS DO PASTO */}
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
              <h3 className="text-sm font-bold text-gray-800">Animais neste pasto ({animais.length})</h3>
              <div className="flex items-center gap-3">
                {/* Botão Adicionar animais (verde da marca) */}
                <button
                  type="button"
                  onClick={() => setModalAddAnimais(true)}
                  className="flex items-center gap-1 text-xs font-bold text-[#1b4332] hover:text-[#2d6a4f]"
                >
                  <Plus size={14} /> Adicionar animais
                </button>
                {/* Botão Aplicar sanidade (abre o modal já com destino PASTO) */}
                {animais.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setModalSanidade(true)}
                    className="flex items-center gap-1 text-xs font-bold text-[#1b4332] hover:text-[#2d6a4f]"
                  >
                    <Syringe size={14} /> Aplicar sanidade
                  </button>
                )}
              </div>
            </div>

            {animais.length === 0 ? (
              <p className="text-xs text-gray-500 italic">Nenhum animal neste pasto.</p>
            ) : (
              // Lista de animais com scroll interno (max-h-48) e divisórias cinza claras
              <ul className="divide-y divide-gray-100 text-sm max-h-48 overflow-y-auto">
                {animais.map((a) => (
                  <li key={a.id} className="py-2 flex items-center justify-between gap-2">
                    <span>
                      <strong>{a.identificacao}</strong>
                      {a.nome ? ` — ${a.nome}` : ''}
                      {a.lote?.nome ? ` · ${a.lote.nome}` : ''}
                    </span>
                    <button
                      onClick={() => retirarAnimal(a.id)}
                      disabled={ocupado}
                      className="text-xs font-bold text-red-600 hover:text-red-800 disabled:opacity-50"
                    >
                      Retirar
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* MOVER LOTE INTEIRO */}
          {lotesNoPasto.length > 0 && (
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm space-y-2">
              <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                <ArrowRightLeft size={14} /> Mover lote inteiro para outro pasto
              </h3>
              <div className="flex flex-wrap gap-2">
                {lotesNoPasto.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => { setLoteParaMover(l); setModalMoverLote(true); }}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold border border-[#1b4332] text-[#1b4332] hover:bg-[#1b4332] hover:text-white"
                  >
                    {l.nome}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* HISTÓRICO DE MOVIMENTAÇÕES DO PASTO */}
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2 mb-2">
              <History size={14} /> Histórico de movimentações ({movs.length})
            </h3>
            {movs.length === 0 ? (
              <p className="text-xs text-gray-500 italic">Nenhuma movimentação registrada para este pasto.</p>
            ) : (
              <ul className="divide-y divide-gray-100 text-sm max-h-48 overflow-y-auto">
                {movs.map((m) => (
                  <li key={m.id} className="py-2">
                    <div className="flex flex-wrap items-center gap-1.5 text-gray-800">
                      <span className="font-semibold">
                        {m.animal?.identificacao || '-'}
                        {m.animal?.nome ? ` — ${m.animal.nome}` : ''}
                      </span>
                      <span className="text-xs text-gray-500">{m.origemLabel || 'Sem'}</span>
                      <ArrowRight size={12} className="text-gray-400" />
                      <span className="text-xs text-gray-500">{m.destinoLabel || 'Sem'}</span>
                    </div>
                    <span className="text-xs text-gray-500">{formatarData(m.data)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* RODAPÉ — botões Excluir (vermelho claro) e Editar (verde da marca) */}
        <div className="p-4 border-t border-gray-200 flex justify-end gap-3 bg-white">
          <button
            onClick={() => onExcluir(pasto)}
            className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
          >
            <Trash2 size={16} /> Excluir
          </button>
          <button
            onClick={() => onEditar(pasto)}
            className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-6 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
          >
            <Pencil size={16} /> Editar
          </button>
        </div>

        {/* MODAIS */}
        {modalAddAnimais && (
          <ModalSelecaoAnimais
            titulo={`Adicionar animais a ${pasto.nome}`}
            subtitulo="Animais incompatíveis com a regra sanitária do pasto serão recusados."
            placeholderBusca="Buscar animal..."
            itens={itensAdd}
            onConfirmar={salvarAddAnimais}
            onFechar={() => setModalAddAnimais(false)}
          />
        )}

        {modalMoverLote && loteParaMover && (
          <ModalSelecaoDestino
            titulo={`Mover lote ${loteParaMover.nome} para pasto`}
            subtitulo="Todos os animais do lote vão para o pasto escolhido."
            placeholderBusca="Buscar pasto..."
            opcoes={opcoesPastoDestino}
            permitirSemDestino
            rotuloSemDestino="Sem pasto"
            onConfirmar={confirmarMoverLote}
            onFechar={() => { setModalMoverLote(false); setLoteParaMover(null); }}
          />
        )}

        {/* Modal de sanidade: agora com destinoInicial apontando para este pasto */}
        {modalSanidade && (
          <ModalNovaAplicacao
            especie={pasto.especies?.[0]?.id || ''}
            insumos={insumosSanidade}
            destinoInicial={{ tipo: 'PASTO', id: pasto.id }}
            onFechar={() => setModalSanidade(false)}
            onSalvar={salvarSanidadePasto}
          />
        )}
      </div>
    </div>
  );
}