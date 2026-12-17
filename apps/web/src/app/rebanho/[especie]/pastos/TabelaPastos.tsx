'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { ChevronUp, ChevronDown } from 'lucide-react';
import { useUnidades } from '../../../../contexts/UnidadesContext';
import { usePastosTabela } from './usePastosTabela';
import { renderCelulaPasto } from './renderCelulaPasto';

// ==========================================
// TIPOS
// ==========================================
type TabelaPastosProps = {
  pastos: any[];
  selecionados: string[];
  onToggleSelecao: (id: string) => void;
  onToggleTodos: () => void;
  onCliqueDuplo: (pasto: any) => void;
  unidadeAreaEspecie: string | null;
};

// ==========================================
// COMPONENTE
// ==========================================
export default function TabelaPastos({
  pastos,
  selecionados,
  onToggleSelecao,
  onToggleTodos,
  onCliqueDuplo,
  unidadeAreaEspecie,
}: TabelaPastosProps) {
  const lista = pastos || [];
  const { formatarAreaEspecie } = useUnidades();

  // Hook que concentra colunas, ordenação, drag e localStorage
  const {
    colunas,
    colunaOrdenacao,
    direcao,
    colunaArrastando,
    listaOrdenada,
    handleDragStartColuna,
    handleDragOverColuna,
    handleDragEndColuna,
    handleOrdenar,
  } = usePastosTabela(lista);

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm border-collapse">
        <thead>
          <tr className="bg-gray-100 text-gray-700 border-b-2 border-gray-300">
            <th className="p-3 w-10 text-center border-r border-gray-200">
              <input
                type="checkbox"
                checked={lista.length > 0 && selecionados.length === lista.length}
                onChange={onToggleTodos}
                className="w-4 h-4 cursor-pointer"
              />
            </th>

            {colunas.map((col) => {
              const ordenando = colunaOrdenacao === col.id;
              return (
                <th
                  key={col.id}
                  draggable
                  onDragStart={() => handleDragStartColuna(col.id)}
                  onDragOver={(e) => handleDragOverColuna(e, col.id)}
                  onDragEnd={handleDragEndColuna}
                  onClick={() => handleOrdenar(col.id)}
                  title="Clique para ordenar (3 cliques) · Arraste para reordenar a coluna"
                  className={`p-3 font-semibold border-r border-gray-200 select-none cursor-grab active:cursor-grabbing transition-colors hover:bg-gray-200 ${
                    colunaArrastando === col.id ? 'opacity-50 bg-gray-200' : ''
                  } ${col.id === 'animais' ? 'text-center' : ''}`}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.label}
                    {ordenando && direcao && (
                      <span className="text-[#1b4332]">
                        {direcao === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </span>
                    )}
                  </span>
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-200 text-gray-800">
          {listaOrdenada.length === 0 ? (
            <tr>
              <td colSpan={colunas.length + 1} className="p-8 text-center text-gray-500 italic">
                Nenhum pasto cadastrado.
              </td>
            </tr>
          ) : (
            listaOrdenada.map((p: any) => {
              const bloqueado = String(p.status).toUpperCase() === 'BLOQUEADO';
              return (
                <tr
                  key={p.id}
                  className={`hover:bg-blue-50 transition-colors cursor-pointer ${
                    bloqueado ? 'bg-red-50/40' : ''
                  }`}
                  onDoubleClick={() => onCliqueDuplo(p)}
                >
                  <td className="p-3 text-center border-r border-gray-100" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selecionados.includes(p.id)}
                      onChange={() => onToggleSelecao(p.id)}
                      className="w-4 h-4 cursor-pointer"
                    />
                  </td>

                  {colunas.map((col) => (
                    <td key={col.id} className="p-3 border-r border-gray-100">
                      {renderCelulaPasto(p, col.id, formatarAreaEspecie, unidadeAreaEspecie)}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}