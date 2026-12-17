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
    // ------------------------------------------
    // 1) Espécies (formularioConfig, unidades e ícone)
    // ------------------------------------------
    const resEspecies = await fetch('http://127.0.0.1:3333/api/especies', { cache: 'no-store' });
    const especies = resEspecies.ok ? await resEspecies.json() : [];
    const especieAtual = especies.find((e: any) => e.id === especieFormatada);

    // ------------------------------------------
    // 2) Raças filtradas pela espécie
    // ------------------------------------------
    const resRacas = await fetch(
      `http://127.0.0.1:3333/api/racas?especie=${especieFormatada}`,
      { cache: 'no-store' }
    );
    const racas = resRacas.ok ? await resRacas.json() : [];

    // ------------------------------------------
    // 3) Categorias filtradas pela espécie
    // ------------------------------------------
    const resCategorias = await fetch(
      `http://127.0.0.1:3333/api/categorias?especie=${especieFormatada}`,
      { cache: 'no-store' }
    );
    const categorias = resCategorias.ok ? await resCategorias.json() : [];

    // ------------------------------------------
    // 4) Pastos ATIVOS e compatíveis com a espécie
    // ------------------------------------------
    const resPastos = await fetch(
      `http://127.0.0.1:3333/api/pastos?status=ATIVO&especie=${especieFormatada}`,
      { cache: 'no-store' }
    );
    const pastos = resPastos.ok ? await resPastos.json() : [];

    // ------------------------------------------
    // 5) Retorno consolidado
    // ------------------------------------------
    return {
      racas,
      categorias,
      pastos,
      formularioConfig: especieAtual?.formularioConfig || null,
      unidadePeso: especieAtual?.unidadePeso || null,
      unidadeArea: especieAtual?.unidadeArea || null,
      iconeEspecie: especieAtual?.icone || null,
    };
  } catch {
    return {
      racas: [],
      categorias: [],
      pastos: [],
      formularioConfig: null,
      unidadePeso: null,
      unidadeArea: null,
      iconeEspecie: null,
    };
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
  // Parâmetros da rota
  const { especie, id } = await params;
  const especieFormatada = especie.toUpperCase();

  // Busca o animal (404 se não existir)
  const animal = await getAnimal(id);
  if (!animal) notFound();

  // Busca os dados auxiliares da espécie
  const {
    racas,
    categorias,
    pastos,
    formularioConfig,
    unidadePeso,
    unidadeArea,
    iconeEspecie,
  } = await getDadosAuxiliares(especieFormatada);

  // Renderiza o card de detalhes (componente client)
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
      iconeEspecie={iconeEspecie}
    />
  );
}