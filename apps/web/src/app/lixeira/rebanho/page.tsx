'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Trash2, RotateCcw, PawPrint, Warehouse, Package, AlertTriangle } from 'lucide-react';

// ==========================================
// COMPONENTE PRINCIPAL (LIXEIRA DO MÓDULO REBANHO)
// ==========================================
export default function LixeiraRebanho() {
  const [animaisDeletados, setAnimaisDeletados] = useState<any[]>([]);
  const [pastosDeletados, setPastosDeletados] = useState<any[]>([]);
  const [insumosDeletados, setInsumosDeletados] = useState<any[]>([]); // reservado (backend ainda não existe)
  const [abaAtiva, setAbaAtiva] = useState<'animais' | 'pastos' | 'insumos'>('animais');
  const [carregando, setCarregando] = useState(true);

  // ==========================================
  // CARREGAMENTO DE DADOS
  // ==========================================
  const carregarLixeira = async () => {
    setCarregando(true);
    try {
      const resAnimais = await fetch('http://127.0.0.1:3333/api/lixeira/animais');
      if (resAnimais.ok) setAnimaisDeletados(await resAnimais.json());

      const resPastos = await fetch('http://127.0.0.1:3333/api/lixeira/pastos');
      if (resPastos.ok) setPastosDeletados(await resPastos.json());

      // Insumos: backend ainda não existe — mantém vazio por enquanto
      // const resInsumos = await fetch('http://127.0.0.1:3333/api/lixeira/insumos');
      // if (resInsumos.ok) setInsumosDeletados(await resInsumos.json());
    } catch (error) {
      console.error("Erro ao carregar lixeira do rebanho:", error);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarLixeira();
  }, []);

  // ==========================================
  // RESTAURAR ITEM
  // ==========================================
  const restaurarItem = async (tipo: 'animais' | 'pastos' | 'insumos', id: string) => {
    if (tipo === 'insumos') {
      alert('Restauração de insumos será habilitada em breve.');
      return;
    }

    if (!confirm('Deseja restaurar este item para a lista ativa?')) return;

    const res = await fetch(`http://127.0.0.1:3333/api/lixeira/${tipo}/${id}/restaurar`, {
      method: 'PUT'
    });

    if (res.ok) {
      carregarLixeira();
    } else {
      alert('Erro ao restaurar item.');
    }
  };

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================
  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">

      {/* CABEÇALHO */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-center gap-4">
        <Link href="/lixeira" className="text-gray-400 hover:text-gray-800 transition-colors">
          <ArrowLeft size={28} />
        </Link>
        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center">
          <Trash2 size={32} className="text-red-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Lixeira - Rebanho</h1>
          <p className="text-sm text-gray-500">Restaure itens excluídos ou aguarde a limpeza automática (90 dias).</p>
        </div>
      </div>

      {/* CARDS DE RESUMO */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-blue-500 flex items-center gap-3">
          <PawPrint className="text-blue-500" size={28} />
          <div>
            <p className="text-sm text-gray-500 font-medium">Animais na Lixeira</p>
            <p className="text-2xl font-bold text-gray-800">{animaisDeletados.length}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-green-500 flex items-center gap-3">
          <Warehouse className="text-green-500" size={28} />
          <div>
            <p className="text-sm text-gray-500 font-medium">Pastos na Lixeira</p>
            <p className="text-2xl font-bold text-gray-800">{pastosDeletados.length}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-amber-500 flex items-center gap-3">
          <Package className="text-amber-500" size={28} />
          <div>
            <p className="text-sm text-gray-500 font-medium">Insumos na Lixeira</p>
            <p className="text-2xl font-bold text-gray-800">{insumosDeletados.length}</p>
          </div>
        </div>
      </div>

      {/* ABAS ESTILO PÍLULA */}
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
        <button
          onClick={() => setAbaAtiva('insumos')}
          className={`px-6 py-2 text-sm font-bold rounded-md transition-all ${
            abaAtiva === 'insumos' ? 'bg-white text-[#1b4332] shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Insumos ({insumosDeletados.length})
        </button>
      </div>

      {/* CONTEÚDO DA ABA ATIVA */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 min-h-[300px]">

        {carregando ? (
          <p className="text-center text-gray-400 py-10">Carregando...</p>
        ) : (
          <>
            {/* ABA ANIMAIS */}
            {abaAtiva === 'animais' && (
              <div>
                {animaisDeletados.length === 0 ? (
                  <div className="text-center py-10">
                    <Trash2 size={48} className="mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-400 italic">Nenhum animal na lixeira.</p>
                  </div>
                ) : (
                  <table className="w-full text-left text-sm border-collapse">
                    <thead className="bg-gray-100 text-gray-700 border-b-2 border-gray-300">
                      <tr>
                        <th className="p-3 font-semibold border-r border-gray-200">Brinco</th>
                        <th className="p-3 font-semibold border-r border-gray-200">Nome</th>
                        <th className="p-3 font-semibold border-r border-gray-200">Espécie</th>
                        <th className="p-3 font-semibold border-r border-gray-200">Data Exclusão</th>
                        <th className="p-3 font-semibold text-center">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 text-gray-800">
                      {animaisDeletados.map((a: any) => (
                        <tr key={a.id} className="hover:bg-gray-50">
                          <td className="p-3 font-bold text-gray-900 border-r border-gray-100">{a.identificacao}</td>
                          <td className="p-3 border-r border-gray-100">{a.nome || '-'}</td>
                          <td className="p-3 border-r border-gray-100 text-xs">{a.especie?.nome || '-'}</td>
                          <td className="p-3 border-r border-gray-100 text-gray-500">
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
                  </table>
                )}
              </div>
            )}

            {/* ABA PASTOS */}
            {abaAtiva === 'pastos' && (
              <div>
                {pastosDeletados.length === 0 ? (
                  <div className="text-center py-10">
                    <Trash2 size={48} className="mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-400 italic">Nenhum pasto na lixeira.</p>
                  </div>
                ) : (
                  <table className="w-full text-left text-sm border-collapse">
                    <thead className="bg-gray-100 text-gray-700 border-b-2 border-gray-300">
                      <tr>
                        <th className="p-3 font-semibold border-r border-gray-200">Nome do Pasto</th>
                        <th className="p-3 font-semibold border-r border-gray-200">Área</th>
                        <th className="p-3 font-semibold border-r border-gray-200">Data Exclusão</th>
                        <th className="p-3 font-semibold text-center">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 text-gray-800">
                      {pastosDeletados.map((p: any) => (
                        <tr key={p.id} className="hover:bg-gray-50">
                          <td className="p-3 font-bold text-gray-900 border-r border-gray-100">{p.nome}</td>
                          <td className="p-3 border-r border-gray-100">{p.hectares} ha</td>
                          <td className="p-3 border-r border-gray-100 text-gray-500">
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
                  </table>
                )}
              </div>
            )}

            {/* ABA INSUMOS (VISUAL POR ENQUANTO) */}
            {abaAtiva === 'insumos' && (
              <div>
                <div className="text-center py-10">
                  <Package size={48} className="mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-400 italic">Nenhum insumo na lixeira.</p>
                  <p className="text-xs text-gray-400 mt-2">
                    (Módulo de insumos será integrado em breve.)
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* AVISO SOBRE LIMPEZA AUTOMÁTICA */}
      <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-r-lg">
        <div className="flex items-center gap-3">
          <AlertTriangle className="text-yellow-600" size={24} />
          <div>
            <p className="font-bold text-yellow-800">Atenção!</p>
            <p className="text-sm text-yellow-700">Itens na lixeira há mais de 90 dias são removidos permanentemente do sistema.</p>
          </div>
        </div>
      </div>

    </div>
  );
}