'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState, useEffect, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { LayoutGrid, List } from 'lucide-react';
import { useUnidades } from '../../../../contexts/UnidadesContext';
import TabelaAnimais from './TabelaAnimais';
import CardAnimais from './CardAnimais';
import ModalDetalhesAnimal from './ModalDetalhesAnimal';
import { ROTULOS_SEM_PASTO_PADRAO } from './helpers';

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================
export default function ListaAnimais() {
  const params = useParams();
  const especie = (params.especie as string).toUpperCase();

  const { formatarPeso, formatarArea, formatarPesoEspecie, formatarAreaEspecie } = useUnidades();

  // Estados
  const [animais, setAnimais] = useState<any[]>([]);
  const [filtroStatus, setFiltroStatus] = useState('');
  const [busca, setBusca] = useState('');
  const [selecionados, setSelecionados] = useState<string[]>([]);
  const [rotuloSemPasto, setRotuloSemPasto] = useState<string>(
    ROTULOS_SEM_PASTO_PADRAO[especie] || 'SEM PASTO'
  );

  // Modo de visualização: tabela (lista) ou cards
  const [modoVisualizacao, setModoVisualizacao] = useState<'lista' | 'cards'>('lista');

  // Dados auxiliares para o modal de detalhes
  const [racas, setRacas] = useState<any[]>([]);
  const [categorias, setCategorias] = useState<any[]>([]);
  const [pastos, setPastos] = useState<any[]>([]);
  const [formularioConfig, setFormularioConfig] = useState<any | null>(null);
  const [unidadePeso, setUnidadePeso] = useState<string | null>(null);
  const [unidadeArea, setUnidadeArea] = useState<string | null>(null);
  const [iconeEspecie, setIconeEspecie] = useState<string | null>(null);

  const [animalSelecionado, setAnimalSelecionado] = useState<any | null>(null);

  const carregarAnimais = async () => {
    const res = await fetch(`http://127.0.0.1:3333/api/animais?especie=${especie}`, {
      cache: 'no-store',
    });
    if (res.ok) setAnimais(await res.json());
  };

  const carregarAuxiliares = async () => {
    try {
      const resEspecies = await fetch('http://127.0.0.1:3333/api/especies', { cache: 'no-store' });
      const especies = resEspecies.ok ? await resEspecies.json() : [];
      const esp = especies.find((e: any) => e.id === especie);

      setFormularioConfig(esp?.formularioConfig || null);
      setUnidadePeso(esp?.unidadePeso || null);
      setUnidadeArea(esp?.unidadeArea || null);
      setIconeEspecie(esp?.icone || null);

      const resRacas = await fetch(`http://127.0.0.1:3333/api/racas?especie=${especie}`, {
        cache: 'no-store',
      });
      if (resRacas.ok) setRacas(await resRacas.json());

      const resCategorias = await fetch(`http://127.0.0.1:3333/api/categorias?especie=${especie}`, {
        cache: 'no-store',
      });
      if (resCategorias.ok) setCategorias(await resCategorias.json());

      const resPastos = await fetch(
        `http://127.0.0.1:3333/api/pastos?status=ATIVO&especie=${especie}`,
        { cache: 'no-store' }
      );
      if (resPastos.ok) setPastos(await resPastos.json());
    } catch {}
  };

  const carregarRotuloSemPasto = async () => {
    try {
      const res = await fetch('http://127.0.0.1:3333/api/especies', { cache: 'no-store' });
      if (res.ok) {
        const lista = await res.json();
        const esp = lista.find((e: any) => e.id === especie);
        const rotulo = esp?.formularioConfig?.rotuloSemPasto;
        if (rotulo && String(rotulo).trim().length > 0) {
          setRotuloSemPasto(String(rotulo));
        } else {
          setRotuloSemPasto(ROTULOS_SEM_PASTO_PADRAO[especie] || 'SEM PASTO');
        }
      }
    } catch {}
  };

  useEffect(() => {
    carregarAnimais();
    carregarAuxiliares();
    carregarRotuloSemPasto();
  }, [especie]);

  const toggleSelecao = (id: string) => {
    if (selecionados.includes(id)) {
      setSelecionados(selecionados.filter((item) => item !== id));
    } else {
      setSelecionados([...selecionados, id]);
    }
  };

  const toggleTodos = () => {
    if (selecionados.length === animaisFiltrados.length) {
      setSelecionados([]);
    } else {
      setSelecionados(animaisFiltrados.map((a) => a.id));
    }
  };

  const excluirSelecionados = async () => {
    if (!confirm(`Tem certeza que deseja excluir ${selecionados.length} animal(is)?`)) return;
    for (const id of selecionados) {
      await fetch(`http://127.0.0.1:3333/api/animais/${id}`, { method: 'DELETE' });
    }
    setSelecionados([]);
    carregarAnimais();
  };

  const animaisFiltrados = useMemo(() => {
    return animais.filter((animal) => {
      const bateStatus = filtroStatus ? animal.status === filtroStatus : true;
      const bateBusca =
        animal.identificacao.includes(busca) ||
        (animal.nome && animal.nome.toLowerCase().includes(busca.toLowerCase()));
      return bateStatus && bateBusca;
    });
  }, [animais, filtroStatus, busca]);

  return (
    // VISUAL: espaçamento interno da página (p-6)
    <div className="p-6">
      {/* VISUAL: card branco com sombra suave e borda cinza */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">

        {/* CABEÇALHO E FILTROS */}
        {/* VISUAL: faixa superior com espaçamento, borda inferior, layout responsivo, fundo cinza claro */}
        <div className="p-4 border-b border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gray-50">
          {/* VISUAL: título (texto grande, negrito, cinza escuro) */}
          <h2 className="text-lg font-bold text-gray-800">
            Gestão e Listagem de {especie}S
          </h2>

          <div className="flex flex-col items-end gap-2">
            {/* BOTÃO PÍLULA TABELA / CARDS (mesmo padrão dos pastos) */}
            <div className="flex bg-[#1b4332] rounded-lg p-1">
              <button
                onClick={() => setModoVisualizacao('lista')}
                className={`px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1 transition-all ${
                  modoVisualizacao === 'lista'
                    ? 'bg-white text-[#1b4332] shadow-sm'
                    : 'text-green-100 hover:text-white'
                }`}
              >
                <List size={14} /> Tabela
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

            {/* FILTROS E NOVO ANIMAL */}
            <div className="flex flex-wrap gap-3 w-full md:w-auto">
              <select
                className="border border-gray-300 rounded p-2 text-sm text-gray-700 bg-white"
                value={filtroStatus}
                onChange={(e) => setFiltroStatus(e.target.value)}
              >
                <option value="">Todos os Status</option>
                <option value="ATIVO">ATIVO</option>
                <option value="BLOQUEADO">BLOQUEADO</option>
                <option value="INATIVO">INATIVO</option>
              </select>

              <input
                type="text"
                placeholder="Buscar brinco/nome..."
                className="border border-gray-300 rounded p-2 text-sm text-gray-700 bg-white"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />

              <a
                href={`/rebanho/${params.especie}/novo`}
                className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded text-sm font-medium"
              >
                + Novo Animal
              </a>
            </div>
          </div>
        </div>

        {/* VISUALIZAÇÃO: TABELA OU CARDS */}
        {modoVisualizacao === 'lista' ? (
          <TabelaAnimais
            animais={animaisFiltrados}
            selecionados={selecionados}
            onToggleSelecao={toggleSelecao}
            onToggleTodos={toggleTodos}
            onCliqueDuplo={(animal) => setAnimalSelecionado(animal)}
            formatarPeso={formatarPeso}
            formatarArea={formatarArea}
            formatarPesoEspecie={formatarPesoEspecie}
            formatarAreaEspecie={formatarAreaEspecie}
            rotuloSemPasto={rotuloSemPasto}
            unidadePeso={unidadePeso}
            unidadeArea={unidadeArea}
          />
        ) : (
          <div className="p-4">
            <CardAnimais
              animais={animaisFiltrados}
              onCliqueDuplo={(animal) => setAnimalSelecionado(animal)}
              unidadePeso={unidadePeso}
              unidadeArea={unidadeArea}
              rotuloSemPasto={rotuloSemPasto}
            />
          </div>
        )}

        {/* RODAPÉ DE EXCLUSÃO EM MASSA (aparece só quando há selecionados, no modo tabela) */}
        {selecionados.length > 0 && modoVisualizacao === 'lista' && (
          <div className="p-4 bg-red-50 border-t border-red-200 flex justify-between items-center animate-fade-in">
            <span className="text-sm font-medium text-red-800">
              {selecionados.length} animal(is) selecionado(s)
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

      {/* MODAL DE DETALHES */}
      {animalSelecionado && (
        <ModalDetalhesAnimal
          animal={animalSelecionado}
          especieNome={especie}
          racas={racas}
          categorias={categorias}
          pastos={pastos}
          formularioConfig={formularioConfig}
          unidadePeso={unidadePeso}
          unidadeArea={unidadeArea}
          iconeEspecie={iconeEspecie}
          onFechar={() => setAnimalSelecionado(null)}
          onAtualizado={() => {
            setAnimalSelecionado(null);
            carregarAnimais();
          }}
        />
      )}
    </div>
  );
}