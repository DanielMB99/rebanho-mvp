// ==========================================
// IMPORTAÇÕES
// ==========================================
import FormularioCadastro from './FormularioCadastro';
import { buscarNoServidor } from '@/utils/apiServidor';

// ==========================================
// FUNÇÃO PARA BUSCAR OS DADOS AUXILIARES
// ==========================================
async function getDadosAuxiliares(especieFormatada: string) {
  try {
    // 1. Busca as espécies cadastradas
    const resEspecies = await buscarNoServidor('especies');
    const especies = resEspecies.ok ? await resEspecies.json() : [];
    const especieAtual = especies.find((e: any) => e.id === especieFormatada);

    // 2. Busca as raças FILTRADAS pela espécie atual
    const resRacas = await buscarNoServidor(`racas?especie=${especieFormatada}`);
    const racas = resRacas.ok ? await resRacas.json() : [];

    // 3. Busca as categorias FILTRADAS pela espécie atual
    const resCategorias = await buscarNoServidor(`categorias?especie=${especieFormatada}`);
    const categorias = resCategorias.ok ? await resCategorias.json() : [];

    // 4. Busca os pastos ATIVOS E COMPATÍVEIS com a espécie atual
    const resPastos = await buscarNoServidor(`pastos?status=ATIVO&especie=${especieFormatada}`);
    const pastos = resPastos.ok ? await resPastos.json() : [];

    return {
      racas,
      categorias,
      pastos,
      formularioConfig: especieAtual?.formularioConfig || null,
      registroPadrao: especieAtual?.registroPadrao,
      unidadePeso: especieAtual?.unidadePeso,
      unidadeArea: especieAtual?.unidadeArea,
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

  const { racas, categorias, pastos, formularioConfig, registroPadrao, unidadePeso, unidadeArea } =
    await getDadosAuxiliares(especieFormatada);

  return (
    <FormularioCadastro
      especieNome={especieFormatada}
      especieId={especieFormatada}
      racas={racas}
      categorias={categorias}
      pastos={pastos}
      formularioConfig={formularioConfig}
      registroPadrao={registroPadrao}
      unidadePeso={unidadePeso}
      unidadeArea={unidadeArea}
    />
  );
}