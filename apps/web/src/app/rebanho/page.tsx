// ==========================================
// IMPORTAÇÕES
// ==========================================
import Link from 'next/link';
import GraficoPizza from './GraficoPizza';

// ==========================================
// FUNÇÃO PARA BUSCAR OS DADOS DA API
// ==========================================
async function getEstatisticas(especie?: string) {
  try {
    const url = especie 
      ? `http://127.0.0.1:3333/api/dashboard/estatisticas?especie=${especie}`
      : 'http://127.0.0.1:3333/api/dashboard/estatisticas';
      
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return { totalAnimais: 0, animaisBloqueados: 0, areaOcupada: 0, taxaLotacao: 0, areaPorEspecie: [] };
    return res.json();
  } catch (error) {
    return { totalAnimais: 0, animaisBloqueados: 0, areaOcupada: 0, taxaLotacao: 0, areaPorEspecie: [] };
  }
}

// ==========================================
// COMPONENTE PRINCIPAL (SERVER COMPONENT)
// ==========================================
export default async function VisaoGeralRebanho() {
  // Busca os dados gerais
  const estatisticasGerais = await getEstatisticas();

  // Busca os dados por espécie
  const estatisticasBovinos = await getEstatisticas('BOVINO');
  const estatisticasSuinos = await getEstatisticas('SUINO');
  const estatisticasCaprinos = await getEstatisticas('CAPRINO');

  // Lista de espécies para renderizar os cartões
  const especies = [
    { nome: 'Bovinos', dados: estatisticasBovinos, emoji: '🐂' },
    { nome: 'Suínos', dados: estatisticasSuinos, emoji: '🐖' },
    { nome: 'Caprinos', dados: estatisticasCaprinos, emoji: '🐐' },
  ];

  return (
    <div className="p-6 space-y-6">
      
      {/* ==========================================
          BLOCO 1: CABEÇALHO
          ========================================== */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Visão Geral do Rebanho e Plantel</h2>
      </div>

      {/* ==========================================
          BLOCO 2: CARTÕES DE ESTATÍSTICAS GERAIS
          ========================================== */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-blue-500">
          <p className="text-sm text-gray-500 font-medium">Total de Cabeças</p>
          <p className="text-2xl font-bold text-gray-800">{estatisticasGerais.totalAnimais}</p>
          <p className="text-xs text-gray-400 mt-1">Todos os animais ativos</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-green-500">
          <p className="text-sm text-gray-500 font-medium">Área Ocupada</p>
          <p className="text-2xl font-bold text-gray-800">{estatisticasGerais.areaOcupada} ha</p>
          <p className="text-xs text-gray-400 mt-1">Soma de pastos ativos</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-orange-500">
          <p className="text-sm text-gray-500 font-medium">Taxa de Lotação</p>
          <p className="text-2xl font-bold text-gray-800">{estatisticasGerais.taxaLotacao} UA/ha</p>
          <p className="text-xs text-gray-400 mt-1">Média geral</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-red-500">
          <p className="text-sm text-gray-500 font-medium">Bloqueados</p>
          <p className="text-2xl font-bold text-gray-800">{estatisticasGerais.animaisBloqueados}</p>
          <p className="text-xs text-gray-400 mt-1">Animais em tratamento</p>
        </div>
      </div>

      {/* ==========================================
          BLOCO 3: CARTÕES POR ESPÉCIE
          ========================================== */}
      <div>
        <h3 className="text-lg font-bold text-gray-700 mb-4">Estatísticas por Espécie</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {especies.map((esp) => (
            <div key={esp.nome} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <h4 className="text-md font-bold text-[#1b4332] mb-3 border-b pb-2 flex items-center gap-2">
                <span className="text-2xl">{esp.emoji}</span> {esp.nome}
              </h4>
              <div className="space-y-2 text-sm text-gray-700">
                <div className="flex justify-between">
                  <span>Total:</span>
                  <span className="font-bold">{esp.dados.totalAnimais}</span>
                </div>
                <div className="flex justify-between">
                  <span>Área:</span>
                  <span className="font-bold">{esp.dados.areaOcupada} ha</span>
                </div>
                <div className="flex justify-between">
                  <span>Lotação:</span>
                  <span className="font-bold">{esp.dados.taxaLotacao} UA/ha</span>
                </div>
                <div className="flex justify-between">
                  <span>Bloqueados:</span>
                  <span className="font-bold text-red-600">{esp.dados.animaisBloqueados}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ==========================================
          BLOCO 4: GRÁFICO DE PIZZA (OCUPAÇÃO POR ESPÉCIE)
          ========================================== */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2">Ocupação de Área por Cultura</h3>
        <GraficoPizza dados={estatisticasGerais.areaPorEspecie || []} />
      </div>
    </div>
  );
}