'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { Warehouse } from 'lucide-react';
import { ColunaId } from './colunasPastos';
import { corFinalidade, labelFinalidade, corStatus } from './helpersPastos';

// ==========================================
// RENDER DE CÉLULA POR COLUNA
// ==========================================
export function renderCelulaPasto(
  p: any,
  coluna: ColunaId,
  formatarAreaEspecie: (areaHa: number | null | undefined, unidadeEspecie?: string | null) => string,
  unidadeAreaEspecie: string | null
) {
  switch (coluna) {
    case 'nome':
      return (
        <span className="flex items-center gap-2">
          <Warehouse size={16} className="text-[#2d6a4f]" />
          <span className="font-bold text-gray-900">{p.nome}</span>
        </span>
      );
    case 'finalidade':
      return (
        <span className={`px-2 py-1 rounded-full text-xs font-bold border ${corFinalidade(p.finalidade)}`}>
          {labelFinalidade(p.finalidade)}
        </span>
      );
    case 'situacao':
      return <span className="text-xs font-medium text-gray-700">{p.situacao}</span>;
    case 'status':
      return (
        <span className={`px-2 py-1 rounded-full text-xs font-bold border ${corStatus(p.status)}`}>
          {p.status}
        </span>
      );
    case 'especies':
      return (
        <span className="text-xs text-gray-700">
          {(p.especies || []).map((e: any) => e.nome).join(', ') || '-'}
        </span>
      );
    case 'tipo':
      return <span className="text-xs font-semibold text-gray-600">{p.tipo}</span>;
    case 'area':
      return (
        <span className="text-sm text-gray-900">
          {formatarAreaEspecie(p.hectares, unidadeAreaEspecie)}
        </span>
      );
    case 'animais':
      return (
        <span className="font-bold text-gray-900 text-center block">
          {p._count?.animais ?? 0}
        </span>
      );
    default:
      return null;
  }
}