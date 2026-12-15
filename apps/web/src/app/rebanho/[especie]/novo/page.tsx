// ==========================================
// IMPORTAÇÕES
// ==========================================
import FormularioCadastro from './FormularioCadastro';

// ==========================================
// FUNÇÃO PARA BUSCAR OS DADOS AUXILIARES
// ==========================================
async function getDadosAuxiliares(especieFormatada: string) {
  try {
    // 1. Busca as espécies cadastradas
    const resEspecies = await fetch('http://127.0.0.1:3333/api/especies', { cache: 'no-store' });
    const especies = resEspecies.ok ? await resEspecies.json() : [];
    const especieAtual = especies.find((e: any) => e.id === especieFormatada);

    // 2. Busca as raças FILTRADAS pela espécie atual
    const resRacas = await fetch(
      `http://127.0.0.1:3333/api/racas?especie=${especieFormatada}`,
      { cache: 'no-store' }
    );
    const racas = resRacas.ok ? await resRacas.json() : [];

    // 3. Busca as categorias FILTRADAS pela espécie atual
    const resCategorias = await fetch(
      `http://127.0.0.1:3333/api/categorias?especie=${especieFormatada}`,
      { cache: 'no-store' }
    );
    const categorias = resCategorias.ok ? await resCategorias.json() : [];

    // 4. Busca os pastos ATIVOS E COMPATÍVEIS com a espécie atual
    const resPastos = await fetch(
      `http://127.0.0.1:3333/api/pastos?status=ATIVO&especie=${especieFormatada}`,
      { cache: 'no-store' }
    );
    const pastos = resPastos.ok ? await resPastos.json() : [];

    return {
      racas,
      categorias,
      pastos,
      formularioConfig: especieAtual?.formularioConfig || null,
    };
  } catch {
    return { racas: [], categorias: [], pastos: [], formularioConfig: null };
  }
}

// ==========================================
// COMPONENTE PRINCIPAL (SERVER COMPONENT)
// ==========================================
export default async function NovoAnimal({
  params,
}: {
  params: Promise<{ especie: string }>;
}) {
  const { especie } = await params;
  const especieFormatada = especie.toUpperCase();

  const { racas, categorias, pastos, formularioConfig } =
    await getDadosAuxiliares(especieFormatada);

  return (
    <FormularioCadastro
      especieNome={especieFormatada}
      especieId={especieFormatada}
      racas={racas}
      categorias={categorias}
      pastos={pastos}
      formularioConfig={formularioConfig}
    />
  );
}