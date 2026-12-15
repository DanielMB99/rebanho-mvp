'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { CheckSquare } from 'lucide-react';

// ==========================================
// TIPOS
// ==========================================
type TabelaMovimentacaoProps = {
  animais: any[];
  selecionados: string[];
  onToggleSelecao: (id: string) => void;
  onToggleTodos: () => void;
  onCliqueDuplo: (animal: any) => void;
};

// ==========================================
// COMPONENTE
// ==========================================
export default function TabelaMovimentacao({
  animais,
  selecionados,
  onToggleSelecao,
  onToggleTodos,
  onCliqueDuplo,
}: TabelaMovimentacaoProps) {
  // Proteção: se animais vier undefined, trata como lista vazia
  const lista = animais || [];
  const todosSelecionados = lista.length > 0 && selecionados.length === lista.length;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm border-collapse">
        <thead>
          <tr className="bg-gray-100 text-gray-700 border-b-2 border-gray-300">
            <th className="p-3 w-10 text-center border-r border-gray-200">
              <input
                type="checkbox"
                checked={todosSelecionados}
                onChange={onToggleTodos}
                className="w-4 h-4 cursor-pointer"
              />
            </th>
            <th className="p-3 font-semibold border-r border-gray-200">Brinco</th>
            <th className="p-3 font-semibold border-r border-gray-200">Nome</th>
            <th className="p-3 font-semibold border-r border-gray-200">Espécie</th>
            <th className="p-3 font-semibold border-r border-gray-200">Pasto Atual</th>
            <th className="p-3 font-semibold">Situação</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 text-gray-800">
          {lista.length === 0 ? (
            <tr>
              <td colSpan={6} className="p-8 text-center text-gray-500 italic">
                Nenhum animal encontrado para esta espécie.
              </td>
            </tr>
          ) : (
            lista.map((animal: any) => (
              <tr
                key={animal.id}
                className="hover:bg-blue-50 transition-colors cursor-pointer"
                onDoubleClick={() => onCliqueDuplo(animal)}
              >
                <td
                  className="p-3 text-center border-r border-gray-100"
                  onClick={(e) => e.stopPropagation()}
                >
                  <input
                    type="checkbox"
                    checked={selecionados.includes(animal.id)}
                    onChange={() => onToggleSelecao(animal.id)}
                    className="w-4 h-4 cursor-pointer"
                  />
                </td>
                <td className="p-3 font-bold text-gray-900 border-r border-gray-100">
                  {animal.identificacao}
                </td>
                <td className="p-3 border-r border-gray-100">{animal.nome || '-'}</td>
                <td className="p-3 border-r border-gray-100">
                  {animal.especie?.nome || '-'}
                </td>
                <td className="p-3 border-r border-gray-100 text-blue-700 font-medium">
                  {animal.pasto?.nome || 'SEM PASTO'}
                </td>
                <td className="p-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-bold ${
                      animal.situacao === 'SAUDÁVEL'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {animal.situacao}
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}