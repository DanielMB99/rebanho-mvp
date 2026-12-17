// ==========================================
// IMPORTAÇÕES
// ==========================================
import CardsEstatisticasEspecie from '../../../components/rebanho/CardsEstatisticasEspecie';
import BlocoGrafico from '../../../components/rebanho/BlocoGrafico';
import GraficoBarras from '../../../components/graficos/GraficoBarras';
import GraficoDonut from '../../../components/graficos/GraficoDonut';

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
    const res = await fetch(
      `http://127.0.0.1:3333/api/dashboard/estatisticas/${especie.toUpperCase()}`,
      { cache: 'no-store' }
    );
    if (!res.ok) return padrao;
    const data = await res.json();
    return { ...padrao, ...data };
  } catch {
    return padrao;
  }
}

// Busca unidade de peso/área da espécie
async function getUnidadesEspecie(especie: string) {
  try {
    const res = await fetch('http://127.0.0.1:3333/api/especies', { cache: 'no-store' });
    if (!res.ok) return { unidadePeso: null, unidadeArea: null };
    const lista = await res.json();
    const esp = lista.find((e: any) => e.id === especie.toUpperCase());
    return {
      unidadePeso: esp?.unidadePeso || null,
      unidadeArea: esp?.unidadeArea || null,
    };
  } catch {
    return { unidadePeso: null, unidadeArea: null };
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

  const [dados, unidades] = await Promise.all([
    getEstatisticas(especieFormatada),
    getUnidadesEspecie(especieFormatada),
  ]);

  // ------------------------------------------
  // DADOS DERIVADOS PARA OS 6 GRÁFICOS
  // ------------------------------------------

  const dadosCategorias = (dados.categorias || [])
    .map((c: any) => ({
      nome: c.nome || c.categoriaId || 'SEM CATEGORIA',
      valor: Number(c.quantidade) || 0,
    }))
    .filter((c: any) => c.valor > 0)
    .sort((a: any, b: any) => b.valor - a.valor);

  const dadosPesoMedioCategoria = (dados.categorias || [])
    .map((c: any) => ({
      nome: c.nome || c.categoriaId || 'SEM CATEGORIA',
      valor: Number(c.pesoMedio) || 0,
    }))
    .filter((c: any) => c.valor > 0)
    .sort((a: any, b: any) => b.valor - a.valor);

  const dadosPesoTotalCategoria = (dados.categorias || [])
    .map((c: any) => ({
      nome: c.nome || c.categoriaId || 'SEM CATEGORIA',
      valor: Number(c.pesoTotal) || 0,
    }))
    .filter((c: any) => c.valor > 0)
    .sort((a: any, b: any) => b.valor - a.valor);

  const dadosStatus = (dados.statusSanitario || [])
    .map((s: any) => ({
      nome: s.status || 'SEM STATUS',
      valor: Number(s.quantidade) || 0,
    }))
    .filter((s: any) => s.valor > 0);

  const dadosSituacaoOperacional = dadosStatus;

  const dadosStatusOperacional = [
    { nome: 'Ativos', valor: dados.animaisAtivos || 0 },
    { nome: 'Bloqueados', valor: dados.animaisBloqueados || 0 },
    { nome: 'Inativos', valor: dados.animaisInativos || 0 },
  ].filter((d) => d.valor > 0);

  const totalStatusOperacional = dadosStatusOperacional.reduce((acc, d) => acc + d.valor, 0);

  return (
    <div className="p-6 space-y-6">

      {/* CABEÇALHO */}
      <div>
        <h2 className="text-2xl font-bold text-[#1b4332]">Estatísticas de {especieFormatada}S</h2>
        <p className="text-sm text-gray-500">
          Visão geral do rebanho de {especieFormatada.toLowerCase()}s.
        </p>
      </div>

      {/* CARDS */}
      <CardsEstatisticasEspecie
        dados={dados}
        unidadePeso={unidades.unidadePeso}
        unidadeArea={unidades.unidadeArea}
      />

      {/* GRÁFICOS (6) */}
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

        {/* 2 — Status Sanitário */}
        <BlocoGrafico titulo="Status Sanitário da Espécie">
          <GraficoDonut
            dados={dadosStatus}
            dataKey="valor"
            nameKey="nome"
            tituloCentro={`${dados.totalAnimais} animais`}
            tipoUnidade="numero"
          />
        </BlocoGrafico>

        {/* 3 — Situação Operacional */}
        <BlocoGrafico titulo="Situação Operacional">
          <GraficoBarras
            dados={dadosSituacaoOperacional}
            dataKey="valor"
            nameKey="nome"
            corBase="#2563eb"
            tipoUnidade="numero"
          />
        </BlocoGrafico>

        {/* 4 — Ativos x Bloqueados x Inativos */}
        <BlocoGrafico titulo="Ativos × Bloqueados × Inativos">
          <GraficoDonut
            dados={dadosStatusOperacional}
            dataKey="valor"
            nameKey="nome"
            tituloCentro={`${totalStatusOperacional} animais`}
            tipoUnidade="numero"
          />
        </BlocoGrafico>

        {/* 5 — Peso Médio por Categoria (usa unidade da espécie) */}
        <BlocoGrafico titulo="Peso Médio por Categoria">
          <GraficoBarras
            dados={dadosPesoMedioCategoria}
            dataKey="valor"
            nameKey="nome"
            corBase="#8b5cf6"
            tipoUnidade="peso"
            unidadeEspecie={unidades.unidadePeso}
          />
        </BlocoGrafico>

        {/* 6 — Peso Total por Categoria (usa unidade da espécie) */}
        <BlocoGrafico titulo="Peso Total por Categoria">
          <GraficoBarras
            dados={dadosPesoTotalCategoria}
            dataKey="valor"
            nameKey="nome"
            corBase="#f59e0b"
            tipoUnidade="peso"
            unidadeEspecie={unidades.unidadePeso}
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