'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { API_URL } from '@/utils/api';
import { nomeNoPlural } from '@/utils/especies';

// ==========================================
// COMPONENTE PRINCIPAL (LAYOUT DO REBANHO)
// ==========================================
export default function RebanhoLayout({ children }: { children: React.ReactNode }) {
  const [especies, setEspecies] = useState<any[]>([]);
  const pathname = usePathname();

  const abasRef = useRef<HTMLDivElement>(null);
  const [podeRolarEsquerda, setPodeRolarEsquerda] = useState(false);
  const [podeRolarDireita, setPodeRolarDireita] = useState(false);

  // ==========================================
  // BUSCA AS ESPÉCIES (ordenadas por ordem)
  // ==========================================
  useEffect(() => {
    const carregarEspecies = async () => {
      try {
        const res = await fetch(`${API_URL}/api/especies`, { cache: 'no-store' });
        if (res.ok) {
          const lista = await res.json();
          lista.sort(
            (a: any, b: any) => (a.ordem || 0) - (b.ordem || 0) || a.nome.localeCompare(b.nome)
          );
          setEspecies(lista);
        }
      } catch (error) {
        console.error('Erro ao carregar espécies:', error);
      }
    };
    carregarEspecies();
  }, []);

  // ==========================================
  // ATUALIZA ESTADO DAS SETAS
  // ==========================================
  const atualizarSetas = () => {
    const el = abasRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setPodeRolarEsquerda(el.scrollLeft > 1);
    setPodeRolarDireita(el.scrollLeft < maxScroll - 1);
  };

  useEffect(() => {
    // Recalcula algumas vezes para pegar o momento em que as abas já renderizaram
    atualizarSetas();
    const t1 = setTimeout(atualizarSetas, 50);
    const t2 = setTimeout(atualizarSetas, 250);
    const t3 = setTimeout(atualizarSetas, 800);

    const el = abasRef.current;
    if (!el) return;

    el.addEventListener('scroll', atualizarSetas);
    window.addEventListener('resize', atualizarSetas);

    const ro = new ResizeObserver(() => atualizarSetas());
    ro.observe(el);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      el.removeEventListener('scroll', atualizarSetas);
      window.removeEventListener('resize', atualizarSetas);
      ro.disconnect();
    };
  }, [especies]);

  // ==========================================
  // ROLAGEM COM AS SETAS
  // ==========================================
  const rolar = (direcao: 'esquerda' | 'direita') => {
    const el = abasRef.current;
    if (!el) return;

    const passo = Math.max(200, Math.floor(el.clientWidth * 0.6));
    const destino =
      direcao === 'esquerda'
        ? Math.max(el.scrollLeft - passo, 0)
        : Math.min(el.scrollLeft + passo, el.scrollWidth - el.clientWidth);

    el.scrollTo({ left: destino, behavior: 'smooth' });

    // Recalcula logo depois (o scroll suave termina depois)
    setTimeout(atualizarSetas, 300);
  };

  // ==========================================
  // ABA ATIVA
  // ==========================================
  const isActive = (href: string) => {
    if (href === '/rebanho') return pathname === '/rebanho';
    return pathname === href || pathname.startsWith(href + '/');
  };

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================
  return (
    <div className="space-y-4">

      {/* BARRA DE ABAS — modernizada */}
      <div className="bg-gradient-to-r from-[#1b4332] to-[#2d6a4f] rounded-xl shadow-md flex items-center gap-1.5 px-2 py-1.5">

        {/* SETA ESQUERDA */}
        <button
          type="button"
          onClick={() => rolar('esquerda')}
          disabled={!podeRolarEsquerda}
          className={`shrink-0 h-9 w-8 rounded-full flex items-center justify-center shadow transition-all ${
            podeRolarEsquerda
              ? 'bg-white/20 text-white hover:bg-white/30 active:scale-95'
              : 'bg-white/10 text-white/40 cursor-default'
          }`}
          aria-label="Rolar abas para a esquerda"
          title="Rolar para a esquerda"
        >
          <ChevronLeft size={18} />
        </button>

        {/* ÁREA ROLÁVEL DAS ABAS */}
        <div
          ref={abasRef}
          className="flex-1 min-w-0 flex items-center gap-1 overflow-x-auto scroll-smooth"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {/* Visão Geral */}
          <Link
            href="/rebanho"
            className={`px-5 py-2 text-sm font-semibold rounded-lg whitespace-nowrap transition-all ${
              isActive('/rebanho')
                ? 'bg-white text-[#1b4332] shadow'
                : 'text-white/90 hover:bg-white/15 hover:text-white'
            }`}
          >
            Visão Geral
          </Link>

          {/* Abas das espécies */}
          {especies.map((esp: any) => {
            const href = `/rebanho/${esp.nome.toLowerCase()}`;
            const ativa = isActive(href);
            return (
              <Link
                key={esp.id}
                href={href}
                className={`px-5 py-2 text-sm font-semibold rounded-lg whitespace-nowrap transition-all ${
                  ativa
                    ? 'bg-white text-[#1b4332] shadow'
                    : 'text-white/90 hover:bg-white/15 hover:text-white'
                }`}
              >
                {nomeNoPlural(esp.nome)}
              </Link>
            );
          })}
        </div>

        {/* SETA DIREITA (antes do botão Nova Espécie) */}
        <button
          type="button"
          onClick={() => rolar('direita')}
          disabled={!podeRolarDireita}
          className={`shrink-0 h-9 w-8 rounded-full flex items-center justify-center shadow transition-all ${
            podeRolarDireita
              ? 'bg-white/20 text-white hover:bg-white/30 active:scale-95'
              : 'bg-white/10 text-white/40 cursor-default'
          }`}
          aria-label="Rolar abas para a direita"
          title="Rolar para a direita"
        >
          <ChevronRight size={18} />
        </button>

        {/* BOTÃO NOVA ESPÉCIE */}
        <Link
          href="/configuracoes/animais"
          className="shrink-0 ml-1 px-4 py-2 text-xs font-bold bg-green-200 text-[#1b4332] hover:bg-white rounded-full transition-colors flex items-center gap-1 whitespace-nowrap shadow"
        >
          <Plus size={14} /> Nova Espécie
        </Link>

      </div>

      {/* CONTEÚDO */}
      <div className="bg-gray-50 min-h-[60vh]">
        {children}
      </div>

    </div>
  );
}