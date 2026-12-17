// ==========================================
// IMPORTAÇÕES
// ==========================================
import Link from 'next/link';
import { ArrowRight, AlertTriangle } from 'lucide-react';

// Componentes de gráficos (src/components/graficos)
import GraficoDonut from '../../components/graficos/GraficoDonut';
import GraficoBarras from '../../components/graficos/GraficoBarras';

// Componentes de formatação e cards (src/components)
import AreaFormatada from '../../components/AreaFormatada';
import CardsResumo from '../../components/CardsResumo';
import { API_URL } from '@/utils/api';

// ==========================================
// BUSCA DE DADOS (SERVER)
// ==========================================
async function getDashboardGeral() {
  try {
    const res = await fetch(`${API_URL}/api/dashboard/geral`, { cache: 'no-store' });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

// ==========================================
// CARD VAZIO (ILUSTRATIVO) PARA MÓDULOS FUTUROS
// ==========================================
function GraficoVazio({ titulo, descricao }: { titulo: string; descricao: string }) {
  return (
    <div className="bg-gray-50 p-6 rounded-lg shadow-sm border border-dashed border-gray-300 flex flex-col items-center justify-center text-center h-[352px]">
      <h3 className="text-lg font-bold text-gray-500 mb-2 border-b pb-2 w-full">{titulo}</h3>
      <p className="text-sm text-gray-400 mt-4">{descricao}</p>
      <p className="text-xs text-gray-400 mt-1">Em breve</p>
    </div>
  );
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

  // ==========================================
  // DADOS DERIVADOS PARA OS GRÁFICOS EXTRAS
  // ==========================================

  // Top espécies por área (ordenado decrescente)
  const topEspeciesPorArea = [...(dados.areaPorEspecie || [])]
    .map((e: any) => ({
      nome: e.especie,
      valor: Number(e.area) || 0,
    }))
    .sort((a, b) => b.valor - a.valor)
    .slice(0, 5);

  // Pastos por ocupação (topPastos já vem com nome/valor)
  const pastosPorOcupacao = (dados.topPastos || []).map((p: any) => ({
    nome: p.nome,
    valor: Number(p.valor) || 0,
  }));

  return (
    <div className="space-y-6">

      {/* ==========================================
          CABEÇALHO (fundo escuro → texto branco)
          ========================================== */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Visão Geral da Fazenda</h1>
          <p className="text-gray-300 text-sm">Resumo geral do plantel e da operação.</p>
        </div>
        <Link
          href="/rebanho"
          className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded text-sm font-medium transition-colors flex items-center gap-2"
        >
          Acessar Rebanho <ArrowRight size={16} />
        </Link>
      </div>

      {/* ==========================================
          CARDS DE RESUMO
          ========================================== */}
      <CardsResumo dados={dados} />

      {/* ==========================================
          SEÇÃO 1 — REBANHO (8 gráficos)
          ========================================== */}
      <section>
        <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-3 border-b border-green-700 pb-1">
          Rebanho
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* 1 — Ocupação de Área por Cultura (donut) */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-700 mb-4 border-b pb-2">Ocupação de Área por Cultura</h3>
            <GraficoDonut
              dados={dados.areaPorEspecie || []}
              dataKey="area"
              nameKey="especie"
              tituloCentro={<AreaFormatada areaHa={dados.areaOcupada} />}
              tipoUnidade="area"
            />
          </div>

          {/* 2 — Status Sanitário do Rebanho (donut) */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-700 mb-4 border-b pb-2">Status Sanitário do Rebanho</h3>
            <GraficoDonut
              dados={dados.statusSanitario || []}
              dataKey="quantidade"
              nameKey="status"
              tituloCentro={`${dados.totalAnimais} animais`}
              tipoUnidade="numero"
            />
          </div>

          {/* 3 — Peso Médio por Espécie (barras) */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-700 mb-4 border-b pb-2">Peso Médio por Espécie</h3>
            <GraficoBarras
              dados={dados.pesoMedioFormatado || []}
              dataKey="valor"
              nameKey="nome"
              corBase="#2d6a4f"
              tipoUnidade="peso"
            />
          </div>

          {/* 4 — Top 5 Pastos Mais Ocupados (barras) */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-700 mb-4 border-b pb-2">Top 5 Pastos Mais Ocupados</h3>
            <GraficoBarras
              dados={dados.topPastos || []}
              dataKey="valor"
              nameKey="nome"
              corBase="#40916c"
              tipoUnidade="numero"
            />
          </div>

          {/* 5 — Área por Espécie (barras) */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-700 mb-4 border-b pb-2">Área por Espécie</h3>
            <GraficoBarras
              dados={dados.areaPorEspecie || []}
              dataKey="area"
              nameKey="especie"
              corBase="#2563eb"
              tipoUnidade="area"
            />
          </div>

          {/* 6 — Animais por Situação (barras) */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-700 mb-4 border-b pb-2">Animais por Situação</h3>
            <GraficoBarras
              dados={dados.statusSanitario || []}
              dataKey="quantidade"
              nameKey="status"
              corBase="#f59e0b"
              tipoUnidade="numero"
            />
          </div>

          {/* 7 — Distribuição de Ocupação dos Pastos (donut) */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-700 mb-4 border-b pb-2">Distribuição de Ocupação dos Pastos</h3>
            <GraficoDonut
              dados={pastosPorOcupacao}
              dataKey="valor"
              nameKey="nome"
              tituloCentro={`${pastosPorOcupacao.length} pastos`}
              tipoUnidade="numero"
            />
          </div>

          {/* 8 — Top Espécies por Área (barras) */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-700 mb-4 border-b pb-2">Top Espécies por Área</h3>
            <GraficoBarras
              dados={topEspeciesPorArea}
              dataKey="valor"
              nameKey="nome"
              corBase="#8b5cf6"
              tipoUnidade="area"
            />
          </div>

        </div>
      </section>

      {/* ==========================================
          SEÇÃO 2 — PLANTAÇÃO (4 gráficos ilustrativos)
          ========================================== */}
      <section>
        <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-3 border-b border-green-700 pb-1">
          Plantação & Safras
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          <GraficoVazio
            titulo="Área Plantada por Cultura"
            descricao="Distribuição da área plantada entre as culturas da fazenda."
          />

          <GraficoVazio
            titulo="Safras em Andamento"
            descricao="Plantio, desenvolvimento e colheita das safras ativas."
          />

          <GraficoVazio
            titulo="Produtividade por Talhão"
            descricao="Comparativo de produtividade entre talhões."
          />

          <GraficoVazio
            titulo="Calendário de Plantio e Colheita"
            descricao="Previsão das próximas janelas de plantio e colheita."
          />

        </div>
      </section>

      {/* ==========================================
          ALERTA DE BLOQUEADOS
          ========================================== */}
      {dados.animaisBloqueados > 0 && (
        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-r-lg">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-yellow-600" size={24} />
            <div>
              <p className="font-bold text-yellow-800">Atenção!</p>
              <p className="text-sm text-yellow-700">
                Você tem {dados.animaisBloqueados} animal(is) bloqueado(s) (em tratamento ou quarentena).
                Verifique a aba de Sanidade.
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}