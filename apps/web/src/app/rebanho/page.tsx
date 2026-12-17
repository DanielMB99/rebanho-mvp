// ==========================================
// IMPORTAÇÕES
// ==========================================
import CardsEstatisticasGerais from '../../components/rebanho/CardsEstatisticasGerais';
import CardsPorEspecie from '../../components/rebanho/CardsPorEspecie';
import BlocoGrafico from '../../components/rebanho/BlocoGrafico';
import GraficoPizza from '../../components/graficos/GraficoPizza';
import GraficoDonut from '../../components/graficos/GraficoDonut';
import GraficoBarras from '../../components/graficos/GraficoBarras';
import { API_URL } from '@/utils/api';

// ==========================================
// BUSCA DE DADOS (SERVER)
// ==========================================
async function getEspecies() {
  try {
    const res = await fetch(`${API_URL}/api/especies`, { cache: 'no-store' });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

async function getEstatisticas(especie?: string) {
  const padrao = {
    totalAnimais: 0,
    animaisAtivos: 0,
    animaisBloqueados: 0,
    animaisInativos: 0,
    animaisVendidos: 0,
    animaisMortos: 0,
    animaisTransferidos: 0,
    animaisEmTratamento: 0,
    animaisEmQuarentena: 0,
    areaOcupada: 0,
    taxaLotacao: 0,
    areaPorEspecie: [] as any[],
  };

  try {
    const url = especie
      ? `${API_URL}/api/dashboard/estatisticas?especie=${especie}`
      : `${API_URL}/api/dashboard/estatisticas`;

    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return padrao;
    return res.json();
  } catch {
    return padrao;
  }
}

// ==========================================
// COMPONENTE PRINCIPAL (SERVER COMPONENT)
// ==========================================
export default async function VisaoGeralRebanho() {
  // 1) Estatísticas gerais
  const estatisticasGerais = await getEstatisticas();

  // 2) Espécies cadastradas (dinâmico — aparece/some conforme cadastro)
  const especiesApi = await getEspecies();

  // 3) Para cada espécie, busca as estatísticas
  const especiesComEstatisticas = await Promise.all(
    especiesApi.map(async (esp: any) => ({
      id: esp.id,
      nome: esp.nome,
      icone: esp.icone || null,
      estatisticas: await getEstatisticas(esp.nome),
    }))
  );

  // ==========================================
  // DADOS DERIVADOS PARA OS GRÁFICOS
  // ==========================================

  // Total de animais por espécie
  const totalPorEspecie = especiesComEstatisticas.map((esp) => ({
    nome: esp.nome.charAt(0) + esp.nome.slice(1).toLowerCase() + 's',
    valor: esp.estatisticas.totalAnimais,
  }));

  // Taxa de lotação por espécie
  const lotacaoPorEspecie = especiesComEstatisticas.map((esp) => ({
    nome: esp.nome.charAt(0) + esp.nome.slice(1).toLowerCase() + 's',
    valor: Number(esp.estatisticas.taxaLotacao) || 0,
  }));

  // Animais bloqueados por espécie
  const bloqueadosPorEspecie = especiesComEstatisticas.map((esp) => ({
    nome: esp.nome.charAt(0) + esp.nome.slice(1).toLowerCase() + 's',
    valor: esp.estatisticas.animaisBloqueados,
  }));

  // Área por espécie (barras) — reaproveita areaPorEspecie geral
  const areaPorEspecie = (estatisticasGerais.areaPorEspecie || []).map((e: any) => ({
    nome: e.especie,
    valor: Number(e.area) || 0,
  }));

  return (
    <div className="p-6 space-y-6">

      {/* ==========================================
          CABEÇALHO
          ========================================== */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Visão Geral do Rebanho e Plantel</h2>
      </div>

      {/* ==========================================
          CARDS DE ESTATÍSTICAS GERAIS (4 visíveis + scroll)
          ========================================== */}
      <CardsEstatisticasGerais dados={estatisticasGerais} />

      {/* ==========================================
          ESTATÍSTICAS POR ESPÉCIE (DINÂMICO + CARROSSEL)
          ========================================== */}
      <div>
        <h3 className="text-lg font-bold text-gray-700 mb-4">Estatísticas por Espécie</h3>
        <CardsPorEspecie especies={especiesComEstatisticas} />
      </div>

      {/* ==========================================
          GRÁFICOS (6)
          ========================================== */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        <BlocoGrafico titulo="Ocupação de Área por Cultura">
          <GraficoPizza dados={estatisticasGerais.areaPorEspecie || []} />
        </BlocoGrafico>

        <BlocoGrafico titulo="Distribuição de Área por Espécie">
          <GraficoDonut
            dados={areaPorEspecie}
            dataKey="valor"
            nameKey="nome"
            tituloCentro={`${areaPorEspecie.length} espécies`}
            tipoUnidade="area"
          />
        </BlocoGrafico>

        <BlocoGrafico titulo="Total de Animais por Espécie">
          <GraficoBarras
            dados={totalPorEspecie}
            dataKey="valor"
            nameKey="nome"
            corBase="#2563eb"
            tipoUnidade="numero"
          />
        </BlocoGrafico>

        <BlocoGrafico titulo="Taxa de Lotação por Espécie">
          <GraficoBarras
            dados={lotacaoPorEspecie}
            dataKey="valor"
            nameKey="nome"
            corBase="#f59e0b"
            tipoUnidade="numero"
          />
        </BlocoGrafico>

        <BlocoGrafico titulo="Animais Bloqueados por Espécie">
          <GraficoBarras
            dados={bloqueadosPorEspecie}
            dataKey="valor"
            nameKey="nome"
            corBase="#ef4444"
            tipoUnidade="numero"
          />
        </BlocoGrafico>

        <BlocoGrafico titulo="Área por Espécie">
          <GraficoBarras
            dados={areaPorEspecie}
            dataKey="valor"
            nameKey="nome"
            corBase="#8b5cf6"
            tipoUnidade="area"
          />
        </BlocoGrafico>

      </div>
    </div>
  );
}