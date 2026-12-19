'use client';

// ==========================================
// BARRA DE AÇÕES EM MASSA (lista de animais)
// Botões principais visíveis + menu "Mais ações".
// A escolha de lote/pasto é feita por MODAL (com busca e contagem),
// via ModalSelecaoDestino. Todas as funções anteriores continuam.
// ==========================================
import { useEffect, useMemo, useState } from 'react';
import { MoreHorizontal, Warehouse, MapPin, Trash2, X, Plus } from 'lucide-react';
import ModalSelecaoDestino, { OpcaoDestino } from '@/components/rebanho/ModalSelecaoDestino';
import { API_URL } from '@/utils/api';

type Props = {
  especie: string;
  selecionados: string[];
  itensLabel: string;
  onConcluir: () => void;
  onLimparSelecao: () => void;
};

const SITUACOES = ['SAUDÁVEL', 'EM TRATAMENTO', 'EM QUARENTENA', 'VENDIDO', 'MORTO', 'TRANSFERIDO'];

export default function AcoesEmMassa({
  especie,
  selecionados,
  itensLabel,
  onConcluir,
  onLimparSelecao,
}: Props) {
  const [pastos, setPastos] = useState<any[]>([]);
  const [lotes, setLotes] = useState<any[]>([]);
  const [categorias, setCategorias] = useState<any[]>([]);

  // Modais / menus
  const [modalLote, setModalLote] = useState(false);
  const [modalPasto, setModalPasto] = useState(false);
  const [modalNovoLote, setModalNovoLote] = useState(false);
  const [modalSituacao, setModalSituacao] = useState(false);
  const [modalCategoria, setModalCategoria] = useState(false);
  const [maisAberto, setMaisAberto] = useState(false);

  // Campos de formulários
  const [novoLoteNome, setNovoLoteNome] = useState('');
  const [situacaoNova, setSituacaoNova] = useState('');
  const [categoriaNova, setCategoriaNova] = useState('');

  const [erro, setErro] = useState('');
  const [executando, setExecutando] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/api/pastos?especie=${especie}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : []))
      .then(setPastos)
      .catch(() => {});
    fetch(`${API_URL}/api/lotes?especie=${especie}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : []))
      .then((lista: any[]) => setLotes(lista.filter((l) => !l.fim)))
      .catch(() => {});
    fetch(`${API_URL}/api/categorias?especie=${especie}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : []))
      .then(setCategorias)
      .catch(() => {});
  }, [especie]);

  // Opções para os modais
  const opcoesLote: OpcaoDestino[] = useMemo(
    () =>
      lotes.map((l) => ({
        id: l.id,
        nome: l.nome,
        detalhe: l.cabecas != null ? `${l.cabecas} cabeça(s)` : undefined,
      })),
    [lotes]
  );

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

  // ==========================================
  // AÇÕES
  // ==========================================
  const excluirSelecionados = async () => {
    if (!confirm(`Tem certeza que deseja excluir ${selecionados.length} ${itensLabel}?`)) return;
    setExecutando(true);
    setErro('');
    try {
      for (const id of selecionados) {
        await fetch(`${API_URL}/api/animais/${id}`, { method: 'DELETE' });
      }
      onLimparSelecao();
      onConcluir();
    } catch (e: any) {
      setErro(e.message || 'Erro ao excluir.');
    } finally {
      setExecutando(false);
    }
  };

  const retirarDoPasto = async () => {
    if (!confirm('Retirar os animais selecionados do pasto?')) return;
    setExecutando(true);
    setErro('');
    try {
      for (const id of selecionados) {
        await fetch(`${API_URL}/api/animais/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pastoId: null }),
        });
      }
      onLimparSelecao();
      onConcluir();
    } catch (e: any) {
      setErro(e.message || 'Erro ao retirar do pasto.');
    } finally {
      setExecutando(false);
    }
  };

  const adicionarALote = async (loteId: string | null) => {
    if (!loteId) return;
    setExecutando(true);
    setErro('');
    try {
      const res = await fetch(`${API_URL}/api/lotes/${loteId}/animais`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ animaisIds: selecionados }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || 'Erro ao adicionar ao lote.');
      }
      setModalLote(false);
      onLimparSelecao();
      onConcluir();
    } catch (e: any) {
      setErro(e.message);
      throw e;
    } finally {
      setExecutando(false);
    }
  };

  const moverParaPasto = async (pastoId: string | null) => {
    if (!pastoId) return;
    setExecutando(true);
    setErro('');
    try {
      for (const id of selecionados) {
        const res = await fetch(`${API_URL}/api/animais/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pastoId }),
        });
        if (!res.ok) {
          const d = await res.json().catch(() => ({}));
          throw new Error(d.error || `Erro no animal ${id}`);
        }
      }
      setModalPasto(false);
      onLimparSelecao();
      onConcluir();
    } catch (e: any) {
      setErro(e.message);
      throw e;
    } finally {
      setExecutando(false);
    }
  };

  const criarLoteComSelecionados = async () => {
    setErro('');
    if (!novoLoteNome.trim()) {
      setErro('Informe o nome do lote.');
      return;
    }
    setExecutando(true);
    try {
      const resLote = await fetch(`${API_URL}/api/lotes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: novoLoteNome.trim(),
          especieId: especie,
          inicio: new Date().toISOString().slice(0, 10),
        }),
      });
      if (!resLote.ok) {
        const d = await resLote.json().catch(() => ({}));
        throw new Error(d.error || 'Erro ao criar o lote.');
      }
      const lote = await resLote.json();

      const resVinc = await fetch(`${API_URL}/api/lotes/${lote.id}/animais`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ animaisIds: selecionados }),
      });
      if (!resVinc.ok) {
        const d = await resVinc.json().catch(() => ({}));
        throw new Error(d.error || 'Erro ao vincular animais ao lote.');
      }

      setModalNovoLote(false);
      setNovoLoteNome('');
      onLimparSelecao();
      onConcluir();
    } catch (e: any) {
      setErro(e.message);
    } finally {
      setExecutando(false);
    }
  };

  const alterarSituacao = async () => {
    setErro('');
    if (!situacaoNova) return;
    setExecutando(true);
    try {
      for (const id of selecionados) {
        const res = await fetch(`${API_URL}/api/animais/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ situacao: situacaoNova }),
        });
        if (!res.ok) {
          const d = await res.json().catch(() => ({}));
          throw new Error(d.error || `Erro no animal ${id}`);
        }
      }
      setModalSituacao(false);
      setSituacaoNova('');
      onLimparSelecao();
      onConcluir();
    } catch (e: any) {
      setErro(e.message);
    } finally {
      setExecutando(false);
    }
  };

  const alterarCategoria = async () => {
    setErro('');
    if (!categoriaNova) return;
    setExecutando(true);
    try {
      for (const id of selecionados) {
        const res = await fetch(`${API_URL}/api/animais/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ categoriaId: categoriaNova }),
        });
        if (!res.ok) {
          const d = await res.json().catch(() => ({}));
          throw new Error(d.error || `Erro no animal ${id}`);
        }
      }
      setModalCategoria(false);
      setCategoriaNova('');
      onLimparSelecao();
      onConcluir();
    } catch (e: any) {
      setErro(e.message);
    } finally {
      setExecutando(false);
    }
  };

  return (
    // VISUAL: barra cinza clara, padding, espaço entre elementos
    <div className="p-3 bg-gray-50 flex flex-wrap items-center justify-between gap-3">
      {/* Contagem */}
      <span className="text-sm font-medium text-gray-800">
        {selecionados.length} {itensLabel} na seleção
      </span>

      {/* Botões principais */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setModalLote(true)}
          disabled={executando}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#1b4332] text-white hover:bg-[#2d6a4f] disabled:opacity-50"
          title="Adicionar a lote"
        >
          <Warehouse size={14} /> Lote
        </button>

        <button
          type="button"
          onClick={() => setModalPasto(true)}
          disabled={executando}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#1b4332] text-white hover:bg-[#2d6a4f] disabled:opacity-50"
          title="Mover para pasto"
        >
          <MapPin size={14} /> Pasto
        </button>

        <button
          type="button"
          onClick={() => setModalNovoLote(true)}
          disabled={executando}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border border-[#1b4332] text-[#1b4332] hover:bg-[#1b4332] hover:text-white disabled:opacity-50"
          title="Criar lote com selecionados"
        >
          <Plus size={14} /> Criar lote
        </button>

        <button
          type="button"
          onClick={retirarDoPasto}
          disabled={executando}
          className="px-3 py-1.5 rounded-lg text-xs font-bold border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:opacity-50"
        >
          Retirar do pasto
        </button>

        {/* Menu "Mais ações" */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setMaisAberto((v) => !v)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border border-gray-300 text-gray-700 hover:bg-gray-100"
            title="Mais ações"
          >
            <MoreHorizontal size={14} /> Mais ações
          </button>

          {maisAberto && (
            // VISUAL: menu suspenso (branco, arredondado, sombra)
            <div className="absolute right-0 mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-200 z-20 overflow-hidden">
              <button
                type="button"
                onClick={() => { setMaisAberto(false); setModalSituacao(true); }}
                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                Alterar situação
              </button>
              <button
                type="button"
                onClick={() => { setMaisAberto(false); setModalCategoria(true); }}
                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                Alterar categoria
              </button>
              <button
                type="button"
                onClick={() => { setMaisAberto(false); excluirSelecionados(); }}
                className="w-full text-left px-4 py-2 text-sm text-red-700 hover:bg-red-50 flex items-center gap-2"
              >
                <Trash2 size={14} /> Excluir selecionados
              </button>
            </div>
          )}
        </div>
      </div>

      {erro && (
        <p className="w-full text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-2">
          {erro}
        </p>
      )}

      {/* ==========================================
          MODAIS
          ========================================== */}

      {modalLote && (
        <ModalSelecaoDestino
          titulo="Adicionar a lote"
          subtitulo={`${selecionados.length} ${itensLabel} selecionado(s)`}
          placeholderBusca="Buscar lote..."
          opcoes={opcoesLote}
          onConfirmar={async (id) => { await adicionarALote(id); }}
          onFechar={() => setModalLote(false)}
        />
      )}

      {modalPasto && (
        <ModalSelecaoDestino
          titulo="Mover para pasto"
          subtitulo={`${selecionados.length} ${itensLabel} selecionado(s)`}
          placeholderBusca="Buscar pasto..."
          opcoes={opcoesPasto}
          onConfirmar={async (id) => { await moverParaPasto(id); }}
          onFechar={() => setModalPasto(false)}
        />
      )}

      {modalNovoLote && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-gray-800">Criar lote com selecionados</h3>
            {erro && <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-2">{erro}</p>}
            <label className="block text-xs font-semibold text-gray-600 uppercase">
              Nome do novo lote
              <input
                value={novoLoteNome}
                onChange={(e) => setNovoLoteNome(e.target.value)}
                placeholder="EX: ENGORDA 01"
                className="mt-1 w-full border border-gray-300 rounded-lg p-2 text-sm text-gray-900 normal-case font-normal"
              />
            </label>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setModalNovoLote(false)} className="px-4 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-100">Cancelar</button>
              <button type="button" onClick={criarLoteComSelecionados} disabled={executando || !novoLoteNome.trim()} className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50">
                {executando ? 'Criando...' : 'Criar lote'}
              </button>
            </div>
          </div>
        </div>
      )}

      {modalSituacao && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-gray-800">Alterar situação</h3>
            {erro && <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-2">{erro}</p>}
            <label className="block text-xs font-semibold text-gray-600 uppercase">
              Nova situação
              <select
                value={situacaoNova}
                onChange={(e) => setSituacaoNova(e.target.value)}
                className="mt-1 w-full border border-gray-300 rounded-lg p-2 text-sm text-gray-900 normal-case font-normal"
              >
                <option value="">Selecione...</option>
                {SITUACOES.map((s) => (<option key={s} value={s}>{s}</option>))}
              </select>
            </label>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setModalSituacao(false)} className="px-4 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-100">Cancelar</button>
              <button type="button" onClick={alterarSituacao} disabled={executando || !situacaoNova} className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50">
                {executando ? 'Alterando...' : 'Alterar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {modalCategoria && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-gray-800">Alterar categoria</h3>
            {erro && <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-2">{erro}</p>}
            <label className="block text-xs font-semibold text-gray-600 uppercase">
              Nova categoria
              <select
                value={categoriaNova}
                onChange={(e) => setCategoriaNova(e.target.value)}
                className="mt-1 w-full border border-gray-300 rounded-lg p-2 text-sm text-gray-900 normal-case font-normal"
              >
                <option value="">Selecione...</option>
                {categorias.map((c) => (<option key={c.id} value={c.id}>{c.nome}</option>))}
              </select>
            </label>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setModalCategoria(false)} className="px-4 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-100">Cancelar</button>
              <button type="button" onClick={alterarCategoria} disabled={executando || !categoriaNova} className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50">
                {executando ? 'Alterando...' : 'Alterar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}