import GerenciarAgrupamentos from '@/components/rebanho/GerenciarAgrupamentos';

export default async function CiclosPage({ params }: { params: Promise<{ especie: string }> }) {
  const especie = decodeURIComponent((await params).especie).toUpperCase();
  return <GerenciarAgrupamentos tipo="ciclos" especie={especie} />;
}