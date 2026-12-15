
'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { usePathname } from 'next/navigation';
import { obterTituloRota } from './titulosRota';

// ==========================================
// TIPOS
// ==========================================
type HeaderProps = {
  nomeFazenda: string;
};

// ==========================================
// COMPONENTE
// ==========================================
export default function Header({ nomeFazenda }: HeaderProps) {
  const pathname = usePathname();
  const { titulo, Icone } = obterTituloRota(pathname);

  return (
    <header className="h-16 bg-white shadow-sm flex items-center justify-between px-8 z-10">
      {/* ESQUERDA: ícone + nome do módulo (igual à sidebar) */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-[#1b4332]/10 flex items-center justify-center">
          <Icone size={18} className="text-[#1b4332]" />
        </div>
        <h2 className="text-lg font-semibold text-gray-700">{titulo}</h2>
      </div>

      {/* DIREITA: nome da fazenda + status */}
      <div className="flex items-center gap-4 text-sm">
        <span className="font-bold text-[#1b4332]">{nomeFazenda}</span>
        <span className="flex items-center gap-2 text-gray-500">
          Fazenda Ativa
          <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
        </span>
      </div>
    </header>
  );
}