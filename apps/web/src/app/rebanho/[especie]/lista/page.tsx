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
import AcoesEmMassa from '@/components/rebanho/AcoesEmMassa';
import ModalSelecaoDestino, { OpcaoDestino } from '@/components/rebanho/ModalSelecaoDestino';
import ModalNovaAplicacao from '@/components/rebanho/sanidade/ModalNovaAplicacao';
import { rotuloSemLocal, rotuloLocalDaEspecie } from '@/utils/local';
import { API_URL } from '@/utils/api';
import { nomeNoPlural } from '@/utils/especies';

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================
export default function ListaAnimais() {
  const params = useParams();
  const especie = (params.especie as string).toUpperCase();
  const { formatarPesoEspecie } = useUnidades();

  const [animais, setAnimais] = useState<any[]>([]);
  const [filtroStatus, setFiltroStatus] = useState('');
  const [busca, setBusca] = useState('');
  const [selecionados, setSelecionados] = useState<string[]>([]);
  const [especieDados, setEspecieDados] = useState<any | null>(null);
  const [visao, setVisao] = useState<Visao>('tabela');
  const [abertoId, setAbertoId] = useState<string | null>(null);
  const formatarPeso = (kg: number | null | undefined) =>
    formatarPesoEspecie(kg, especieDados?.unidadePeso);
  const [rotuloLocal, setRotuloLocal] = useState<string>('Pasto');
  const [rotuloSemPasto, setRotuloSemPasto] = useState<string>('SEM PASTO');

  const [pastos, setPastos] = useState<any[]>([]);
  const [lotes, setLotes] = useState<any[]>([]);
  const [modalLoteDe, setModalLoteDe] = useState<any | null>(null);
  const [modalPastoDe, setModalPastoDe] = useState<any | null>(null);

  // Sanidade
  const [insumosSanidade, setInsumosSanidade] = useState<any[]>([]);
  const [modalSanidade, setModalSanidade] = useState<{ animalIds?: string[]; destinoTipo?: string; destinoId?: string } | null>(null);

  const carregarAnimais = async () => {
    const res = await fetch(`${API_URL}/api/animais?especie=${especie}`, { cache: 'no-store' });
    if (res.ok) setAnimais(await res.json());
  };

  useEffect(() => { carregarAnimais(); }, [especie]);

  const carregarEspecie = async () => {
    try {
      const res = await fetch(`${API_URL}/api/especies`, { cache: 'no-store' });
      if (res.ok) {
        const lista = await res.json();
        const esp = lista.find((e: any) => e.id === especie);
        setEspecieDados(esp ?? null);
        setRotuloLocal(rotuloLocalDaEspecie(esp?.formularioConfig));
        setRotuloSemPasto(rotuloSemLocal(esp?.formularioConfig));
      }
    } catch {}
  };

  useEffect(() => { carregarEspecie(); }, [especie]);

  useEffect(() => {
    fetch(`${API_URL}/api/pastos?especie=${especie}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : []))
      .then(setPastos)
      .catch(() => {});
    fetch(`${API_URL}/api/lotes?especie=${especie}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : []))
      .then((lista: any[]) => setLotes(lista.filter((l) => !l.fim)))
      .catch(() => {});
    fetch(`${API_URL}/api/insumos`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : []))
      .then((lista: any[]) =>
        setInsumosSanidade(
          lista.filter((i) => ['VACINA', 'MEDICAMENTO', 'VERMÍFUGO'].includes(i.categoria))
        )
      )
      .catch(() => {});
  }, [especie]);

  const toggleSelecao = (id: string) => {
    if (selecionados.includes(id)) setSelecionados(selecionados.filter((i) => i !== id));
    else setSelecionados([...selecionados, id]);
  };

  const toggleTodos = () => {
    if (selecionados.length === animaisFiltrados.length) setSelecionados([]);
    else setSelecionados(animaisFiltrados.map((a) => a.id));
  };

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

  // Ações
  const abrirModalLote = (animal: any) => setModalLoteDe(animal);
  const confirmarLote = async (loteId: string | null) => {
    if (!loteId || !modalLoteDe) return;
    const res = await fetch(`${API_URL}/api/lotes/${loteId}/animais`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ animaisIds: [modalLoteDe.id] }),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      throw new Error(d.error || 'Erro ao adicionar ao lote.');
    }
    setModalLoteDe(null);
    carregarAnimais();
  };

  const abrirModalPasto = (animal: any) => setModalPastoDe(animal);
  const confirmarPasto = async (pastoId: string | null) => {
    if (!modalPastoDe) return;
    const res = await fetch(`${API_URL}/api/animais/${modalPastoDe.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pastoId }),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      throw new Error(d.error || 'Erro ao mover para pasto.');
    }
    setModalPastoDe(null);
    carregarAnimais();
  };

  const removerDoLote = async (animal: any) => {
    if (!animal.loteId) return;
    if (!confirm(`Remover ${animal.identificacao} do lote ${animal.lote?.nome || ''}?`)) return;
    const res = await fetch(`${API_URL}/api/animais/${animal.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ loteId: null }),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      alert(d.error || 'Erro ao remover do lote.');
      return;
    }
    carregarAnimais();
  };

  const removerDoPasto = async (animal: any) => {
    if (!animal.pastoId) return;
    if (!confirm(`Retirar ${animal.identificacao} do ${rotuloLocal.toLowerCase()} ${animal.pasto?.nome || ''}?`)) return;
    const res = await fetch(`${API_URL}/api/animais/${animal.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pastoId: null }),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      alert(d.error || 'Erro ao retirar do pasto.');
      return;
    }
    carregarAnimais();
  };

  const abrirEdicao = (animal: any) => setAbertoId(animal.id);
  const abrirSanidadeIndividual = (animal: any) => setAbertoId(animal.id);
  const abrirSanidadeEmMassa = (animalIds: string[]) => {
    setModalSanidade({ animalIds, destinoTipo: 'ANIMAL' });
  };

  const salvarSanidade = async (dados: any) => {
    await fetch(`${API_URL}/api/sanidade`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    }).then(async (res) => {
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || 'Erro ao registrar sanidade.');
      }
    });
    setModalSanidade(null);
    carregarAnimais();
  };

  const opcoesLote: OpcaoDestino[] = useMemo(
    () => lotes.map((l) => ({ id: l.id, nome: l.nome, detalhe: l.cabecas != null ? `${l.cabecas} cabeça(s)` : undefined })),
    [lotes]
  );

  const opcoesPasto: OpcaoDestino[] = useMemo(
    () =>
      pastos.map((p) => ({
        id: p.id,
        nome: p.nome,
        detalhe: p._count?.animais != null ? `${p._count.animais} animal(is)` : undefined,
        desabilitado: String(p.status).toUpperCase() === 'BLOQUEADO',
        motivo: String(p.status).toUpperCase() === 'BLOQUEADO' ? 'Pasto BLOQUEADO não recebe animais.' : undefined,
      })),
    [pastos]
  );

  return (
    <div className="p-6">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">

        {/* CABEÇALHO PADRÃO */}
        <div className="p-4 border-b border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-start gap-4 bg-gray-50">
          <div className="flex flex-col gap-2 w-full md:w-auto">
            <h2 className="text-lg font-bold text-gray-800">{textos.titulo}</h2>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                placeholder={registro === 'COLMEIA' ? 'Buscar código/espécie...' : registro === 'GRUPO' ? 'Buscar código/linhagem...' : 'Buscar brinco/nome...'}
                className="border border-gray-300 rounded p-2 text-sm text-gray-700 bg-white w-full md:w-64"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
              <select
                className="border border-gray-300 rounded p-2 text-sm text-gray-700 bg-white"
                value={filtroStatus}
                onChange={(e) => setFiltroStatus(e.target.value)}
                aria-label="Filtrar por status"
              >
                <option value="">Todos os Status</option>
                <option value="ATIVO">ATIVO</option>
                <option value="BLOQUEADO">BLOQUEADO</option>
                <option value="INATIVO">INATIVO</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2 w-full md:w-auto">
            <AlternarVisao visao={visao} onMudar={setVisao} />

            <a
              href={`/rebanho/${params.especie}/novo`}
              className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium"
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
            valorPorKg={especieDados?.valorPorKg}
            onEditar={abrirEdicao}
            onAdicionarALote={abrirModalLote}
            onMoverPasto={abrirModalPasto}
            onRemoverDoLote={removerDoLote}
            onRemoverDoPasto={removerDoPasto}
            onAbrirSanidade={abrirSanidadeIndividual}
          />
        ) : (
          <div className="p-4">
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
              valorPorKg={especieDados?.valorPorKg}
              rodape={
                selecionados.length > 0 ? (
                  <AcoesEmMassa
                    especie={especie}
                    selecionados={selecionados}
                    itensLabel={textos.itens}
                    onConcluir={carregarAnimais}
                    onLimparSelecao={() => setSelecionados([])}
                    onAplicarSanidade={abrirSanidadeEmMassa}
                  />
                ) : null
              }
            />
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

      {modalLoteDe && (
        <ModalSelecaoDestino
          titulo={`Adicionar ${modalLoteDe.identificacao} a lote`}
          placeholderBusca="Buscar lote..."
          opcoes={opcoesLote}
          onConfirmar={confirmarLote}
          onFechar={() => setModalLoteDe(null)}
        />
      )}

      {modalPastoDe && (
        <ModalSelecaoDestino
          titulo={`Mover ${modalPastoDe.identificacao} para ${rotuloLocal.toLowerCase()}`}
          placeholderBusca={`Buscar ${rotuloLocal.toLowerCase()}...`}
          opcoes={opcoesPasto}
          permitirSemDestino
          rotuloSemDestino={rotuloSemPasto}
          onConfirmar={confirmarPasto}
          onFechar={() => setModalPastoDe(null)}
        />
      )}

      {modalSanidade && (
        <ModalNovaAplicacao
          especie={especie}
          insumos={insumosSanidade}
          animalIdsIniciais={modalSanidade.animalIds}
          onFechar={() => setModalSanidade(null)}
          onSalvar={salvarSanidade}
        />
      )}
    </div>
  );
}