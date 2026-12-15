// ==========================================
// IMPORTAÇÕES
// ==========================================
import { notFound } from 'next/navigation';
import DetalhesAnimal from './DetalhesAnimal';

// ==========================================
// BUSCA DOS DADOS AUXILIARES
// ==========================================
async function getDadosAuxiliares(especieFormatada: string) {
  try {
    const resEspecies = await fetch('http://127.0.0.1:3333/api/especies', { cache: 'no-store' });
    const especies = resEspecies.ok ? await resEspecies.json() : [];
    const especieAtual = especies.find((e: any) => e.id === especieFormatada);

    const resRacas = await fetch(
      `http://127.0.0.1:3333/api/racas?especie=${especieFormatada}`,
      { cache: 'no-store' }
    );
    const racas = resRacas.ok ? await resRacas.json() : [];

    const resCategorias = await fetch(
      `http://127.0.0.1:3333/api/categorias?especie=${especieFormatada}`,
      { cache: 'no-store' }
    );
    const categorias = resCategorias.ok ? await resCategorias.json() : [];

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
// BUSCA DO ANIMAL
// ==========================================
async function getAnimal(id: string) {
  try {
    const res = await fetch(`http://127.0.0.1:3333/api/animais/${id}`, { cache: 'no-store' });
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

  const { racas, categorias, pastos, formularioConfig } =
    await getDadosAuxiliares(especieFormatada);

  return (
    <DetalhesAnimal
      animal={animal}
      especieNome={especieFormatada}
      racas={racas}
      categorias={categorias}
      pastos={pastos}
      formularioConfig={formularioConfig}
    />
  );
}