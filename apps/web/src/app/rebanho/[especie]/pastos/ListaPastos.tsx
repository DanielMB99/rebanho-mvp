'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useMemo, useState } from 'react';
import { X, Fence } from 'lucide-react';
import AlternarVisao, { Visao } from '../../../../components/AlternarVisao';
import FormularioCadastroPasto from './FormularioCadastroPasto';
import TabelaPastos from './TabelaPastos';
import CardPastos from './CardPastos';
import CardPastosAcoes from './CardPastosAcoes';
import { pedir } from '@/utils/api';

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================
export default function ListaPastos({
  pastosIniciais,
  especies,
  especieAtual,
}: {
  pastosIniciais: any[];
  especies: any[];
  especieAtual: string;
}) {
  const [pastos, setPastos] = useState<any[]>(pastosIniciais || []);
  const [visao, setVisao] = useState<Visao>('tabela');
  const [formulario, setFormulario] = useState<{ pasto: any | null } | null>(null);
  const [pastoSelecionado, setPastoSelecionado] = useState<any | null>(null);
  const [selecionados, setSelecionados] = useState<string[]>([]);
  const [mensagem, setMensagem] = useState({ texto: '', tipo: '' });
  const [busca, setBusca] = useState('');

  const unidadeArea = especies.find((e) => e.id === especieAtual)?.unidadeArea ?? null;

  const recarregar = () => pedir(`pastos?especie=${especieAtual}`).then(setPastos);

  const toggleSelecao = (id: string) =>
    setSelecionados((atual) =>
      atual.includes(id) ? atual.filter((item) => item !== id) : [...atual, id]
    );
  const toggleTodos = () =>
    setSelecionados(selecionados.length === pastosFiltrados.length ? [] : pastosFiltrados.map((p) => p.id));

  const pastosFiltrados = useMemo(() => {
    const texto = busca.trim().toUpperCase();
    if (!texto) return pastos;
    return pastos.filter((p) =>
      [p.nome, p.finalidade, p.situacao, p.status, p.tipo]
        .some((v) => String(v || '').toUpperCase().includes(texto))
    );
  }, [pastos, busca]);

  const executar = async (acao: () => Promise<any>, sucesso: string) => {
    try {
      const resposta = await acao();
      setMensagem({ texto: resposta?.message || sucesso, tipo: 'sucesso' });
      setPastoSelecionado(null);
      setSelecionados([]);
      await recarregar();
    } catch (error: any) {
      setMensagem({ texto: error.message, tipo: 'erro' });
    }
  };

  const excluirSelecionados = () => {
    if (!confirm(`Enviar ${selecionados.length} pasto(s) para a lixeira? Pastos com animais não podem ser excluídos.`)) return;
    executar(() => pedir('pastos/excluir-massa', 'POST', { ids: selecionados }), 'Pastos excluídos.');
  };

  const excluir = (pasto: any) => {
    if (!confirm(`Deseja enviar o pasto ${pasto.nome} para a lixeira? Pastos com animais não podem ser excluídos.`)) return;
    executar(() => pedir(`pastos/${pasto.id}`, 'DELETE'), `Pasto ${pasto.nome} enviado para a lixeira.`);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-4">
      {mensagem.texto && (
        <div
          role="status"
          className={`p-3 rounded-lg text-sm font-medium border flex items-center justify-between gap-2 ${
            mensagem.tipo === 'sucesso'
              ? 'bg-green-50 text-green-800 border-green-200'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          <span>{mensagem.texto}</span>
          <button onClick={() => setMensagem({ texto: '', tipo: '' })} aria-label="Fechar aviso">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        {/* CABEÇALHO PADRÃO */}
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex flex-col md:flex-row justify-between items-start md:items-start gap-4">
          {/* Esquerda: título + busca */}
          <div className="flex flex-col gap-2 w-full md:w-auto">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Fence size={20} /> Gestão de Pastos
            </h2>
            <input
              type="text"
              placeholder="Buscar pasto..."
              className="border border-gray-300 rounded p-2 text-sm text-gray-700 bg-white w-full md:w-72"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>

          {/* Direita: pílula acima do botão novo */}
          <div className="flex flex-col items-end gap-2 w-full md:w-auto">
            <AlternarVisao visao={visao} onMudar={setVisao} />
            <button
              onClick={() => setFormulario({ pasto: null })}
              className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm transition-colors font-medium"
            >
              + Novo Pasto
            </button>
          </div>
        </div>

        {formulario && (
          <div className="p-4 bg-gray-100 border-b border-gray-200">
            <FormularioCadastroPasto
              key={formulario.pasto?.id ?? 'novo'}
              pasto={formulario.pasto}
              especiesDisponiveis={especies}
              unidadeAreaEspecie={unidadeArea}
              onSalvar={() => {
                setFormulario(null);
                executar(async () => null, 'Pasto salvo com sucesso!');
              }}
              onCancelar={() => setFormulario(null)}
            />
          </div>
        )}

        {visao === 'tabela' ? (
          <div className="p-4">
            <TabelaPastos
              pastos={pastosFiltrados}
              selecionados={selecionados}
              onToggleSelecao={toggleSelecao}
              onToggleTodos={toggleTodos}
              onCliqueDuplo={setPastoSelecionado}
              unidadeAreaEspecie={unidadeArea}
              rodape={
                selecionados.length > 0 ? (
                  <div className="p-3 bg-red-50 flex justify-between items-center">
                    <span className="text-sm font-medium text-red-800">
                      {selecionados.length} pasto(s) na seleção
                    </span>
                    <button
                      onClick={excluirSelecionados}
                      className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors"
                    >
                      Excluir Selecionados
                    </button>
                  </div>
                ) : null
              }
            />
          </div>
        ) : (
          <div className="p-4">
            <CardPastos pastos={pastosFiltrados} onCliqueDuplo={setPastoSelecionado} unidadeAreaEspecie={unidadeArea} />
          </div>
        )}
      </div>

      {pastoSelecionado && (
        <CardPastosAcoes
          pasto={pastoSelecionado}
          unidadeAreaEspecie={unidadeArea}
          onFechar={() => setPastoSelecionado(null)}
          onEditar={(pasto) => {
            setPastoSelecionado(null);
            setFormulario({ pasto });
          }}
          onExcluir={excluir}
          onAtualizar={recarregar}
        />
      )}
    </div>
  );
}