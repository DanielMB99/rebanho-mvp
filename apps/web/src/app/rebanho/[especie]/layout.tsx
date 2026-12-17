// ==========================================
// IMPORTAÇÕES
// ==========================================
import Link from 'next/link';

// ==========================================
// COMPONENTE PRINCIPAL (SERVER COMPONENT)
// ==========================================
export default async function EspecieLayout({ 
  children, 
  params 
}: { 
  children: React.ReactNode;
  params: Promise<{ especie: string }>;
}) {
  // 1. Resgata o parâmetro da URL e converte para maiúsculo
  const { especie } = await params;
  
  // ==========================================
  // RENDERIZAÇÃO DA INTERFACE
  // ==========================================
  return (
    <div className="space-y-4">
      
      {/* BLOCO 1: SUB-ABAS (NÍVEL 3) */}
      <div className="bg-gray-100 border-b border-gray-300 px-4 flex space-x-1 overflow-x-auto">
        
        <Link 
          href={`/rebanho/${especie}`} 
          className="px-4 py-2 text-sm font-medium text-gray-700 rounded-t-md border border-transparent hover:bg-white hover:text-[#1b4332] whitespace-nowrap transition-colors"
        >
          Estatísticas
        </Link>
        
        <Link 
          href={`/rebanho/${especie}/novo`} 
          className="px-4 py-2 text-sm font-medium text-gray-700 rounded-t-md border border-transparent hover:bg-white hover:text-[#1b4332] whitespace-nowrap transition-colors"
        >
          Cadastrar
        </Link>
        
        <Link 
          href={`/rebanho/${especie}/lista`} 
          className="px-4 py-2 text-sm font-medium text-gray-700 rounded-t-md border border-transparent hover:bg-white hover:text-[#1b4332] whitespace-nowrap transition-colors"
        >
          Lista de Animais
        </Link>
        
        <Link 
          href={`/rebanho/${especie}/pastos`} 
          className="px-4 py-2 text-sm font-medium text-gray-700 rounded-t-md border border-transparent hover:bg-white hover:text-[#1b4332] whitespace-nowrap transition-colors"
        >
          Pastos
        </Link>

        <Link 
          href={`/rebanho/${especie}/lotes`} 
          className="px-4 py-2 text-sm font-medium text-gray-700 rounded-t-md border border-transparent hover:bg-white hover:text-[#1b4332] whitespace-nowrap transition-colors"
        >
          Lotes
        </Link>

        <Link 
          href={`/rebanho/${especie}/ciclos`} 
          className="px-4 py-2 text-sm font-medium text-gray-700 rounded-t-md border border-transparent hover:bg-white hover:text-[#1b4332] whitespace-nowrap transition-colors"
        >
          Ciclos
        </Link>

        <Link 
  href={`/rebanho/${especie}/movimentacao`} 
  className="px-4 py-2 text-sm font-medium text-gray-700 rounded-t-md border border-transparent hover:bg-white hover:text-[#1b4332] whitespace-nowrap transition-colors"
>
  Movimentação
</Link>

        <Link 
          href={`/rebanho/${especie}/sanidade`} 
          className="px-4 py-2 text-sm font-medium text-gray-700 rounded-t-md border border-transparent hover:bg-white hover:text-[#1b4332] whitespace-nowrap transition-colors"
        >
          Sanidade
        </Link>
        
        <Link 
          href={`/rebanho/${especie}/genealogia`} 
          className="px-4 py-2 text-sm font-medium text-gray-700 rounded-t-md border border-transparent hover:bg-white hover:text-[#1b4332] whitespace-nowrap transition-colors"
        >
          Genealogia
        </Link>
        
        <Link 
          href={`/rebanho/${especie}/financeiro`} 
          className="px-4 py-2 text-sm font-medium text-gray-700 rounded-t-md border border-transparent hover:bg-white hover:text-[#1b4332] whitespace-nowrap transition-colors"
        >
          Custo & Lucro
        </Link>
      </div>

      {/* BLOCO 2: CONTEÚDO DA PÁGINA ATUAL */}
      <div>
        {children}
      </div>
      
    </div>
  );
}