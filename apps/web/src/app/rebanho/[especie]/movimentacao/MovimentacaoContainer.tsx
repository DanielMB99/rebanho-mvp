'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import CabecalhoMovimentacao from './CabecalhoMovimentacao';
import TabelaMovimentacao from './TabelaMovimentacao';
import CardMovimentacao from './CardMovimentacao';
import CardMovimentacaoLote from './CardMovimentacaoLote';
import CardMovimentacaoPasto from './CardMovimentacaoPasto';

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================
export default function MovimentacaoContainer({
  animaisIniciais,
  pastosIniciais,
}: {
  animaisIniciais: any[];
  pastosIniciais: any[];
}) {
  const params = useParams();
  const especie = (params.especie as string).toUpperCase();

  const [animais, setAnimais] = useState(animaisIniciais);
  const [pastos, setPastos] = useState(pastosIniciais);
  const [animalSelecionado, setAnimalSelecionado] = useState<any | null>(null);
  const [selecionados, setSelecionados] = useState<string[]>([]);
  const [mostrarCardLote, setMostrarCardLote] = useState(false);
  const [mostrarCardPasto, setMostrarCardPasto] = useState(false);

  // Unidades da espécie (peso e área)
  const [unidadePeso, setUnidadePeso] = useState<string | null>(null);
  const [unidadeArea, setUnidadeArea] = useState<string | null>(null);

  // ==========================================
  // CARREGAMENTO DE DADOS
  // ==========================================
  const carregarDados = async () => {
    const resAnimais = await fetch(
      `http://127.0.0.1:3333/api/animais?especie=${especie}`,
      { cache: 'no-store' }
    );
    if (resAnimais.ok) setAnimais(await resAnimais.json());

    const resPastos = await fetch(
      `http://127.0.0.1:3333/api/pastos?status=ATIVO&especie=${especie}`,
      { cache: 'no-store' }
    );
    if (resPastos.ok) setPastos(await resPastos.json());
  };

  const carregarUnidadesEspecie = async () => {
    try {
      const res = await fetch('http://127.0.0.1:3333/api/especies', { cache: 'no-store' });
      if (res.ok) {
        const lista = await res.json();
        const esp = lista.find((e: any) => e.id === especie);
        setUnidadePeso(esp?.unidadePeso || null);
        setUnidadeArea(esp?.unidadeArea || null);
      }
    } catch {
      // silencioso
    }
  };

  useEffect(() => {
    carregarDados();
    carregarUnidadesEspecie();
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
    if (selecionados.length === animais.length) {
      setSelecionados([]);
    } else {
      setSelecionados(animais.map((a) => a.id));
    }
  };

  // ==========================================
  // FUNÇÕES DE MOVIMENTAÇÃO
  // ==========================================
  const handleMoverIndividual = async (animalId: string, pastoDestinoId: string) => {
    const res = await fetch('http://127.0.0.1:3333/api/animais/mover', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ animaisIds: [animalId], pastoDestinoId }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Erro ao mover animal.');
    }
    carregarDados();
  };

  const handleMoverLote = async (animaisIds: string[], pastoDestinoId: string) => {
    const res = await fetch('http://127.0.0.1:3333/api/animais/mover', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ animaisIds, pastoDestinoId }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Erro ao mover animais.');
    }
    setSelecionados([]);
    carregarDados();
  };

  const handleMoverPastoInteiro = async (pastoOrigemId: string, pastoDestinoId: string) => {
    const animaisNoPasto = animais.filter((a) => a.pastoId === pastoOrigemId);
    if (animaisNoPasto.length === 0) return;

    const animaisIds = animaisNoPasto.map((a) => a.id);

    const res = await fetch('http://127.0.0.1:3333/api/animais/mover', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ animaisIds, pastoDestinoId }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Erro ao mover animais.');
    }
    carregarDados();
  };

  const animaisSelecionados = animais.filter((a) => selecionados.includes(a.id));

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================
  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">

        {/* CABEÇALHO */}
        <CabecalhoMovimentacao
          especie={especie}
          selecionadosCount={selecionados.length}
          onAbrirCardLote={() => setMostrarCardLote(true)}
          onAbrirCardPasto={() => setMostrarCardPasto(true)}
        />

        {/* TABELA */}
        <TabelaMovimentacao
          animais={animais}
          selecionados={selecionados}
          onToggleSelecao={toggleSelecao}
          onToggleTodos={toggleTodos}
          onCliqueDuplo={(animal) => setAnimalSelecionado(animal)}
        />
      </div>

      {/* CARDS */}
      {animalSelecionado && (
        <CardMovimentacao
          animal={animalSelecionado}
          pastos={pastos}
          animais={animais}
          unidadePeso={unidadePeso}
          unidadeArea={unidadeArea}
          onFechar={() => setAnimalSelecionado(null)}
          onMover={handleMoverIndividual}
        />
      )}

      {mostrarCardLote && animaisSelecionados.length > 0 && (
        <CardMovimentacaoLote
          animaisSelecionados={animaisSelecionados}
          pastos={pastos}
          animais={animais}
          unidadeArea={unidadeArea}
          onFechar={() => setMostrarCardLote(false)}
          onMoverLote={handleMoverLote}
        />
      )}

      {mostrarCardPasto && (
        <CardMovimentacaoPasto
          pastos={pastos}
          animais={animais}
          unidadeArea={unidadeArea}
          onFechar={() => setMostrarCardPasto(false)}
          onMoverPasto={handleMoverPastoInteiro}
        />
      )}
    </div>
  );
}