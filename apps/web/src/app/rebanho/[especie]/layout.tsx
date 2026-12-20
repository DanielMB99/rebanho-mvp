'use client';

// ==========================================
// LAYOUT DA ESPÉCIE — ABAS INTERNAS COM CARROSSEL
// Substitui a barra de rolagem horizontal por setas (igual às abas de
// espécies), mantendo o fundo branco e destacando a aba ativa.
// ==========================================
import { use, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';

type Aba = { href: string; label: string };

export default function EspecieLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ especie: string }>;
}) {
  // No client, params é uma Promise; use() resolve sem await
  const { especie } = use(params);
  const especieNorm = decodeURIComponent(especie).toUpperCase();
  const pathname = usePathname();

  const trilhoRef = useRef<HTMLDivElement>(null);
  const [podeEsq, setPodeEsq] = useState(false);
  const [podeDir, setPodeDir] = useState(false);

  // Abas (mesmas rotas de antes)
  const abas: Aba[] = [
    { href: `/rebanho/${especie}`, label: 'Estatísticas' },
    { href: `/rebanho/${especie}/novo`, label: 'Cadastrar' },
    { href: `/rebanho/${especie}/lista`, label: 'Lista' },
    { href: `/rebanho/${especie}/pastos`, label: 'Pastos' },
    { href: `/rebanho/${especie}/lotes`, label: 'Lotes' },
    { href: `/rebanho/${especie}/ciclos`, label: 'Ciclos' },
    { href: `/rebanho/${especie}/movimentacao`, label: 'Movimentação' },
    { href: `/rebanho/${especie}/sanidade`, label: 'Sanidade' },
    { href: `/rebanho/${especie}/genealogia`, label: 'Genealogia' },
    { href: `/rebanho/${especie}/financeiro`, label: 'Custo & Lucro' },
  ];

  // Atualiza o estado das setas conforme o scroll do trilho
  const atualizarSetas = () => {
    const el = trilhoRef.current;
    if (!el) return;
    setPodeEsq(el.scrollLeft > 0);
    setPodeDir(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  };

  useEffect(() => {
    atualizarSetas();
    const el = trilhoRef.current;
    if (!el) return;
    el.addEventListener('scroll', atualizarSetas);
    window.addEventListener('resize', atualizarSetas);
    return () => {
      el.removeEventListener('scroll', atualizarSetas);
      window.removeEventListener('resize', atualizarSetas);
    };
  }, []);

  const rolar = (dir: number) => {
    const el = trilhoRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 220, behavior: 'smooth' });
  };

  // Considera ativa:
  // - a aba raiz (/rebanho/ESPECIE) só quando o pathname for exatamente ela
  // - as demais quando o pathname é igual ou começa com href + '/'
  const ativa = (href: string) => {
    const ehRaiz = href === `/rebanho/${especie}`;
    if (ehRaiz) return pathname === href;
    if (pathname === href) return true;
    return pathname.startsWith(href + '/');
  };

  return (
    <div className="space-y-4">
      {/* BARRA DE ABAS COM SETAS */}
      <div className="bg-white border-b border-gray-200 px-2 flex items-center gap-1">
        {/* Seta esquerda */}
        <button
          type="button"
          onClick={() => rolar(-1)}
          disabled={!podeEsq}
          className="p-1 rounded-full text-[#1b4332] hover:bg-gray-100 disabled:opacity-30 disabled:cursor-default"
          title="Rolar abas para a esquerda"
        >
          <ChevronLeft size={18} />
        </button>

        {/* Trilho das abas (sem barra de rolagem visível) */}
        <div
          ref={trilhoRef}
          className="flex-1 flex gap-1 overflow-x-auto scroll-smooth"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {abas.map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className={`px-4 py-2 text-sm font-medium rounded-t-md whitespace-nowrap transition-colors ${
                ativa(a.href)
                  ? 'bg-white text-[#1b4332] font-bold border-b-2 border-[#1b4332]'
                  : 'text-gray-700 hover:bg-white hover:text-[#1b4332]'
              }`}
            >
              {a.label}
            </Link>
          ))}
        </div>

        {/* Seta direita */}
        <button
          type="button"
          onClick={() => rolar(1)}
          disabled={!podeDir}
          className="p-1 rounded-full text-[#1b4332] hover:bg-gray-100 disabled:opacity-30 disabled:cursor-default"
          title="Rolar abas para a direita"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Conteúdo da página atual */}
      <div>{children}</div>
    </div>
  );
}