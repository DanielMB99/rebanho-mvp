// ==========================================
// IMPORTAÇÕES
// ==========================================
import MovimentacaoContainer from './MovimentacaoContainer';
import { API_URL } from '@/utils/api';

// ==========================================
// FUNÇÃO DE BUSCA DE DADOS (EXECUTADA NO SERVIDOR)
// ==========================================
async function getDados(especieFormatada: string) {
  try {
    // 1. Busca os animais da espécie
    const resAnimais = await fetch(`${API_URL}/api/animais?especie=${especieFormatada}`, { cache: 'no-store' });
    const animais = resAnimais.ok ? await resAnimais.json() : [];

    // 2. Busca os pastos ATIVOS que contêm essa espécie
    const resPastos = await fetch(`${API_URL}/api/pastos?status=ATIVO&especie=${especieFormatada}`, { cache: 'no-store' });
    const pastos = resPastos.ok ? await resPastos.json() : [];

    return { animais, pastos };
  } catch (error) {
    console.error("Erro ao buscar dados de movimentação:", error);
    return { animais: [], pastos: [] };
  }
}

// ==========================================
// COMPONENTE PRINCIPAL (SERVER COMPONENT)
// ==========================================
export default async function MovimentacaoPage({ params }: { params: Promise<{ especie: string }> }) {
  // 1. Resgata o parâmetro da URL e converte para maiúsculo
  const { especie } = await params;
  const especieFormatada = especie.toUpperCase();

  // 2. Busca os dados no servidor
  const { animais, pastos } = await getDados(especieFormatada);

  // 3. Renderiza o componente de cliente (o container) passando os dados
  return (
    <MovimentacaoContainer 
      animaisIniciais={animais} 
      pastosIniciais={pastos} 
    />
  );
}