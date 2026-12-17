import GerenciarAgrupamentos from '@/components/rebanho/GerenciarAgrupamentos';

export default async function LotesPage({ params }: { params: Promise<{ especie: string }> }) {
  const { especie } = await params;
  return <GerenciarAgrupamentos tipo="lotes" especie={decodeURIComponent(especie).toUpperCase()} />;
}
