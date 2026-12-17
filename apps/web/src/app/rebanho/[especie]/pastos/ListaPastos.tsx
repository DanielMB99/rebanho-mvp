'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState } from 'react';
import { X } from 'lucide-react';
import TabelaPastos from './TabelaPastos';
import CardPastos from './CardPastos';
import CardPastosAcoes from './CardPastosAcoes';
import FormularioCadastroPasto from './FormularioCadastroPasto';
import { API_URL } from '@/utils/api';

// ==========================================
// TIPOS
// ==========================================
type ListaPastosProps = {
  pastosIniciais: any[];
  especies: any[];
  especieAtual: string;
};

// ==========================================
// COMPONENTE
// ==========================================
export default function ListaPastos({
  pastosIniciais,
  especies,
  especieAtual,
}: ListaPastosProps) {
  const [pastos, setPastos] = useState<any[]>(pastosIniciais || []);
  const [modo, setModo] = useState<'tabela' | 'cards'>('tabela');
  const [pastoSelecionado, setPastoSelecionado] = useState<any | null>(null);
  const [pastoEditando, setPastoEditando] = useState<any | null>(null);
  const [selecionados, setSelecionados] = useState<string[]>([]);
  const [mensagem, setMensagem] = useState({ texto: '', tipo: '' });

  // ==========================================
  // RECARREGAR PASTOS
  // ==========================================
  const recarregar = async () => {
    try {
      const res = await fetch(
        `${API_URL}/api/pastos?especie=${especieAtual}`,
        { cache: 'no-store' }
      );
      if (res.ok) setPastos(await res.json());
    } catch {
      // silencioso
    }
  };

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
    if (selecionados.length === pastos.length) {
      setSelecionados([]);
    } else {
      setSelecionados(pastos.map((p) => p.id));
    }
  };

  // ==========================================
  // EXCLUIR EM MASSA
  // ==========================================
  const excluirSelecionados = async () => {
    if (!confirm(`Enviar ${selecionados.length} pasto(s) para a lixeira? Pastos com animais não podem ser excluídos.`)) {
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/pastos/excluir-massa`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selecionados }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Erro ao excluir pastos.');
      }

      const data = await res.json().catch(() => ({}));
      setSelecionados([]);
      setMensagem({ texto: data.message || 'Pastos excluídos.', tipo: 'sucesso' });
      recarregar();
    } catch (error: any) {
      setMensagem({ texto: error.message || 'Erro ao excluir pastos.', tipo: 'erro' });
    }
  };

  // ==========================================
  // EXCLUIR INDIVIDUAL
  // ==========================================
  const handleExcluir = async (pasto: any) => {
    if (
      !confirm(
        `Deseja enviar o pasto ${pasto.nome} para a lixeira? Pastos com animais não podem ser excluídos.`
      )
    ) {
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/pastos/${pasto.id}`, {
        method: 'DELETE',
      });

      if (res.status === 204) {
        setPastoSelecionado(null);
        setMensagem({ texto: `Pasto ${pasto.nome} enviado para a lixeira.`, tipo: 'sucesso' });
        recarregar();
        return;
      }

      const data = await res.json().catch(() => ({}));
      setMensagem({ texto: data.error || 'Erro ao excluir pasto.', tipo: 'erro' });
    } catch {
      setMensagem({ texto: 'Erro ao excluir pasto.', tipo: 'erro' });
    }
  };

  // ==========================================
  // EDITAR (abre o formulário em modal)
  // ==========================================
  const handleEditar = (pasto: any) => {
    setPastoSelecionado(null);
    setPastoEditando(pasto);
  };

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================
  return (
    <div className="space-y-4">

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

      {/* ALTERNÂNCIA TABELA / CARDS */}
      <div className="flex justify-end gap-2">
        <button
          onClick={() => setModo('tabela')}
          className={`px-3 py-1.5 text-xs font-bold rounded ${
            modo === 'tabela' ? 'bg-[#1b4332] text-white' : 'bg-gray-100 text-gray-700'
          }`}
        >
          Tabela
        </button>
        <button
          onClick={() => setModo('cards')}
          className={`px-3 py-1.5 text-xs font-bold rounded ${
            modo === 'cards' ? 'bg-[#1b4332] text-white' : 'bg-gray-100 text-gray-700'
          }`}
        >
          Cards
        </button>
      </div>

      {/* LISTA */}
      {modo === 'tabela' ? (
        <TabelaPastos
          pastos={pastos}
          selecionados={selecionados}
          onToggleSelecao={toggleSelecao}
          onToggleTodos={toggleTodos}
          onCliqueDuplo={(p) => setPastoSelecionado(p)}
        />
      ) : (
        <CardPastos
          pastos={pastos}
          onCliqueDuplo={(p) => setPastoSelecionado(p)}
        />
      )}

      {/* RODAPÉ DE EXCLUSÃO EM MASSA */}
      {selecionados.length > 0 && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex justify-between items-center">
          <span className="text-sm font-medium text-red-800">
            {selecionados.length} pasto(s) selecionado(s)
          </span>
          <button
            onClick={excluirSelecionados}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm font-bold transition-colors"
          >
            Excluir Selecionados
          </button>
        </div>
      )}

      {/* CARD DE AÇÕES */}
      {pastoSelecionado && (
        <CardPastosAcoes
          pasto={pastoSelecionado}
          onFechar={() => setPastoSelecionado(null)}
          onEditar={handleEditar}
          onExcluir={handleExcluir}
        />
      )}

      {/* MODAL DE EDIÇÃO */}
      {pastoEditando && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="relative w-full max-w-3xl">
            <button
              onClick={() => setPastoEditando(null)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-700 z-10"
            >
              <X size={22} />
            </button>

            <FormularioCadastroPasto
              pasto={pastoEditando}
              especiesDisponiveis={especies}
              onSalvar={() => {
                setPastoEditando(null);
                setMensagem({ texto: 'Pasto atualizado com sucesso!', tipo: 'sucesso' });
                recarregar();
              }}
              onCancelar={() => setPastoEditando(null)}
            />
          </div>
        </div>
      )}

    </div>
  );
}