'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Plus,
  GripVertical,
  MoreVertical,
  Pencil,
  Trash2,
  X,
  Check,
  Smile,
} from 'lucide-react';
import IconeEspecie from '../../../components/IconeEspecie';

// ==========================================
// ÍCONES DISPONÍVEIS
// ==========================================
const ICONES_DISPONIVEIS = [
  '🐂', '🐄', '🐖', '🐗', '🐐', '🐑', '🐴', '🦄', '🐔', '🐓', '🦆', '🦃', '🐟', '🐠', '🐡', '🦐', '🦀',
  '🐝', '🐞', '🦋', '🐃', '🐪', '🐫', '🐇', '🐀', '🐁', '🦜', '🦚', '🕊️', '🐢', '🐍', '🦎',
  '🐕', '🐈', '🐾', '🌾', '🌱', '🌿', '🍃', '🌳', '🌲', '🍎', '🍇', '🌽', '🥕', '🧀', '🥛',
];

// ==========================================
// RENDER DO ÍCONE DA ESPÉCIE
// Se for emoji/caractere curto, renderiza direto; senão usa IconeEspecie
// ==========================================
function IconeDaEspecie({
  icone,
  nomeEspecie,
  tamanho = 36,
}: {
  icone?: string | null;
  nomeEspecie: string;
  tamanho?: number;
}) {
  const valor = (icone || '').trim();
  const ehEmoji =
    valor.length > 0 &&
    valor.length <= 4 &&
    !/^[a-zA-Z0-9_-]+$/.test(valor);

  if (ehEmoji) {
    return (
      <span style={{ fontSize: tamanho }} className="leading-none">
        {valor}
      </span>
    );
  }

  return <IconeEspecie icone={icone || undefined} nomeEspecie={nomeEspecie} tamanho={tamanho} />;
}

