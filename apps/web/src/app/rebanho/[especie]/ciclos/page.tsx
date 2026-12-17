import GerenciarAgrupamentos from '@/components/rebanho/GerenciarAgrupamentos';

export default async function CiclosPage({ params }: { params: Promise<{ especie: string }> }) {
  const { especie } = await params;
  return <GerenciarAgrupamentos tipo="ciclos" especie={decodeURIComponent(especie).toUpperCase()} />;
}
