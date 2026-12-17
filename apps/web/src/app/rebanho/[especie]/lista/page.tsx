'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUnidades } from '../../../../contexts/UnidadesContext';
import TabelaAnimais from './TabelaAnimais';
import { ROTULOS_SEM_PASTO_PADRAO } from './helpers';
import { API_URL } from '@/utils/api';
import { nomeNoPlural } from '@/utils/especies';

// ==========================================
// COMPONENTE PRINCIPAL (CONTAINER)
// ==========================================
export default function ListaAnimais() {
  const params = useParams();
  const router = useRouter();
  const especie = (params.especie as string).toUpperCase();

  const { formatarPeso } = useUnidades();

  // ==========================================
  // ESTADOS
  // ==========================================
  const [animais, setAnimais] = useState<any[]>([]);
  const [filtroStatus, setFiltroStatus] = useState('');
  const [busca, setBusca] = useState('');
  const [selecionados, setSelecionados] = useState<string[]>([]);
  const [ehColmeia, setEhColmeia] = useState(false);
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
        setEhColmeia(esp?.registroPadrao === 'COLMEIA');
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
    if (!confirm(`Tem certeza que deseja excluir ${selecionados.length} ${ehColmeia ? 'colmeia(s)' : 'animal(is)'}?`)) return;
    for (const id of selecionados) {
      await fetch(`${API_URL}/api/animais/${id}`, { method: 'DELETE' });
    }
    setSelecionados([]);
    carregarAnimais();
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
        (ehColmeia && String(animal.raca?.nome || '').toLowerCase().includes(busca.toLowerCase()));
      return bateStatus && bateBusca;
    });
  }, [animais, filtroStatus, busca, ehColmeia]);

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================
  return (
    <div className="p-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">

        {/* CABEÇALHO E FILTROS */}
        <div className="p-4 border-b border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gray-50">
          <h2 className="text-lg font-bold text-gray-800">
            {ehColmeia ? 'Colmeias' : `Gestão e Listagem de ${nomeNoPlural(especie).toUpperCase()}`}
          </h2>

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
              placeholder={ehColmeia ? 'Buscar código/espécie...' : 'Buscar brinco/nome...'}
              className="border border-gray-300 rounded p-2 text-sm text-gray-700 bg-white"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />

            <a
              href={`/rebanho/${params.especie}/novo`}
              className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded text-sm font-medium"
            >
              {ehColmeia ? '+ Nova Colmeia' : '+ Novo Animal'}
            </a>
          </div>
        </div>

        {/* TABELA (componente separado) */}
        <TabelaAnimais
          animais={animaisFiltrados}
          selecionados={selecionados}
          onToggleSelecao={toggleSelecao}
          onToggleTodos={toggleTodos}
          onCliqueDuplo={(animal) =>
            router.push(`/rebanho/${params.especie}/${animal.id}`)
          }
          formatarPeso={formatarPeso}
          rotuloSemPasto={rotuloSemPasto}
          ehColmeia={ehColmeia}
        />

        {/* RODAPÉ DE EXCLUSÃO EM MASSA */}
        {selecionados.length > 0 && (
          <div className="p-4 bg-red-50 border-t border-red-200 flex justify-between items-center animate-fade-in">
            <span className="text-sm font-medium text-red-800">
              {selecionados.length} {ehColmeia ? 'colmeia(s) selecionada(s)' : 'animal(is) selecionado(s)'}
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
    </div>
  );
}