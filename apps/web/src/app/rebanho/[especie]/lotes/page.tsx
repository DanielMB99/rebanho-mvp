// ==========================================
// PÁGINA DE LOTES DA ESPÉCIE (Server Component)
// Renderiza o GerenciarAgrupamentos com tipo="lotes".
// ==========================================
import GerenciarAgrupamentos from '@/components/rebanho/GerenciarAgrupamentos';

export default async function LotesPage({ params }: { params: Promise<{ especie: string }> }) {
  const especie = decodeURIComponent((await params).especie).toUpperCase();
  return <GerenciarAgrupamentos tipo="lotes" especie={especie} />;
}