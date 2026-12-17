'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, X, Pencil, Trash2, MoreVertical } from 'lucide-react';
import TabelaUsuarios from './TabelaUsuarios';
import FormularioUsuario from './FormularioUsuario';
import { pedir } from '@/utils/api';

// ==========================================
// COMPONENTE
// ==========================================
export default function ConfiguracoesUsuarios() {
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('');
  const [selecionados, setSelecionados] = useState<string[]>([]);
  const [mensagem, setMensagem] = useState({ texto: '', tipo: '' });

  // Modal de cadastro/edição
  const [formAberto, setFormAberto] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState<any | null>(null);

  // Card de ações (duplo clique)
  const [usuarioSelecionado, setUsuarioSelecionado] = useState<any | null>(null);

  // ==========================================
  // CARREGAR USUÁRIOS
  // ==========================================
  const carregarUsuarios = async () => {
    try {
      setUsuarios(await pedir('usuarios'));
    } catch (error: any) {
      setUsuarios([]);
      setMensagem({ texto: error.message, tipo: 'erro' });
    }
  };

  useEffect(() => {
    carregarUsuarios();
  }, []);

  // ==========================================
  // SELEÇÃO EM MASSA
  // ==========================================
  const toggleSelecao = (id: string) => {
    if (selecionados.includes(id)) {
      setSelecionados(selecionados.filter((item) => item !== id));
    } else {
      setSelecionados([...selecionados, id]);
    }
  };

  const toggleTodos = () => {
    if (selecionados.length === usuariosFiltrados.length) {
      setSelecionados([]);
    } else {
      setSelecionados(usuariosFiltrados.map((u) => u.id));
    }
  };

  const excluirSelecionados = async () => {
    if (!confirm(`Excluir ${selecionados.length} usuário(s)?`)) return;

    const erros: string[] = [];
    for (const id of selecionados) {
      try {
        await pedir(`usuarios/${id}`, 'DELETE');
      } catch (error: any) {
        erros.push(`${usuarios.find((u) => u.id === id)?.nome}: ${error.message}`);
      }
    }
    if (erros.length > 0) setMensagem({ texto: erros.join(' '), tipo: 'erro' });

    setSelecionados([]);
    carregarUsuarios();
  };

  // ==========================================
  // FILTRO E BUSCA
  // ==========================================
  const usuariosFiltrados = useMemo(() => {
    return usuarios.filter((u) => {
      const bateStatus = filtroStatus ? u.status === filtroStatus : true;
      const texto = busca.trim().toLowerCase();
      const bateBusca =
        !texto ||
        String(u.nome || '').toLowerCase().includes(texto) ||
        String(u.email || '').toLowerCase().includes(texto) ||
        String(u.cargo || '').toLowerCase().includes(texto);
      return bateStatus && bateBusca;
    });
  }, [usuarios, filtroStatus, busca]);

  // ==========================================
  // AÇÕES
  // ==========================================
  const abrirNovo = () => {
    setUsuarioEditando(null);
    setFormAberto(true);
  };

  const abrirEditar = (u: any) => {
    setUsuarioEditando(u);
    setFormAberto(true);
    setUsuarioSelecionado(null);
  };

  const handleExcluir = async (u: any) => {
    setUsuarioSelecionado(null);
    if (!confirm(`Excluir o usuário ${u.nome}?`)) return;

    try {
      await pedir(`usuarios/${u.id}`, 'DELETE');
    } catch (error: any) {
      setMensagem({ texto: error.message, tipo: 'erro' });
    }
    carregarUsuarios();
  };

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================
  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">

      {/* CABEÇALHO */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/configuracoes" className="text-gray-400 hover:text-gray-800 transition-colors">
            <ArrowLeft size={28} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Usuários</h1>
            <p className="text-sm text-gray-500">
              Gerencie quem tem acesso ao sistema.
            </p>
          </div>
        </div>

        <button
          onClick={abrirNovo}
          className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
        >
          <Plus size={16} /> Novo Usuário
        </button>
      </div>

      {/* MENSAGEM */}
      {mensagem.texto && (
        <div
          className={`p-3 rounded-lg text-sm font-medium border flex items-center justify-between gap-2 ${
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

      {/* CARD BRANCO COM TABELA */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">

        {/* FILTROS */}
        <div className="p-4 border-b border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gray-50">
          <h2 className="text-lg font-bold text-gray-800">Lista de Usuários</h2>

          <div className="flex flex-wrap gap-3 w-full md:w-auto">
            <select
              className="border border-gray-300 rounded p-2 text-sm text-gray-700 bg-white"
              value={filtroStatus}
              onChange={(e) => setFiltroStatus(e.target.value)}
            >
              <option value="">Todos os Status</option>
              <option value="ATIVO">ATIVO</option>
              <option value="INATIVO">INATIVO</option>
            </select>

            <input
              type="text"
              placeholder="Buscar nome/e-mail/cargo..."
              className="border border-gray-300 rounded p-2 text-sm text-gray-700 bg-white"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
        </div>

        {/* TABELA */}
        <TabelaUsuarios
          usuarios={usuariosFiltrados}
          selecionados={selecionados}
          onToggleSelecao={toggleSelecao}
          onToggleTodos={toggleTodos}
          onCliqueDuplo={(u) => setUsuarioSelecionado(u)}
        />

        {/* RODAPÉ DE EXCLUSÃO EM MASSA */}
        {selecionados.length > 0 && (
          <div className="p-4 bg-red-50 border-t border-red-200 flex justify-between items-center">
            <span className="text-sm font-medium text-red-800">
              {selecionados.length} usuário(s) selecionado(s)
            </span>
            <button
              onClick={excluirSelecionados}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm font-bold transition-colors"
            >
              Excluir Selecionados
            </button>
          </div>
        )}
      </div>

      {/* CARD DE AÇÕES (duplo clique) */}
      {usuarioSelecionado && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative">
            <button
              onClick={() => setUsuarioSelecionado(null)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-700"
            >
              <X size={20} />
            </button>

            <h2 className="text-xl font-bold text-[#1b4332] mb-1">
              {usuarioSelecionado.nome}
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              {usuarioSelecionado.cargo || '-'} · {usuarioSelecionado.papel || 'OPERADOR'}
            </p>

            <div className="space-y-1 text-sm text-gray-700 mb-4">
              <p><strong>E-mail:</strong> {usuarioSelecionado.email || '-'}</p>
              <p><strong>Telefone:</strong> {usuarioSelecionado.telefone || '-'}</p>
              <p><strong>CPF:</strong> {usuarioSelecionado.cpf || '-'}</p>
              <p><strong>Status:</strong> {usuarioSelecionado.status || 'ATIVO'}</p>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => handleExcluir(usuarioSelecionado)}
                className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
              >
                <Trash2 size={16} /> Excluir
              </button>
              <button
                onClick={() => abrirEditar(usuarioSelecionado)}
                className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-6 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
              >
                <Pencil size={16} /> Editar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE CADASTRO/EDIÇÃO */}
      {formAberto && (
        <FormularioUsuario
          usuario={usuarioEditando}
          onSalvar={() => {
            setFormAberto(false);
            setUsuarioEditando(null);
            setMensagem({ texto: 'Usuário salvo com sucesso!', tipo: 'sucesso' });
            carregarUsuarios();
          }}
          onCancelar={() => {
            setFormAberto(false);
            setUsuarioEditando(null);
          }}
        />
      )}

    </div>
  );
}