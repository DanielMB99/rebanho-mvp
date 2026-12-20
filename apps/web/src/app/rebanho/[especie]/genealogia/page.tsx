// ==========================================
// PÁGINA DE GENEALOGIA DA ESPÉCIE (Server Component)
// Renderiza o componente cliente com a busca e a árvore genealógica.
// ==========================================
import GenealogiaTela from '@/components/rebanho/GenealogiaTela';

export default async function Genealogia({ params }: { params: Promise<{ especie: string }> }) {
  const { especie } = await params;
  const especieNorm = decodeURIComponent(especie).toUpperCase();
  return <GenealogiaTela especie={especieNorm} />;
}