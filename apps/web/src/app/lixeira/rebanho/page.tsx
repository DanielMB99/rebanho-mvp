'use client';

// ==========================================
// LIXEIRA DO REBANHO (animais e pastos)
// Abas em pílula; tabelas com TabelaScroll; pasto usa Fence.
// ==========================================
import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, Trash2, RotateCcw, PawPrint, Fence } from 'lucide-react';
import { pedir } from '@/utils/api';
import TabelaScroll from '@/components/TabelaScroll';

export default function LixeiraRebanho() {
  const [animaisDeletados, setAnimaisDeletados] = useState<any[]>([]);
  const [pastosDeletados, setPastosDeletados] = useState<any[]>([]);
  const [abaAtiva, setAbaAtiva] = useState<'animais' | 'pastos'>('animais');
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const carregarLixeira = async () => {
    setCarregando(true);
    try {
      const [a, p] = await Promise.all([pedir('lixeira/animais'), pedir('lixeira/pastos')]);
      setAnimaisDeletados(a);
      setPastosDeletados(p);
      setErro('');
    } catch (e: any) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => { carregarLixeira(); }, []);

  const restaurarItem = async (tipo: 'animais' | 'pastos', id: string) => {
    if (!confirm('Deseja restaurar este item para a lista ativa?')) return;
    try {
      await pedir(`lixeira/${tipo}/${id}/restaurar`, 'PUT');
      carregarLixeira();
    } catch (e: any) {
      setErro(e.message);
    }
  };

  const animaisFiltrados = useMemo(() => {
    const t = busca.trim().toLowerCase();
    if (!t) return animaisDeletados;
    return animaisDeletados.filter((a) =>
      `${a.identificacao} ${a.nome || ''} ${a.especie?.nome || ''}`.toLowerCase().includes(t)
    );
  }, [animaisDeletados, busca]);

  const pastosFiltrados = useMemo(() => {
    const t = busca.trim().toLowerCase();
    if (!t) return pastosDeletados;
    return pastosDeletados.filter((p) =>
      `${p.nome} ${p.hectares} ${p.situacao}`.toLowerCase().includes(t)
    );
  }, [pastosDeletados, busca]);

  const cabecalhoAnimais = (
    <tr className="border-b border-gray-200">
      <th className="p-3 font-semibold">Brinco</th>
      <th className="p-3 font-semibold">Nome</th>
      <th className="p-3 font-semibold">Espécie</th>
      <th className="p-3 font-semibold">Data Exclusão</th>
      <th className="p-3 font-semibold text-center">Ação</th>
    </tr>
  );

  const cabecalhoPastos = (
    <tr className="border-b border-gray-200">
      <th className="p-3 font-semibold">Nome do Pasto</th>
      <th className="p-3 font-semibold">Área</th>
      <th className="p-3 font-semibold">Data Exclusão</th>
      <th className="p-3 font-semibold text-center">Ação</th>
    </tr>
  );

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* CABEÇALHO PADRÃO */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-start gap-4">
        <div className="flex flex-col gap-2 w-full md:w-auto">
          <div className="flex items-center gap-3">
            <Link href="/lixeira" className="text-gray-400 hover:text-gray-800 transition-colors">
              <ArrowLeft size={28} />
            </Link>
            <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center">
              <Trash2 size={26} className="text-red-500" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Lixeira - Rebanho</h1>
              <p className="text-sm text-gray-500">Restaure animais e pastos excluídos.</p>
            </div>
          </div>
          <input
            type="text"
            placeholder="Buscar por brinco, nome, espécie ou pasto..."
            className="border border-gray-300 rounded p-2 text-sm text-gray-700 bg-white w-full md:w-80"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
      </div>

      {erro && (
        <div role="alert" className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-medium border border-red-200">
          {erro}
        </div>
      )}

      {/* CARDS DE RESUMO */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 border-l-4 border-l-blue-500 flex items-center gap-3">
          <PawPrint className="text-blue-500" size={28} />
          <div>
            <p className="text-sm text-gray-600 font-medium">Animais na Lixeira</p>
            <p className="text-2xl font-bold text-gray-900">{animaisDeletados.length}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 border-l-4 border-l-green-500 flex items-center gap-3">
          <Fence className="text-green-600" size={28} />
          <div>
            <p className="text-sm text-gray-600 font-medium">Pastos na Lixeira</p>
            <p className="text-2xl font-bold text-gray-900">{pastosDeletados.length}</p>
          </div>
        </div>
      </div>

      {/* ABAS */}
      <div className="flex space-x-2 bg-gray-100 p-1 rounded-lg w-fit">
        <button
          onClick={() => setAbaAtiva('animais')}
          className={`px-6 py-2 text-sm font-bold rounded-md transition-all ${
            abaAtiva === 'animais' ? 'bg-white text-[#1b4332] shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Animais ({animaisDeletados.length})
        </button>
        <button
          onClick={() => setAbaAtiva('pastos')}
          className={`px-6 py-2 text-sm font-bold rounded-md transition-all ${
            abaAtiva === 'pastos' ? 'bg-white text-[#1b4332] shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Pastos ({pastosDeletados.length})
        </button>
      </div>

      {/* TABELAS */}
      {carregando ? (
        <p className="text-center text-gray-400 py-10">Carregando...</p>
      ) : abaAtiva === 'animais' ? (
        <TabelaScroll cabecalho={cabecalhoAnimais} alturaMax="55vh">
          <tbody className="divide-y divide-gray-200 text-gray-800">
            {animaisFiltrados.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-gray-500 italic">
                  Nenhum animal na lixeira.
                </td>
              </tr>
            )}
            {animaisFiltrados.map((a) => (
              <tr key={a.id}>
                <td className="p-3 font-bold text-gray-900">{a.identificacao}</td>
                <td className="p-3">{a.nome || '-'}</td>
                <td className="p-3 text-xs">{a.especie?.nome || '-'}</td>
                <td className="p-3 text-gray-500">
                  {a.deletadoEm ? new Date(a.deletadoEm).toLocaleDateString('pt-BR') : '-'}
                </td>
                <td className="p-3 text-center">
                  <button
                    onClick={() => restaurarItem('animais', a.id)}
                    className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-xs font-bold transition-colors flex items-center gap-1 mx-auto"
                  >
                    <RotateCcw size={14} /> Restaurar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </TabelaScroll>
      ) : (
        <TabelaScroll cabecalho={cabecalhoPastos} alturaMax="55vh">
          <tbody className="divide-y divide-gray-200 text-gray-800">
            {pastosFiltrados.length === 0 && (
              <tr>
                <td colSpan={4} className="p-8 text-center text-gray-500 italic">
                  Nenhum pasto na lixeira.
                </td>
              </tr>
            )}
            {pastosFiltrados.map((p) => (
              <tr key={p.id}>
                <td className="p-3 font-bold text-gray-900 inline-flex items-center gap-1.5">
                  <Fence size={16} className="text-[#1b4332]" /> {p.nome}
                </td>
                <td className="p-3">{p.hectares} ha</td>
                <td className="p-3 text-gray-500">
                  {p.deletadoEm ? new Date(p.deletadoEm).toLocaleDateString('pt-BR') : '-'}
                </td>
                <td className="p-3 text-center">
                  <button
                    onClick={() => restaurarItem('pastos', p.id)}
                    className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-xs font-bold transition-colors flex items-center gap-1 mx-auto"
                  >
                    <RotateCcw size={14} /> Restaurar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </TabelaScroll>
      )}

      <p className="text-sm text-gray-500">
        Os itens ficam na lixeira até serem restaurados. Nada é apagado automaticamente.
      </p>
    </div>
  );
}