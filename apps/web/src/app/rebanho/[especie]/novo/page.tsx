import FormularioCadastro from './FormularioCadastro';

async function getDadosAuxiliares() {
  try {
    const resEspecies = await fetch('http://127.0.0.1:3333/api/especies', { cache: 'no-store' });
    const especies = resEspecies.ok ? await resEspecies.json() : [];

    const resRacas = await fetch('http://127.0.0.1:3333/api/racas', { cache: 'no-store' });
    const racas = resRacas.ok ? await resRacas.json() : [];

    const resCategorias = await fetch('http://127.0.0.1:3333/api/categorias', { cache: 'no-store' });
    const categorias = resCategorias.ok ? await resCategorias.json() : [];

    const resPastos = await fetch('http://127.0.0.1:3333/api/pastos?status=ATIVO', { cache: 'no-store' });
    const pastos = resPastos.ok ? await resPastos.json() : [];

    return { especies, racas, categorias, pastos };
  } catch (error) {
    return { especies: [], racas: [], categorias: [], pastos: [] };
  }
}

export default async function NovoAnimal({ params }: { params: Promise<{ especie: string }> }) {
  const { especie } = await params;
  const especieFormatada = especie.toUpperCase();

  const { racas, categorias, pastos } = await getDadosAuxiliares();

  return (
    <FormularioCadastro 
      especieNome={especieFormatada}
      especieId={especieFormatada} 
      racas={racas}
      categorias={categorias}
      pastos={pastos}
    />
  );
}