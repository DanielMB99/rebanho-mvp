'use client';

// ==========================================
// CARDS DE RESUMO DA SANIDADE
// Segue o padrão visual da tela de Estatísticas do rebanho:
// borda lateral colorida, ícone em círculo suave, rótulo cinza, valor grande.
// ==========================================
import { Syringe, CalendarClock, AlertTriangle, ShieldCheck } from 'lucide-react';

// TIPOS
type Props = {
  total: number;
  atrasadas: number;
  carenciaAtiva: number;
  alerta: number;
};

export default function CardsResumoSanidade({
  total,
  atrasadas,
  carenciaAtiva,
  alerta,
}: Props) {
  // VISUAL: configuração dos 4 cards (rótulo, valor, descrição, ícone e cores)
  const resumo = [
    {
      nome: 'Aplicações registradas',
      valor: total,
      descricao: 'Total no período',
      icone: Syringe,
      corBorda: 'border-l-blue-500',
      corIconeBg: 'bg-blue-50',
      corIcone: 'text-blue-600',
    },
    {
      nome: 'Próximas doses atrasadas',
      valor: atrasadas,
      descricao: 'Precisam de reagendamento',
      icone: CalendarClock,
      corBorda: 'border-l-orange-500',
      corIconeBg: 'bg-orange-50',
      corIcone: 'text-orange-600',
    },
    {
      nome: 'Em carência hoje',
      valor: carenciaAtiva,
      descricao: 'Não podem ser vendidos',
      icone: AlertTriangle,
      corBorda: 'border-l-red-500',
      corIconeBg: 'bg-red-50',
      corIcone: 'text-red-600',
    },
    {
      nome: 'Precisam de atenção',
      valor: alerta,
      descricao: 'Carência ou dose atrasada',
      icone: ShieldCheck,
      corBorda: 'border-l-green-500',
      corIconeBg: 'bg-green-50',
      corIcone: 'text-green-600',
    },
  ];

  return (
    // VISUAL: grade responsiva (1 col em mobile, 2 em tablet, 4 em desktop)
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {resumo.map((r) => {
        const Icone = r.icone;
        return (
          // VISUAL: card branco arredondado, sombra suave, borda lateral colorida à esquerda
          <div
            key={r.nome}
            className={`bg-white p-4 rounded-2xl shadow-sm border border-gray-100 border-l-4 ${r.corBorda} flex items-center gap-3`}
          >
            {/* VISUAL: círculo do ícone (40x40, fundo suave, ícone colorido) */}
            <div className={`w-10 h-10 rounded-full ${r.corIconeBg} flex items-center justify-center shrink-0`}>
              <Icone size={20} className={r.corIcone} />
            </div>

            <div className="min-w-0">
              {/* VISUAL: rótulo (pequeno, cinza médio) */}
              <p className="text-xs text-gray-600 font-medium truncate">{r.nome}</p>
              {/* VISUAL: valor (grande, negrito, cinza escuro) */}
              <p className="text-2xl font-bold text-gray-900 leading-tight">{r.valor}</p>
              {/* VISUAL: descrição (10px, cinza claro) */}
              <p className="text-[10px] text-gray-500 truncate">{r.descricao}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}