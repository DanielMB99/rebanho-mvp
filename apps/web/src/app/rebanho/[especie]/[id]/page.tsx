// ==========================================
// IMPORTAÇÕES
// ==========================================
import { notFound } from 'next/navigation';
import DetalhesAnimal from './DetalhesAnimal';
import { buscarNoServidor } from '@/utils/apiServidor';

// ==========================================
// BUSCA DOS DADOS AUXILIARES
// ==========================================
async function getDadosAuxiliares(especieFormatada: string) {
  try {
    const resEspecies = await buscarNoServidor('especies');
    const especies = resEspecies.ok ? await resEspecies.json() : [];
    const especieAtual = especies.find((e: any) => e.id === especieFormatada);

    const resRacas = await buscarNoServidor(`racas?especie=${especieFormatada}`);
    const racas = resRacas.ok ? await resRacas.json() : [];

    const resCategorias = await buscarNoServidor(`categorias?especie=${especieFormatada}`);
    const categorias = resCategorias.ok ? await resCategorias.json() : [];

    const resPastos = await buscarNoServidor(`pastos?status=ATIVO&especie=${especieFormatada}`);
    const pastos = resPastos.ok ? await resPastos.json() : [];

    return {
      racas,
      categorias,
      pastos,
      formularioConfig: especieAtual?.formularioConfig || null,
      unidadePeso: especieAtual?.unidadePeso,
      unidadeArea: especieAtual?.unidadeArea,
    };
  } catch {
    return { racas: [], categorias: [], pastos: [], formularioConfig: null };
  }
}

// ==========================================
// BUSCA DO ANIMAL
// ==========================================
async function getAnimal(id: string) {
  try {
    const res = await buscarNoServidor(`animais/${id}`);
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

// ==========================================
// COMPONENTE PRINCIPAL (SERVER COMPONENT)
// ==========================================
export default async function AnimalPage({
  params,
}: {
  params: Promise<{ especie: string; id: string }>;
}) {
  const { especie, id } = await params;
  const especieFormatada = especie.toUpperCase();

  const animal = await getAnimal(id);
  if (!animal) notFound();

  const { racas, categorias, pastos, formularioConfig, unidadePeso, unidadeArea } =
    await getDadosAuxiliares(especieFormatada);

  return (
    <DetalhesAnimal
      animal={animal}
      especieNome={especieFormatada}
      racas={racas}
      categorias={categorias}
      pastos={pastos}
      formularioConfig={formularioConfig}
      unidadePeso={unidadePeso}
      unidadeArea={unidadeArea}
    />
  );
}