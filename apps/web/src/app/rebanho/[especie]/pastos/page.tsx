// ==========================================
// IMPORTAÇÕES
// ==========================================
import FormularioPastos from './FormularioPastos';

// ==========================================
// FUNÇÃO DE BUSCA DE DADOS (EXECUTADA NO SERVIDOR)
// ==========================================
// Esta função roda no servidor Next.js, então não sofre bloqueios de CORS
// e nem problemas de rede que acontecem no navegador.
async function getDados() {
  try {
    // 1. Busca a lista de pastos cadastrados
    const resPastos = await fetch('http://127.0.0.1:3333/api/pastos', { cache: 'no-store' });
    const pastos = resPastos.ok ? await resPastos.json() : [];

    // 2. Busca a lista de espécies (Bovinos, Suínos, etc.) para preencher os checkboxes
    const resEspecies = await fetch('http://127.0.0.1:3333/api/especies', { cache: 'no-store' });
    const especies = resEspecies.ok ? await resEspecies.json() : [];

    return { pastos, especies };
  } catch (error) {
    // Em caso de falha de conexão com a API, retorna listas vazias para não quebrar a tela
    console.error("Erro ao buscar dados de pastos:", error);
    return { pastos: [], especies: [] };
  }
}

// ==========================================
// COMPONENTE PRINCIPAL (SERVER COMPONENT)
// ==========================================
export default async function PastosPage({ params }: { params: Promise<{ especie: string }> }) {
  // 1. Resgata o parâmetro da URL (ex: /rebanho/bovino/pastos -> especie = 'bovino')
  const { especie } = await params;

  // 2. Busca os dados no servidor
  const { pastos, especies } = await getDados();

  // 3. Renderiza o componente de cliente (o formulário visual) passando os dados como props
  return (
    <FormularioPastos 
      pastosIniciais={pastos} 
      especies={especies} 
      especieAtual={especie.toUpperCase()} 
    />
  );
}