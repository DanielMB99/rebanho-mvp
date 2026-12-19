'use client';

// ==========================================
// TABELA DE APLICAÇÕES SANITÁRIAS — padrão TabelaScroll
// Lista as aplicações com data, insumo, destino, dose/via, lote, carência,
// próxima dose, observação e ação de desfazer (com correção).
// ==========================================
import TabelaScroll from '@/components/TabelaScroll';
import { formatarData } from '@/utils/datas';
import { emCarencia, proximaAtrasada } from './helpers';
import type { Aplicacao } from './tipos';

// VISUAL: classe base dos selos (pílula, fonte pequena, negrito, sem quebra)
const selo = 'inline-block px-2 py-1 rounded-full text-xs font-bold whitespace-nowrap';

type Props = {
  aplicacoes: Aplicacao[];
  hoje: string;
  onDesfazer?: (id: string) => void;
};

export default function TabelaSanidade({ aplicacoes, hoje, onDesfazer }: Props) {
  // Cabeçalho sticky
  const cabecalho = (
    <tr className="border-b border-gray-200">
      <th className="p-3 font-semibold">Data</th>
      <th className="p-3 font-semibold">Insumo</th>
      <th className="p-3 font-semibold">Destino</th>
      <th className="p-3 font-semibold">Dose / via</th>
      <th className="p-3 font-semibold">Lote</th>
      <th className="p-3 font-semibold">Carência</th>
      <th className="p-3 font-semibold">Próxima dose</th>
      <th className="p-3 font-semibold">Observação</th>
      {onDesfazer && <th className="p-3 font-semibold">Ações</th>}
    </tr>
  );

  return (
    <TabelaScroll cabecalho={cabecalho} alturaMax="55vh">
      <tbody className="divide-y divide-gray-200 text-gray-800">
        {aplicacoes.length === 0 ? (
          <tr>
            <td colSpan={onDesfazer ? 9 : 8} className="p-8 text-center text-gray-500 italic">
              Nenhuma aplicação registrada.
            </td>
          </tr>
        ) : (
          aplicacoes.map((a) => (
            <tr key={a.id}>
              <td className="p-3 whitespace-nowrap">{formatarData(a.data)}</td>
              <td className="p-3">{a.insumo?.nome || '-'}</td>
              <td className="p-3">{a.destinoLabel || a.destinoTipo}</td>
              <td className="p-3">{[a.dose, a.via].filter(Boolean).join(' · ') || '-'}</td>
              <td className="p-3">{a.loteProduto || '-'}</td>
              <td className="p-3">
                {a.carenciaDias ? (
                  <span
                    className={`${selo} ${
                      emCarencia(a, hoje)
                        ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                        : 'bg-green-100 text-green-800 border border-green-200'
                    }`}
                  >
                    {emCarencia(a, hoje) ? `Em carência (${a.carenciaDias}d)` : 'Liberado'}
                  </span>
                ) : (
                  '-'
                )}
              </td>
              <td className="p-3 whitespace-nowrap">
                {a.proximaDose ? (
                  <span className={proximaAtrasada(a, hoje) ? 'text-red-700 font-semibold' : ''}>
                    {formatarData(a.proximaDose)}
                  </span>
                ) : (
                  '-'
                )}
              </td>
              <td className="p-3">{a.observacao || '-'}</td>
              {onDesfazer && (
                <td className="p-3">
                  <button
                    onClick={() => onDesfazer(a.id)}
                    className="text-red-600 hover:text-red-800 text-xs font-bold transition-colors"
                    title="Desfazer e devolver ao estoque"
                  >
                    Desfazer
                  </button>
                </td>
              )}
            </tr>
          ))
        )}
      </tbody>
    </TabelaScroll>
  );
}