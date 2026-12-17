// ==========================================
// IMPORTAÇÕES
// ==========================================

import ListaPastos from './ListaPastos';
import { API_URL } from '@/utils/api';


// ==========================================
// FUNÇÃO DE BUSCA DE DADOS (EXECUTADA NO SERVIDOR)
// ==========================================
async function getDados(especieFormatada: string) {
  try {
    // 1. Busca a lista de pastos FILTRADA pela espécie atual
    const resPastos = await fetch(`${API_URL}/api/pastos?especie=${especieFormatada}`, { cache: 'no-store' });
    const pastos = resPastos.ok ? await resPastos.json() : [];

    // 2. Busca a lista de espécies (para preencher os checkboxes do formulário)
    const resEspecies = await fetch(`${API_URL}/api/especies`, { cache: 'no-store' });
    const especies = resEspecies.ok ? await resEspecies.json() : [];

    return { pastos, especies };
  } catch (error) {
    console.error("Erro ao buscar dados de pastos:", error);
    return { pastos: [], especies: [] };
  }
}

// ==========================================
// COMPONENTE PRINCIPAL (SERVER COMPONENT)
// ==========================================
export default async function PastosPage({ params }: { params: Promise<{ especie: string }> }) {
  // 1. Resgata o parâmetro da URL e converte para maiúsculo
  const { especie } = await params;
  const especieFormatada = especie.toUpperCase();

  // 2. Busca os dados no servidor já filtrados pela espécie
  const { pastos, especies } = await getDados(especieFormatada);

  // 3. Renderiza o componente de cliente passando os dados
  return (
    <ListaPastos 
      pastosIniciais={pastos} 
      especies={especies} 
      especieAtual={especieFormatada} 
    />
  );
}