// ==========================================
// IMPORTAÇÕES
// ==========================================
import CardsEstatisticasEspecie from '../../../components/rebanho/CardsEstatisticasEspecie';
import BlocoGrafico from '../../../components/rebanho/BlocoGrafico';
import GraficoBarras from '../../../components/graficos/GraficoBarras';
import { buscarNoServidor } from '@/utils/apiServidor';
import { nomeNoPlural } from '@/utils/especies';

// ==========================================
// BUSCA DE DADOS (SERVER)
// ==========================================
async function getEstatisticas(especie: string) {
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
    categorias: [] as any[],
    statusSanitario: [] as any[],
    pesoMedio: null as number | null,
    pesoTotal: 0,
  };

  try {
    const res = await buscarNoServidor(`dashboard/estatisticas/${especie.toUpperCase()}`);
    if (!res.ok) return padrao;
    const data = await res.json();
    return { ...padrao, ...data };
  } catch {
    return padrao;
  }
}

// Unidades próprias da espécie (vazias seguem a unidade geral)
async function getEspecie(especie: string) {
  try {
    const res = await buscarNoServidor('especies');
    const especies = res.ok ? await res.json() : [];
    return especies.find((e: any) => e.id === especie) ?? null;
  } catch {
    return null;
  }
}

// ==========================================
// COMPONENTE PRINCIPAL (SERVER COMPONENT)
// ==========================================
export default async function EstatisticasEspecie({
  params,
}: {
  params: Promise<{ especie: string }>;
}) {
  const { especie } = await params;
  const especieFormatada = especie.toUpperCase();

  const [dados, especieAtual] = await Promise.all([
    getEstatisticas(especieFormatada),
    getEspecie(especieFormatada),
  ]);

  // ------------------------------------------
  // DADOS DERIVADOS PARA OS 5 GRÁFICOS
  // ------------------------------------------

  // 1) Categorias (quantidade) — barras
  const dadosCategorias = (dados.categorias || [])
    .map((c: any) => ({
      nome: c.nome || c.categoriaId || 'SEM CATEGORIA',
      valor: Number(c.quantidade) || 0,
    }))
    .filter((c: any) => c.valor > 0)
    .sort((a: any, b: any) => b.valor - a.valor);

  // 2) Peso médio por categoria — barras
  const dadosPesoMedioCategoria = (dados.categorias || [])
    .map((c: any) => ({
      nome: c.nome || c.categoriaId || 'SEM CATEGORIA',
      valor: Number(c.pesoMedio) || 0,
    }))
    .filter((c: any) => c.valor > 0)
    .sort((a: any, b: any) => b.valor - a.valor);

  // 3) Peso total por categoria — barras
  const dadosPesoTotalCategoria = (dados.categorias || [])
    .map((c: any) => ({
      nome: c.nome || c.categoriaId || 'SEM CATEGORIA',
      valor: Number(c.pesoTotal) || 0,
    }))
    .filter((c: any) => c.valor > 0)
    .sort((a: any, b: any) => b.valor - a.valor);

  // 4) Situação — barras
  const dadosStatus = (dados.statusSanitario || [])
    .map((s: any) => ({
      nome: s.status || 'SEM STATUS',
      valor: Number(s.quantidade) || 0,
    }))
    .filter((s: any) => s.valor > 0);

  // 5) Ativos x Bloqueados x Inativos — barras
  const dadosStatusOperacional = [
    { nome: 'Ativos', valor: dados.animaisAtivos || 0 },
    { nome: 'Bloqueados', valor: dados.animaisBloqueados || 0 },
    { nome: 'Inativos', valor: dados.animaisInativos || 0 },
  ].filter((d) => d.valor > 0);

  return (
    <div className="p-6 space-y-6">

      {/* CABEÇALHO */}
      <div>
        <h2 className="text-2xl font-bold text-[#1b4332]">Estatísticas de {especieFormatada}S</h2>
        <p className="text-sm text-gray-500">
          Visão geral do rebanho de {nomeNoPlural(especieFormatada).toLowerCase()}.
        </p>
      </div>

      {/* CARDS (4 visíveis + setas cima/baixo) */}
      <CardsEstatisticasEspecie
        dados={dados}
        unidadePeso={especieAtual?.unidadePeso}
        unidadeArea={especieAtual?.unidadeArea}
      />

      {/* GRÁFICOS (5) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* 1 — Distribuição por Categoria */}
        <BlocoGrafico titulo="Distribuição por Categoria">
          <GraficoBarras
            dados={dadosCategorias}
            dataKey="valor"
            nameKey="nome"
            corBase="#1b4332"
            tipoUnidade="numero"
          />
        </BlocoGrafico>

        {/* 2 — Situação */}
        <BlocoGrafico titulo="Animais por Situação">
          <GraficoBarras
            dados={dadosStatus}
            dataKey="valor"
            nameKey="nome"
            corBase="#2563eb"
            tipoUnidade="numero"
          />
        </BlocoGrafico>

        {/* 3 — Ativos x Bloqueados x Inativos */}
        <BlocoGrafico titulo="Ativos × Bloqueados × Inativos">
          <GraficoBarras
            dados={dadosStatusOperacional}
            dataKey="valor"
            nameKey="nome"
            corBase="#1b4332"
            tipoUnidade="numero"
          />
        </BlocoGrafico>

        {/* 4 — Peso Médio por Categoria */}
        <BlocoGrafico titulo="Peso Médio por Categoria">
          <GraficoBarras
            dados={dadosPesoMedioCategoria}
            dataKey="valor"
            nameKey="nome"
            corBase="#8b5cf6"
            tipoUnidade="peso"
            unidadeEspecie={especieAtual?.unidadePeso}
          />
        </BlocoGrafico>

        {/* 5 — Peso Total por Categoria */}
        <BlocoGrafico titulo="Peso Total por Categoria">
          <GraficoBarras
            dados={dadosPesoTotalCategoria}
            dataKey="valor"
            nameKey="nome"
            corBase="#f59e0b"
            tipoUnidade="peso"
            unidadeEspecie={especieAtual?.unidadePeso}
          />
        </BlocoGrafico>

      </div>

      {/* INFO ADICIONAL */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
        <p>
          💡 <strong>Dica:</strong> Para ver a lista completa de animais, acesse a aba{' '}
          <strong>"Lista de Animais"</strong> acima.
        </p>
      </div>

    </div>
  );
}