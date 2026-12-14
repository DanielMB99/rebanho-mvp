// ==========================================
// IMPORTAÇÕES
// ==========================================
import Link from 'next/link';
import { Beef, Tractor, Activity, AlertTriangle, ArrowRight } from 'lucide-react';
import GraficoDonut from './rebanho/GraficoDonut';
import GraficoBarras from './rebanho/GraficoBarras';
// ==========================================
// FUNÇÃO PARA BUSCAR OS DADOS DA API
// ==========================================
async function getDashboardGeral() {
  try {
    const res = await fetch('http://127.0.0.1:3333/api/dashboard/geral', { cache: 'no-store' });
    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    return null;
  }
}

// ==========================================
// COMPONENTE PRINCIPAL (SERVER COMPONENT)
// ==========================================
export default async function Home() {
  const dados = await getDashboardGeral();

  if (!dados) {
    return (
      <div className="p-6 flex flex-col items-center justify-center h-64">
        <p className="text-red-500 font-medium">Não foi possível carregar os dados da fazenda.</p>
        <p className="text-sm text-gray-500">Verifique se a API está rodando.</p>
      </div>
    );
  }

  // Cores para as situações (para o gráfico de status)
  const getSituacaoColor = (situacao: string) => {
    if (situacao === 'SAUDÁVEL') return 'bg-green-500';
    if (situacao === 'EM TRATAMENTO') return 'bg-yellow-500';
    if (situacao === 'EM QUARENTENA') return 'bg-orange-500';
    if (situacao === 'VENDIDO') return 'bg-gray-500';
    if (situacao === 'MORTO') return 'bg-red-500';
    return 'bg-blue-500';
  };

  return (
    <div className="p-6 space-y-6">
      
      {/* ==========================================
          BLOCO 1: CABEÇALHO
          ========================================== */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-[#1b4332]">Visão Geral da Fazenda</h1>
          <p className="text-gray-500 text-sm">Resumo geral do plantel e da operação.</p>
        </div>
        <Link 
          href="/rebanho" 
          className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded text-sm font-medium transition-colors flex items-center gap-2"
        >
          Acessar Rebanho <ArrowRight size={16} />
        </Link>
      </div>

      {/* ==========================================
          BLOCO 2: CARTÕES GERAIS
          ========================================== */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-blue-500 flex items-center gap-3">
          <Beef className="text-blue-500" size={28} />
          <div>
            <p className="text-sm text-gray-500 font-medium">Total de Cabeças</p>
            <p className="text-2xl font-bold text-gray-800">{dados.totalAnimais}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-green-500 flex items-center gap-3">
          <Tractor className="text-green-500" size={28} />
          <div>
            <p className="text-sm text-gray-500 font-medium">Área Ocupada</p>
            <p className="text-2xl font-bold text-gray-800">{dados.areaOcupada} ha</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-orange-500 flex items-center gap-3">
          <Activity className="text-orange-500" size={28} />
          <div>
            <p className="text-sm text-gray-500 font-medium">Taxa de Lotação</p>
            <p className="text-2xl font-bold text-gray-800">{dados.taxaLotacao} UA/ha</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-red-500 flex items-center gap-3">
          <AlertTriangle className="text-red-500" size={28} />
          <div>
            <p className="text-sm text-gray-500 font-medium">Bloqueados</p>
            <p className="text-2xl font-bold text-gray-800">{dados.animaisBloqueados}</p>
          </div>
        </div>
      </div>

      {/* ==========================================
          BLOCO 3: GRÁFICOS (2 Donuts e 2 Barras)
          ========================================== */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Gráfico 1: Ocupação de Área por Cultura (Donut) */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-bold text-gray-700 mb-4 border-b pb-2">Ocupação de Área por Cultura</h3>
          <GraficoDonut 
            dados={dados.areaPorEspecie || []} 
            dataKey="area" 
            nameKey="especie" 
            tituloCentro={`${dados.areaOcupada} ha`}
          />
        </div>

        {/* Gráfico 2: Status Sanitário (Donut) */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-bold text-gray-700 mb-4 border-b pb-2">Status Sanitário do Rebanho</h3>
          <GraficoDonut 
            dados={dados.statusSanitario || []} 
            dataKey="quantidade" 
            nameKey="status" 
            tituloCentro={`${dados.totalAnimais} animais`}
          />
        </div>

        {/* Gráfico 3: Peso Médio por Espécie (Barras) */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-bold text-gray-700 mb-4 border-b pb-2">Peso Médio por Espécie (kg)</h3>
          <GraficoBarras 
            dados={dados.pesoMedioFormatado || []} 
            dataKey="valor" 
            nameKey="nome" 
            corBase="#2d6a4f"
          />
        </div>

        {/* Gráfico 4: Top 5 Pastos Mais Ocupados (Barras) */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-bold text-gray-700 mb-4 border-b pb-2">Top 5 Pastos Mais Ocupados</h3>
          <GraficoBarras 
            dados={dados.topPastos || []} 
            dataKey="valor" 
            nameKey="nome" 
            corBase="#40916c"
          />
        </div>

      </div>

      {/* ==========================================
          BLOCO 4: ALERTA DE BLOQUEADOS
          ========================================== */}
      {dados.animaisBloqueados > 0 && (
        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-r-lg">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-yellow-600" size={24} />
            <div>
              <p className="font-bold text-yellow-800">Atenção!</p>
              <p className="text-sm text-yellow-700">Você tem {dados.animaisBloqueados} animal(is) bloqueado(s) (em tratamento ou quarentena). Verifique a aba de Sanidade.</p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}