'use client';

// ==========================================
// CONTROLE SANITÁRIO (orquestrador)
// Cabeçalho padrão: título + busca abaixo à esquerda; ações à direita.
// Junta cards de resumo, filtro, botão de registrar, tabela e modal.
//
// IMPORTANTE: todos os hooks ficam no topo, ANTES dos returns condicionais,
// para não violar a regra de hooks do React (erro #310).
// ==========================================
import { useEffect, useMemo, useState } from 'react';
import { pedir } from '@/utils/api';
import CardsResumoSanidade from './CardsResumoSanidade';
import TabelaSanidade from './TabelaSanidade';
import ModalNovaAplicacao from './ModalNovaAplicacao';
import { emCarencia, hojeISO, precisaDeAtencao, proximaAtrasada } from './helpers';
import type { Aplicacao, Insumo } from './tipos';

export default function ControleSanitario({ especie }: { especie: string }) {
  // ---- TODOS OS HOOKS NO TOPO ----
  const [aplicacoes, setAplicacoes] = useState<Aplicacao[] | null>(null);
  const [insumos, setInsumos] = useState<Insumo[]>([]);
  const [soAtencao, setSoAtencao] = useState(false);
  const [busca, setBusca] = useState('');
  const [erro, setErro] = useState('');
  const [modalAberto, setModalAberto] = useState(false);

  const hoje = hojeISO();

  useEffect(() => {
    pedir(`sanidade?especie=${encodeURIComponent(especie)}`)
      .then(setAplicacoes)
      .catch((e) => setErro(e.message));

    pedir('insumos')
      .then((lista: Insumo[]) =>
        setInsumos(
          lista.filter((i) => ['VACINA', 'MEDICAMENTO', 'VERMÍFUGO'].includes(i.categoria))
        )
      )
      .catch(() => {});
  }, [especie]);

  // Lista filtrada (useMemo no topo; usa aplicacoes ?? [] para não quebrar)
  const filtradas = useMemo(() => {
    const base = aplicacoes ?? [];
    const t = busca.trim().toLowerCase();
    return base.filter((a) => {
      if (soAtencao && !precisaDeAtencao(a, hoje)) return false;
      if (!t) return true;
      return (
        (a.insumo?.nome || '').toLowerCase().includes(t) ||
        (a.destinoLabel || '').toLowerCase().includes(t) ||
        (a.observacao || '').toLowerCase().includes(t) ||
        (a.loteProduto || '').toLowerCase().includes(t)
      );
    });
  }, [aplicacoes, busca, soAtencao, hoje]);

  // ---- RETURNS CONDICIONAIS DEPOIS DOS HOOKS ----
  if (erro) return <p role="alert" className="p-6 text-sm text-red-700">{erro}</p>;
  if (!aplicacoes) return <p className="p-6 text-sm text-gray-500">Carregando...</p>;

  // Cálculos dos cards (não são hooks, podem ficar aqui)
  const total = aplicacoes.length;
  const atrasadas = aplicacoes.filter((a) => proximaAtrasada(a, hoje)).length;
  const carenciaAtiva = aplicacoes.filter((a) => emCarencia(a, hoje)).length;
  const alerta = aplicacoes.filter((a) => precisaDeAtencao(a, hoje)).length;

  const salvar = async (dados: any) => {
    await pedir('sanidade', 'POST', dados);
    setModalAberto(false);
    // recarrega
    pedir(`sanidade?especie=${encodeURIComponent(especie)}`)
      .then(setAplicacoes)
      .catch((e) => setErro(e.message));
  };

  const desfazer = async (id: string) => {
    if (!confirm('Desfazer esta aplicação? O estoque será devolvido e a despesa cancelada.')) return;
    try {
      await pedir(`sanidade/${id}`, 'DELETE');
      pedir(`sanidade?especie=${encodeURIComponent(especie)}`)
        .then(setAplicacoes)
        .catch((e) => setErro(e.message));
    } catch (e: any) {
      alert(e.message || 'Erro ao desfazer.');
    }
  };

  return (
    <div className="p-6 space-y-6">
      <CardsResumoSanidade
        total={total}
        atrasadas={atrasadas}
        carenciaAtiva={carenciaAtiva}
        alerta={alerta}
      />

      {/* CABEÇALHO PADRÃO */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-start gap-4">
        <div className="flex flex-col gap-2 w-full md:w-auto">
          <h2 className="text-lg font-bold text-gray-800">Aplicações sanitárias</h2>
          <input
            type="text"
            placeholder="Buscar por insumo, destino ou observação..."
            className="border border-gray-300 rounded p-2 text-sm text-gray-700 bg-white w-full md:w-72"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>

        <div className="flex flex-col items-end gap-2 w-full md:w-auto">
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={soAtencao}
              onChange={(e) => setSoAtencao(e.target.checked)}
              className="w-4 h-4"
            />
            Só as que precisam de atenção ({alerta})
          </label>
          <button
            onClick={() => setModalAberto(true)}
            className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            + Registrar aplicação
          </button>
        </div>
      </div>

      <TabelaSanidade aplicacoes={filtradas} hoje={hoje} onDesfazer={desfazer} />

      {modalAberto && (
        <ModalNovaAplicacao
          especie={especie}
          insumos={insumos}
          onFechar={() => setModalAberto(false)}
          onSalvar={salvar}
        />
      )}
    </div>
  );
}