// ==========================================
// COMPONENTE
// ==========================================
export default function ConfiguracoesAnimais() {
  const [especies, setEspecies] = useState<any[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [arrastandoId, setArrastandoId] = useState<string | null>(null);
  const [salvandoOrdem, setSalvandoOrdem] = useState(false);

  // Menu de ações por card
  const [menuAbertoId, setMenuAbertoId] = useState<string | null>(null);

  // Modal de nova espécie
  const [modalNovaAberta, setModalNovaAberta] = useState(false);
  const [nomeNovaEspecie, setNomeNovaEspecie] = useState('');
  const [criandoEspecie, setCriandoEspecie] = useState(false);

  // Modal de renomear
  const [renomeandoId, setRenomeandoId] = useState<string | null>(null);
  const [novoNome, setNovoNome] = useState('');
  const [renomeando, setRenomeando] = useState(false);

  // Modal de seleção de ícone
  const [iconeEditandoId, setIconeEditandoId] = useState<string | null>(null);
  const [iconeSelecionado, setIconeSelecionado] = useState<string>('');
  const [salvandoIcone, setSalvandoIcone] = useState(false);

  // Mensagem de feedback
  const [mensagem, setMensagem] = useState({ texto: '', tipo: '' });

  // ==========================================
  // CARREGAR ESPÉCIES
  // ==========================================
  const carregarEspecies = async () => {
    setCarregando(true);
    try {
      const res = await fetch('http://127.0.0.1:3333/api/especies', { cache: 'no-store' });
      if (res.ok) {
        const lista = await res.json();
        lista.sort(
          (a: any, b: any) => (a.ordem || 0) - (b.ordem || 0) || a.nome.localeCompare(b.nome)
        );
        setEspecies(lista);
      }
    } catch {
      setEspecies([]);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarEspecies();
  }, []);

  // ==========================================
  // DRAG & DROP
  // ==========================================
  const handleDragStart = (id: string) => {
    setArrastandoId(id);
  };

  const handleDragOver = (e: React.DragEvent, idAlvo: string) => {
    e.preventDefault();
    if (!arrastandoId || arrastandoId === idAlvo) return;

    setEspecies((prev) => {
      const lista = [...prev];
      const idxOrigem = lista.findIndex((e) => e.id === arrastandoId);
      const idxAlvo = lista.findIndex((e) => e.id === idAlvo);
      if (idxOrigem === -1 || idxAlvo === -1) return prev;

      const [movido] = lista.splice(idxOrigem, 1);
      lista.splice(idxAlvo, 0, movido);
      return lista;
    });
  };

  const handleDragEnd = async () => {
    if (!arrastandoId) return;
    setArrastandoId(null);

    setSalvandoOrdem(true);
    try {
      const payload = {
        ordem: especies.map((e, idx) => ({ id: e.id, ordem: idx + 1 })),
      };

      await fetch('http://127.0.0.1:3333/api/especies/ordem', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch {
      // silencioso
    } finally {
      setSalvandoOrdem(false);
      carregarEspecies();
    }
  };

  // ==========================================
  // CRIAR ESPÉCIE
  // ==========================================
  const handleCriarEspecie = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomeNovaEspecie.trim()) return;

    setCriandoEspecie(true);
    try {
      const res = await fetch('http://127.0.0.1:3333/api/especies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: nomeNovaEspecie.trim().toUpperCase() }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Erro ao criar espécie.');

      setNomeNovaEspecie('');
      setModalNovaAberta(false);
      setMensagem({ texto: `Espécie ${data.nome} criada com sucesso!`, tipo: 'sucesso' });
      carregarEspecies();
    } catch (error: any) {
      setMensagem({ texto: error.message || 'Erro ao criar espécie.', tipo: 'erro' });
    } finally {
      setCriandoEspecie(false);
    }
  };

  // ==========================================
  // RENOMEAR ESPÉCIE
  // ==========================================
  const abrirRenomear = (esp: any) => {
    setRenomeandoId(esp.id);
    setNovoNome(esp.nome);
    setMenuAbertoId(null);
  };

  const handleRenomear = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renomeandoId || !novoNome.trim()) return;

    setRenomeando(true);
    try {
      const res = await fetch(`http://127.0.0.1:3333/api/especies/${renomeandoId}/renomear`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ novoNome: novoNome.trim().toUpperCase() }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Erro ao renomear espécie.');

      setRenomeandoId(null);
      setNovoNome('');
      setMensagem({ texto: data.message || 'Espécie renomeada!', tipo: 'sucesso' });
      carregarEspecies();
    } catch (error: any) {
      setMensagem({ texto: error.message || 'Erro ao renomear espécie.', tipo: 'erro' });
    } finally {
      setRenomeando(false);
    }
  };

  // ==========================================
  // EXCLUIR ESPÉCIE
  // ==========================================
  const handleExcluir = async (esp: any) => {
    setMenuAbertoId(null);
    if (!confirm(`Deseja excluir a espécie ${esp.nome}? Esta ação envia a espécie para a lixeira.`)) {
      return;
    }

    try {
      const res = await fetch(`http://127.0.0.1:3333/api/especies/${esp.id}`, {
        method: 'DELETE',
      });

      if (res.status === 204) {
        setMensagem({ texto: `Espécie ${esp.nome} excluída.`, tipo: 'sucesso' });
        carregarEspecies();
        return;
      }

      const data = await res.json().catch(() => ({}));
      setMensagem({ texto: data.error || 'Erro ao excluir espécie.', tipo: 'erro' });
    } catch {
      setMensagem({ texto: 'Erro ao excluir espécie.', tipo: 'erro' });
    }
  };

  // ==========================================
  // TROCAR ÍCONE
  // ==========================================
  const abrirSelecaoIcone = (esp: any) => {
    setIconeEditandoId(esp.id);
    setIconeSelecionado(esp.icone || '');
    setMenuAbertoId(null);
  };

  const handleSalvarIcone = async () => {
    if (!iconeEditandoId) return;
    setSalvandoIcone(true);
    try {
      const res = await fetch(`http://127.0.0.1:3333/api/especies/${iconeEditandoId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ icone: iconeSelecionado }),
      });

      if (!res.ok) throw new Error('Erro ao salvar ícone.');

      setIconeEditandoId(null);
      setMensagem({ texto: 'Ícone atualizado!', tipo: 'sucesso' });
      carregarEspecies();
    } catch (error: any) {
      setMensagem({ texto: error.message || 'Erro ao salvar ícone.', tipo: 'erro' });
    } finally {
      setSalvandoIcone(false);
    }
  };

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================
  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">

      {/* CABEÇALHO */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/configuracoes" className="text-gray-300 hover:text-white transition-colors">
            <ArrowLeft size={28} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white">Configurações de Animais</h1>
            <p className="text-sm text-gray-300">
              Selecione uma espécie para gerenciar suas Raças e Categorias. Arraste os cards para reordenar.
            </p>
          </div>
        </div>

        <button
          onClick={() => setModalNovaAberta(true)}
          className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
        >
          <Plus size={16} /> Nova Espécie
        </button>
      </div>

      {/* MENSAGEM */}
      {mensagem.texto && (
        <div
          className={`p-4 rounded-lg text-sm font-medium flex items-center justify-between gap-2 border ${
            mensagem.tipo === 'sucesso'
              ? 'bg-green-50 text-green-800 border-green-200'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          <span>{mensagem.texto}</span>
          <button onClick={() => setMensagem({ texto: '', tipo: '' })}>
            <X size={16} />
          </button>
        </div>
      )}

      {salvandoOrdem && <div className="text-xs text-gray-300">Salvando nova ordem...</div>}

      {/* GRID DE CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {carregando ? (
          <p className="text-gray-300 italic col-span-3 text-center py-10">Carregando...</p>
        ) : especies.length === 0 ? (
          <p className="text-gray-300 italic col-span-3 text-center py-10">Nenhuma espécie cadastrada.</p>
        ) : (
          especies.map((esp) => (
            <div
              key={esp.id}
              draggable
              onDragStart={() => handleDragStart(esp.id)}
              onDragOver={(e) => handleDragOver(e, esp.id)}
              onDragEnd={handleDragEnd}
              className={`bg-white p-6 rounded-lg shadow-sm border border-gray-200 transition-all relative cursor-grab active:cursor-grabbing ${
                arrastandoId === esp.id ? 'opacity-50 ring-2 ring-[#2d6a4f]' : ''
              }`}
            >
              {/* Alça de arrastar */}
              <div className="absolute top-3 left-3 text-gray-300 hover:text-gray-500">
                <GripVertical size={16} />
              </div>

              {/* Menu de ações */}
              <div className="absolute top-3 right-3">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setMenuAbertoId(menuAbertoId === esp.id ? null : esp.id);
                  }}
                  className="text-gray-400 hover:text-gray-700 p-1 rounded"
                  title="Ações"
                >
                  <MoreVertical size={18} />
                </button>

                {menuAbertoId === esp.id && (
                  <div
                    className="absolute right-0 mt-1 w-44 bg-white border border-gray-200 rounded-lg shadow-lg z-20 overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => abrirSelecaoIcone(esp)}
                      className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                    >
                      <Smile size={14} /> Trocar ícone
                    </button>
                    <button
                      onClick={() => abrirRenomear(esp)}
                      className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                    >
                      <Pencil size={14} /> Renomear
                    </button>
                    <button
                      onClick={() => handleExcluir(esp)}
                      className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                    >
                      <Trash2 size={14} /> Excluir
                    </button>
                  </div>
                )}
              </div>

              {/* Conteúdo do card */}
              <Link href={`/configuracoes/animais/${esp.id.toLowerCase()}`} className="block">
                <div
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    abrirSelecaoIcone(esp);
                  }}
                  className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mb-4 mt-2 cursor-pointer hover:ring-2 hover:ring-[#2d6a4f] transition-all"
                  title="Trocar ícone"
                >
                  <IconeDaEspecie icone={esp.icone} nomeEspecie={esp.nome} tamanho={36} />
                </div>

                <h3 className="text-lg font-bold text-gray-800 uppercase">{esp.nome}</h3>
                <p className="text-xs text-gray-500">Gerenciar Raças e Categorias</p>
              </Link>
            </div>
          ))
        )}
      </div>

      {/* ==========================================
          MODAL: NOVA ESPÉCIE
          ========================================== */}
      {modalNovaAberta && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative">
            <button
              onClick={() => setModalNovaAberta(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-700"
            >
              <X size={20} />
            </button>

            <h2 className="text-xl font-bold text-[#1b4332] mb-1">Nova Espécie</h2>
            <p className="text-sm text-gray-500 mb-4">
              Informe o nome da nova espécie (ex.: OVINO, PEIXES, ABELHAS).
            </p>

            <form onSubmit={handleCriarEspecie} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                  Nome da Espécie
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 uppercase focus:ring-2 focus:ring-[#2d6a4f] focus:outline-none"
                  value={nomeNovaEspecie}
                  onChange={(e) => setNomeNovaEspecie(e.target.value)}
                  placeholder="EX: OVINO"
                  autoFocus
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalNovaAberta(false)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={criandoEspecie}
                  className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-5 py-2 rounded-lg text-sm font-medium flex items-center gap-2 disabled:opacity-50"
                >
                  <Check size={16} /> {criandoEspecie ? 'Criando...' : 'Criar Espécie'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          MODAL: RENOMEAR ESPÉCIE
          ========================================== */}
      {renomeandoId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative">
            <button
              onClick={() => setRenomeandoId(null)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-700"
            >
              <X size={20} />
            </button>

            <h2 className="text-xl font-bold text-[#1b4332] mb-1">Renomear Espécie</h2>
            <p className="text-sm text-gray-500 mb-4">
              O novo nome será aplicado a todos os animais, raças, categorias e pastos vinculados.
            </p>

            <form onSubmit={handleRenomear} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                  Novo Nome
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 uppercase focus:ring-2 focus:ring-[#2d6a4f] focus:outline-none"
                  value={novoNome}
                  onChange={(e) => setNovoNome(e.target.value)}
                  autoFocus
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRenomeandoId(null)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={renomeando}
                  className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-5 py-2 rounded-lg text-sm font-medium flex items-center gap-2 disabled:opacity-50"
                >
                  <Check size={16} /> {renomeando ? 'Renomeando...' : 'Renomear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          MODAL: SELECIONAR ÍCONE (maior)
          ========================================== */}
      {iconeEditandoId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-6 relative">
            <button
              onClick={() => setIconeEditandoId(null)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-700"
            >
              <X size={20} />
            </button>

            <h2 className="text-xl font-bold text-[#1b4332] mb-1">Escolher Ícone</h2>
            <p className="text-sm text-gray-500 mb-4">Selecione um ícone para a espécie.</p>

            <div className="grid grid-cols-8 md:grid-cols-12 gap-2 max-h-96 overflow-y-auto mb-4">
              {ICONES_DISPONIVEIS.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setIconeSelecionado(ic)}
                  className={`h-12 w-12 rounded-lg flex items-center justify-center text-2xl border transition-all ${
                    iconeSelecionado === ic
                      ? 'border-[#1b4332] bg-green-50 ring-2 ring-[#2d6a4f]'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {ic}
                </button>
              ))}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIconeEditandoId(null)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSalvarIcone}
                disabled={salvandoIcone}
                className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-5 py-2 rounded-lg text-sm font-medium flex items-center gap-2 disabled:opacity-50"
              >
                <Check size={16} /> {salvandoIcone ? 'Salvando...' : 'Salvar Ícone'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}