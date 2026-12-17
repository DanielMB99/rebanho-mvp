'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState, useEffect, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useUnidades } from '../../../../contexts/UnidadesContext';
import AlternarVisao, { Visao } from '../../../../components/AlternarVisao';
import TabelaAnimais from './TabelaAnimais';
import CardAnimais from './CardAnimais';
import ModalDetalhesAnimal from './ModalDetalhesAnimal';
import { ROTULOS_SEM_PASTO_PADRAO } from './helpers';
import { API_URL } from '@/utils/api';
import { nomeNoPlural } from '@/utils/especies';

// ==========================================
// COMPONENTE PRINCIPAL (CONTAINER)
// ==========================================
export default function ListaAnimais() {
  const params = useParams();
  const especie = (params.especie as string).toUpperCase();

  const { formatarPesoEspecie } = useUnidades();

  // ==========================================
  // ESTADOS
  // ==========================================
  const [animais, setAnimais] = useState<any[]>([]);
  const [filtroStatus, setFiltroStatus] = useState('');
  const [busca, setBusca] = useState('');
  const [selecionados, setSelecionados] = useState<string[]>([]);
  const [especieDados, setEspecieDados] = useState<any | null>(null);
  const [visao, setVisao] = useState<Visao>('tabela');
  const [abertoId, setAbertoId] = useState<string | null>(null);
  const formatarPeso = (kg: number | null | undefined) =>
    formatarPesoEspecie(kg, especieDados?.unidadePeso);
  const [rotuloSemPasto, setRotuloSemPasto] = useState<string>(
    ROTULOS_SEM_PASTO_PADRAO[especie] || 'SEM PASTO'
  );

  // ==========================================
  // BUSCA DE DADOS (animais)
  // ==========================================
  const carregarAnimais = async () => {
    const res = await fetch(`${API_URL}/api/animais?especie=${especie}`, {
      cache: 'no-store',
    });
    if (res.ok) setAnimais(await res.json());
  };

  useEffect(() => {
    carregarAnimais();
  }, [especie]);

  // ==========================================
  // BUSCA DO RÓTULO "SEM PASTO" (formularioConfig)
  // ==========================================
  const carregarRotuloSemPasto = async () => {
    try {
      const res = await fetch(`${API_URL}/api/especies`, { cache: 'no-store' });
      if (res.ok) {
        const lista = await res.json();
        const esp = lista.find((e: any) => e.id === especie);
        setEspecieDados(esp ?? null);
        const rotulo = esp?.formularioConfig?.rotuloSemPasto;
        if (rotulo && String(rotulo).trim().length > 0) {
          setRotuloSemPasto(String(rotulo));
        } else {
          setRotuloSemPasto(ROTULOS_SEM_PASTO_PADRAO[especie] || 'SEM PASTO');
        }
      }
    } catch {
      // mantém o fallback
    }
  };

  useEffect(() => {
    carregarRotuloSemPasto();
  }, [especie]);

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
    if (selecionados.length === animaisFiltrados.length) {
      setSelecionados([]);
    } else {
      setSelecionados(animaisFiltrados.map((a) => a.id));
    }
  };

  const excluirSelecionados = async () => {
    if (!confirm(`Tem certeza que deseja excluir ${selecionados.length} ${textos.itens}?`)) return;
    for (const id of selecionados) {
      await fetch(`${API_URL}/api/animais/${id}`, { method: 'DELETE' });
    }
    setSelecionados([]);
    carregarAnimais();
  };

  // Espécie criada em grupo pode ter animais identificados: aí valem as colunas de animal
  const padrao = especieDados?.registroPadrao || 'INDIVIDUAL';
  const registro =
    padrao === 'GRUPO' && animais.some((a) => a.registro === 'INDIVIDUAL') ? 'INDIVIDUAL' : padrao;
  const textos =
    registro === 'COLMEIA'
      ? { titulo: 'Colmeias', novo: '+ Nova Colmeia', itens: 'colmeia(s)' }
      : registro === 'GRUPO'
        ? { titulo: `Grupos de ${nomeNoPlural(especie).toLowerCase()}`, novo: '+ Novo Grupo', itens: 'grupo(s)' }
        : {
            titulo: `Gestão e Listagem de ${nomeNoPlural(especie).toUpperCase()}`,
            novo: '+ Novo Animal',
            itens: 'animal(is)',
          };

  // ==========================================
  // FILTRO E BUSCA
  // ==========================================
  const animaisFiltrados = useMemo(() => {
    return animais.filter((animal) => {
      const bateStatus = filtroStatus ? animal.status === filtroStatus : true;
      const bateBusca =
        animal.identificacao.includes(busca) ||
        (animal.nome && animal.nome.toLowerCase().includes(busca.toLowerCase())) ||
        (registro !== 'INDIVIDUAL' && String(animal.raca?.nome || '').toLowerCase().includes(busca.toLowerCase()));
      return bateStatus && bateBusca;
    });
  }, [animais, filtroStatus, busca, registro]);

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================
  return (
    <div className="p-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">

        {/* CABEÇALHO E FILTROS */}
        <div className="p-4 border-b border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gray-50">
          <h2 className="text-lg font-bold text-gray-800">
            {textos.titulo}
          </h2>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <AlternarVisao visao={visao} onMudar={setVisao} />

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
              placeholder={registro === 'COLMEIA' ? 'Buscar código/espécie...' : registro === 'GRUPO' ? 'Buscar código/linhagem...' : 'Buscar brinco/nome...'}
              className="border border-gray-300 rounded p-2 text-sm text-gray-700 bg-white"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />

            <a
              href={`/rebanho/${params.especie}/novo`}
              className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded text-sm font-medium"
            >
              {textos.novo}
            </a>
          </div>
        </div>

        {visao === 'cards' ? (
          <CardAnimais
            animais={animaisFiltrados}
            onAbrir={setAbertoId}
            formatarPeso={formatarPeso}
            rotuloSemPasto={rotuloSemPasto}
            formularioConfig={especieDados?.formularioConfig}
          />
        ) : (
        <TabelaAnimais
          animais={animaisFiltrados}
          selecionados={selecionados}
          onToggleSelecao={toggleSelecao}
          onToggleTodos={toggleTodos}
          onCliqueDuplo={(animal) => setAbertoId(animal.id)}
          formatarPeso={formatarPeso}
          rotuloSemPasto={rotuloSemPasto}
          registro={registro}
          formularioConfig={especieDados?.formularioConfig}
        />
        )}

        {/* RODAPÉ DE EXCLUSÃO EM MASSA */}
        {selecionados.length > 0 && visao === 'tabela' && (
          <div className="p-4 bg-red-50 border-t border-red-200 flex justify-between items-center animate-fade-in">
            <span className="text-sm font-medium text-red-800">
              {selecionados.length} {textos.itens} na seleção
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

      {abertoId && especieDados && (
        <ModalDetalhesAnimal
          animalId={abertoId}
          especie={especieDados}
          onFechar={() => setAbertoId(null)}
          onAtualizado={carregarAnimais}
        />
      )}
    </div>
  );
}