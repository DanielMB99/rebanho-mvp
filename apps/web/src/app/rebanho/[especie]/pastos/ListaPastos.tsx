'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState } from 'react';
import { X } from 'lucide-react';
import AlternarVisao, { Visao } from '../../../../components/AlternarVisao';
import FormularioCadastroPasto from './FormularioCadastroPasto';
import TabelaPastos from './TabelaPastos';
import CardPastos from './CardPastos';
import CardPastosAcoes from './CardPastosAcoes';
import { pedir } from '@/utils/api';

// ==========================================
// COMPONENTE PRINCIPAL (CONTAINER)
// ==========================================
export default function ListaPastos({ pastosIniciais, especies, especieAtual }: {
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

  const unidadeArea = especies.find((e) => e.id === especieAtual)?.unidadeArea ?? null;

  const recarregar = () => pedir(`pastos?especie=${especieAtual}`).then(setPastos);

  const toggleSelecao = (id: string) =>
    setSelecionados((atual) =>
      atual.includes(id) ? atual.filter((item) => item !== id) : [...atual, id]
    );
  const toggleTodos = () =>
    setSelecionados(selecionados.length === pastos.length ? [] : pastos.map((p) => p.id));

  // Executa, mostra o resultado e atualiza a lista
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

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <h2 className="text-lg font-bold text-gray-800">Gestão de Pastos</h2>
          <div className="flex flex-wrap items-center gap-3">
            <AlternarVisao visao={visao} onMudar={setVisao} />
            <button
              onClick={() => setFormulario({ pasto: null })}
              className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded text-sm transition-colors font-medium"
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
          <TabelaPastos
            pastos={pastos}
            selecionados={selecionados}
            onToggleSelecao={toggleSelecao}
            onToggleTodos={toggleTodos}
            onCliqueDuplo={setPastoSelecionado}
            unidadeAreaEspecie={unidadeArea}
          />
        ) : (
          <div className="p-4">
            <CardPastos pastos={pastos} onCliqueDuplo={setPastoSelecionado} unidadeAreaEspecie={unidadeArea} />
          </div>
        )}

        {selecionados.length > 0 && visao === 'tabela' && (
          <div className="p-4 bg-red-50 border-t border-red-200 flex justify-between items-center">
            <span className="text-sm font-medium text-red-800">
              {selecionados.length} pasto(s) na seleção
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
        />
      )}
    </div>
  );
}
