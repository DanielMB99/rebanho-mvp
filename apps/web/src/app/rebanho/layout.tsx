import Link from 'next/link';

async function getEspecies() {
  try {
    const res = await fetch('http://127.0.0.1:3333/api/especies', { cache: 'no-store' });
    if (!res.ok) return [];
    return res.json();
  } catch (error) {
    return [];
  }
}

export default async function RebanhoLayout({ children }: { children: React.ReactNode }) {
  const especies = await getEspecies();

  return (
    <div className="space-y-4">
      {/* Cabeçalho do Módulo */}
      <div className="bg-white p-4 rounded-t-lg shadow-sm border border-gray-200 border-b-0 flex justify-between items-center">
        <h1 className="text-xl font-bold text-gray-800">Módulo de Gestão Avançada: Rebanho / Plantel</h1>
        <Link href="/rebanho/configuracoes" className="text-sm text-gray-500 hover:text-[#1b4332] flex items-center gap-1">
          ⚙️ Configurações
        </Link>
      </div>

      {/* Abas Principais (Nível 2) */}
      <div className="bg-[#2d6a4f] px-4 flex space-x-1 border-b border-[#1b4332]">
        <Link href="/rebanho" className="px-6 py-2 text-sm font-medium text-white hover:bg-[#1b4332] rounded-t-md transition-colors">
          Visão Geral
        </Link>
        
        {/* Abas dinâmicas vindas da API */}
        {especies.map((esp: any) => (
          <Link 
            key={esp.id} 
            href={`/rebanho/${esp.nome.toLowerCase()}`} 
            className="px-6 py-2 text-sm font-medium text-white hover:bg-[#1b4332] rounded-t-md transition-colors"
          >
            {esp.nome.charAt(0) + esp.nome.slice(1).toLowerCase()}s
          </Link>
        ))}

        {/* Botão Novo */}
        <Link href="/rebanho/configuracoes" className="px-4 py-2 text-sm font-medium text-green-200 hover:text-white hover:bg-[#1b4332] rounded-t-md transition-colors">
          + Nova Espécie
        </Link>
      </div>

      {/* Conteúdo da Página */}
      <div className="bg-gray-50 min-h-[60vh]">
        {children}
      </div>
    </div>
  );
}