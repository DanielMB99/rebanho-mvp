'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState } from 'react';
import { LayoutGrid, List } from 'lucide-react';
import FormularioCadastroPasto from './FormularioCadastroPasto';
import TabelaPastos from './TabelaPastos';
import CardPastos from './CardPastos';
import CardPastosAcoes from './CardPastosAcoes';

// ==========================================
// COMPONENTE PRINCIPAL (CONTAINER)
// ==========================================
export default function ListaPastos({ 
  pastosIniciais, especies, especieAtual 
}: { 
  pastosIniciais: any[]; especies: any[]; especieAtual: string;
}) {
  const [pastos, setPastos] = useState(pastosIniciais);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [pastoEditando, setPastoEditando] = useState<any | null>(null);
  const [pastoSelecionado, setPastoSelecionado] = useState<any | null>(null);
  const [modoVisualizacao, setModoVisualizacao] = useState<'lista' | 'cards'>('lista');

  // ==========================================
  // UNIDADE DE ÁREA DA ESPÉCIE
  // ==========================================
  const especieObj = especies.find((e: any) => e.id === especieAtual);
  const unidadeAreaEspecie = especieObj?.unidadeArea || null;

  // ==========================================
  // FUNÇÕES DE APOIO
  // ==========================================
  const atualizarLista = async () => {
    const res = await fetch(`http://127.0.0.1:3333/api/pastos?especie=${especieAtual}`);
    if (res.ok) setPastos(await res.json());
  };

  const abrirNovoPasto = () => {
    setPastoEditando(null);
    setMostrarFormulario(true);
  };

  const handleSalvar = () => {
    setMostrarFormulario(false);
    setPastoEditando(null);
    atualizarLista();
  };

  const handleEditar = (pasto: any) => {
    setPastoSelecionado(null);
    setPastoEditando(pasto);
    setMostrarFormulario(true);
  };

  const handleExcluirPasto = async (pasto: any) => {
    if (!confirm(`Tem certeza que deseja excluir o pasto "${pasto.nome}"?`)) return;

    const res = await fetch(`http://127.0.0.1:3333/api/pastos/${pasto.id}`, { method: 'DELETE' });
    if (res.ok) {
      setPastoSelecionado(null);
      atualizarLista();
    } else {
      const data = await res.json();
      alert(data.error || 'Erro ao excluir pasto.');
    }
  };

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">

        {/* CABEÇALHO */}
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <h2 className="text-lg font-bold text-gray-800">Gestão de Pastos e Lotes</h2>

          <div className="flex flex-col items-end gap-2">
            {/* BOTÃO PÍLULA LISTA / CARDS (verde) */}
            <div className="flex bg-[#1b4332] rounded-lg p-1">
              <button
                onClick={() => setModoVisualizacao('lista')}
                className={`px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1 transition-all ${
                  modoVisualizacao === 'lista'
                    ? 'bg-white text-[#1b4332] shadow-sm'
                    : 'text-green-100 hover:text-white'
                }`}
              >
                <List size={14} /> Lista
              </button>
              <button
                onClick={() => setModoVisualizacao('cards')}
                className={`px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1 transition-all ${
                  modoVisualizacao === 'cards'
                    ? 'bg-white text-[#1b4332] shadow-sm'
                    : 'text-green-100 hover:text-white'
                }`}
              >
                <LayoutGrid size={14} /> Cards
              </button>
            </div>

            <button
              onClick={abrirNovoPasto}
              className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded text-sm transition-colors font-medium"
            >
              + Novo Pasto / Lote
            </button>
          </div>
        </div>

        {/* FORMULÁRIO DE CADASTRO/EDIÇÃO */}
        {mostrarFormulario && (
          <div className="p-4 bg-gray-100 border-b border-gray-200">
            <FormularioCadastroPasto
              pasto={pastoEditando}
              especiesDisponiveis={especies}
              unidadeAreaEspecie={unidadeAreaEspecie}
              onSalvar={handleSalvar}
              onCancelar={() => { setMostrarFormulario(false); setPastoEditando(null); }}
            />
          </div>
        )}

        {/* VISUALIZAÇÃO: LISTA OU CARDS */}
        {modoVisualizacao === 'lista' ? (
          <TabelaPastos
            pastos={pastos}
            selecionados={[]}
            onToggleSelecao={() => {}}
            onToggleTodos={() => {}}
            onCliqueDuplo={(pasto) => setPastoSelecionado(pasto)}
            unidadeAreaEspecie={unidadeAreaEspecie}
          />
        ) : (
          <div className="p-4">
            <CardPastos
              pastos={pastos}
              onCliqueDuplo={(pasto) => setPastoSelecionado(pasto)}
              unidadeAreaEspecie={unidadeAreaEspecie}
            />
          </div>
        )}

      </div>

      {/* CARD DE AÇÕES (Modal) */}
      {pastoSelecionado && (
        <CardPastosAcoes
          pasto={pastoSelecionado}
          unidadeAreaEspecie={unidadeAreaEspecie}
          onFechar={() => setPastoSelecionado(null)}
          onEditar={handleEditar}
          onExcluir={handleExcluirPasto}
        />
      )}
    </div>
  );
}