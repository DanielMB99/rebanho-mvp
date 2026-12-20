'use client';

// ==========================================
// MOVIMENTAÇÃO — HISTÓRICO
// A movimentação em si passou a ser feita pela lista de animais, pasto e lote.
// Esta tela mostra o histórico de movimentações (animal/pasto/lote) com
// busca, filtros (tipo, animal, pasto, período) e visão Tabela | Cards.
// ==========================================
import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { pedir } from '@/utils/api';
import { formatarData } from '@/utils/datas';
import AlternarVisao, { Visao } from '@/components/AlternarVisao';
import TabelaScroll from '@/components/TabelaScroll';
import { ArrowRight, MapPin, Warehouse } from 'lucide-react';

type Movimentacao = {
  id: string;
  animalId: string;
  tipo: string;
  origemId: string | null;
  destinoId: string | null;
  origemLabel: string | null;
  destinoLabel: string | null;
  data: string;
  observacao: string | null;
  animal?: { identificacao: string; nome: string | null };
};

export default function MovimentacaoContainer() {
  const params = useParams();
  const especie = (params.especie as string).toUpperCase();

  const [animais, setAnimais] = useState<any[]>([]);
  const [pastos, setPastos] = useState<any[]>([]);
  const [movs, setMovs] = useState<Movimentacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [visao, setVisao] = useState<Visao>('tabela');

  // Filtros
  const [busca, setBusca] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('');
  const [filtroAnimal, setFiltroAnimal] = useState('');
  const [filtroPasto, setFiltroPasto] = useState('');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');

  const carregarAux = async () => {
    try {
      const [a, p] = await Promise.all([
        fetch(`/api/animais?especie=${especie}`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : [])),
        fetch(`/api/pastos?especie=${especie}`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : [])),
      ]);
      setAnimais(a);
      setPastos(p);
    } catch {}
  };

  const carregarMovs = async () => {
    setCarregando(true);
    try {
      const qs = new URLSearchParams();
      qs.set('especie', especie);
      if (filtroTipo) qs.set('tipo', filtroTipo);
      if (filtroAnimal) qs.set('animalId', filtroAnimal);
      if (filtroPasto) qs.set('pastoId', filtroPasto);
      if (dataInicio) qs.set('dataInicio', dataInicio);
      if (dataFim) qs.set('dataFim', dataFim);
      const lista = await pedir(`movimentacoes?${qs.toString()}`);
      setMovs(lista || []);
    } catch {
      setMovs([]);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarAux();
  }, [especie]);

  useEffect(() => {
    carregarMovs();
  }, [especie, filtroTipo, filtroAnimal, filtroPasto, dataInicio, dataFim]);

  const filtradas = useMemo(() => {
    const t = busca.trim().toLowerCase();
    if (!t) return movs;
    return movs.filter(
      (m) =>
        (m.animal?.identificacao || '').toLowerCase().includes(t) ||
        (m.origemLabel || '').toLowerCase().includes(t) ||
        (m.destinoLabel || '').toLowerCase().includes(t) ||
        (m.observacao || '').toLowerCase().includes(t)
    );
  }, [movs, busca]);

  // Cabeçalho da tabela (sticky via TabelaScroll)
  const cabecalho = (
    <tr className="border-b border-gray-200">
      <th className="p-3 font-semibold">Data</th>
      <th className="p-3 font-semibold">Animal</th>
      <th className="p-3 font-semibold">Tipo</th>
      <th className="p-3 font-semibold">De</th>
      <th className="p-3 font-semibold">Para</th>
      <th className="p-3 font-semibold">Observação</th>
    </tr>
  );

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* CABEÇALHO PADRÃO: título + busca/filtros à esquerda; pílula Tabela|Cards à direita */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-start gap-4">
        <div className="flex flex-col gap-2 w-full md:w-auto">
          <h1 className="text-2xl font-bold text-[#1b4332]">Histórico de movimentações</h1>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              placeholder="Buscar por animal, origem ou destino..."
              className="border border-gray-300 rounded p-2 text-sm text-gray-700 bg-white w-full md:w-64"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
            <select
              aria-label="Tipo"
              className="border border-gray-300 rounded p-2 text-sm text-gray-700 bg-white"
              value={filtroTipo}
              onChange={(e) => setFiltroTipo(e.target.value)}
            >
              <option value="">Todos os tipos</option>
              <option value="PASTO">Pasto</option>
              <option value="LOTE">Lote</option>
            </select>
            <select
              aria-label="Animal"
              className="border border-gray-300 rounded p-2 text-sm text-gray-700 bg-white"
              value={filtroAnimal}
              onChange={(e) => setFiltroAnimal(e.target.value)}
            >
              <option value="">Todos os animais</option>
              {animais.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.identificacao}{a.nome ? ` — ${a.nome}` : ''}
                </option>
              ))}
            </select>
            <select
              aria-label="Pasto"
              className="border border-gray-300 rounded p-2 text-sm text-gray-700 bg-white"
              value={filtroPasto}
              onChange={(e) => setFiltroPasto(e.target.value)}
            >
              <option value="">Todos os pastos</option>
              {pastos.map((p) => (
                <option key={p.id} value={p.id}>{p.nome}</option>
              ))}
            </select>
            <input
              type="date"
              aria-label="Data inicial"
              className="border border-gray-300 rounded p-2 text-sm text-gray-700 bg-white"
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
            />
            <input
              type="date"
              aria-label="Data final"
              className="border border-gray-300 rounded p-2 text-sm text-gray-700 bg-white"
              value={dataFim}
              onChange={(e) => setDataFim(e.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 w-full md:w-auto">
          <AlternarVisao visao={visao} onMudar={setVisao} />
        </div>
      </div>

      {carregando ? (
        <p className="text-sm text-gray-500">Carregando histórico...</p>
      ) : filtradas.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center text-gray-500">
          Nenhuma movimentação encontrada com os filtros atuais.
        </div>
      ) : visao === 'tabela' ? (
        <TabelaScroll cabecalho={cabecalho} alturaMax="60vh">
          <tbody className="divide-y divide-gray-200 text-gray-800">
            {filtradas.map((m) => (
              <tr key={m.id}>
                <td className="p-3 whitespace-nowrap">{formatarData(m.data)}</td>
                <td className="p-3 font-semibold">
                  {m.animal?.identificacao || '-'}
                  {m.animal?.nome ? ` — ${m.animal.nome}` : ''}
                </td>
                <td className="p-3">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold border border-gray-200 text-gray-600">
                    {m.tipo}
                  </span>
                </td>
                <td className="p-3">{m.origemLabel || 'Sem'}</td>
                <td className="p-3">{m.destinoLabel || 'Sem'}</td>
                <td className="p-3">{m.observacao || '-'}</td>
              </tr>
            ))}
          </tbody>
        </TabelaScroll>
      ) : (
        // VISUAL: cards de movimentação
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtradas.map((m) => (
            <div
              key={m.id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-gray-500 border border-gray-200 rounded-full px-2 py-0.5">
                  {m.tipo}
                </span>
                <span className="text-xs text-gray-500">{formatarData(m.data)}</span>
              </div>
              <p className="text-sm font-bold text-gray-900">
                {m.animal?.identificacao || '-'}
                {m.animal?.nome ? ` — ${m.animal.nome}` : ''}
              </p>
              <div className="flex items-center gap-1.5 text-sm text-gray-800">
                {m.tipo === 'LOTE' ? <Warehouse size={14} /> : <MapPin size={14} />}
                <span className="font-semibold">{m.origemLabel || 'Sem'}</span>
                <ArrowRight size={12} className="text-gray-400" />
                <span className="font-semibold">{m.destinoLabel || 'Sem'}</span>
              </div>
              {m.observacao && <p className="text-xs text-gray-500">{m.observacao}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}