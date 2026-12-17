'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useEffect, useMemo, useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import {
  Coluna,
  ColunaId,
  COLUNAS_PADRAO,
  LS_COLUNAS,
  LS_ORDEM,
  ROTULOS_COLMEIA,
  FORA_DA_COLMEIA,
} from './colunasAnimais';
import { calcularIdade, getSituacaoColor } from './helpers';

// ==========================================
// TIPOS
// ==========================================
type TabelaAnimaisProps = {
  animais: any[];
  selecionados: string[];
  onToggleSelecao: (id: string) => void;
  onToggleTodos: () => void;
  onCliqueDuplo: (animal: any) => void;
  formatarPeso: (pesoKg: number | null | undefined) => string;
  rotuloSemPasto: string;
  ehColmeia?: boolean;
};

// ==========================================
// COMPONENTE
// ==========================================
export default function TabelaAnimais({
  animais,
  selecionados,
  onToggleSelecao,
  onToggleTodos,
  onCliqueDuplo,
  formatarPeso,
  rotuloSemPasto,
  ehColmeia = false,
}: TabelaAnimaisProps) {
  const lista = animais || [];

  // ------------------------------------------
  // ESTADO: COLUNAS + ORDENAÇÃO (3 cliques)
  // ------------------------------------------
  const [colunas, setColunas] = useState<Coluna[]>(COLUNAS_PADRAO);
  const [colunaOrdenacao, setColunaOrdenacao] = useState<ColunaId | null>(null);
  const [direcao, setDirecao] = useState<'asc' | 'desc' | null>(null);
  const [colunaArrastando, setColunaArrastando] = useState<ColunaId | null>(null);

  // ------------------------------------------
  // CARREGA PREFERÊNCIAS DO LOCALSTORAGE
  // ------------------------------------------
  useEffect(() => {
    try {
      const salvoColunas = localStorage.getItem(LS_COLUNAS);
      if (salvoColunas) {
        const ids: ColunaId[] = JSON.parse(salvoColunas);
        const mapa = new Map(COLUNAS_PADRAO.map((c) => [c.id, c]));
        const reordenadas = ids
          .map((id) => mapa.get(id))
          .filter((c): c is Coluna => !!c);
        for (const c of COLUNAS_PADRAO) {
          if (!reordenadas.find((r) => r.id === c.id)) reordenadas.push(c);
        }
        setColunas(reordenadas);
      }

      const salvoOrdem = localStorage.getItem(LS_ORDEM);
      if (salvoOrdem) {
        const { coluna, dir } = JSON.parse(salvoOrdem);
        if (coluna) setColunaOrdenacao(coluna);
        if (dir === 'asc' || dir === 'desc') setDirecao(dir);
      }
    } catch {
      // ignora erro de parse
    }
  }, []);

  // ------------------------------------------
  // PERSISTE SEMPRE QUE MUDAR
  // ------------------------------------------
  useEffect(() => {
    try {
      localStorage.setItem(LS_COLUNAS, JSON.stringify(colunas.map((c) => c.id)));
    } catch {}
  }, [colunas]);

  useEffect(() => {
    try {
      localStorage.setItem(
        LS_ORDEM,
        JSON.stringify({ coluna: colunaOrdenacao, dir: direcao })
      );
    } catch {}
  }, [colunaOrdenacao, direcao]);

  // ------------------------------------------
  // DRAG & DROP DAS COLUNAS (sem grip)
  // ------------------------------------------
  const handleDragStartColuna = (id: ColunaId) => setColunaArrastando(id);

  const handleDragOverColuna = (e: React.DragEvent, idAlvo: ColunaId) => {
    e.preventDefault();
    if (!colunaArrastando || colunaArrastando === idAlvo) return;

    setColunas((prev) => {
      const listaCols = [...prev];
      const idxOrigem = listaCols.findIndex((c) => c.id === colunaArrastando);
      const idxAlvo = listaCols.findIndex((c) => c.id === idAlvo);
      if (idxOrigem === -1 || idxAlvo === -1) return prev;

      const [movida] = listaCols.splice(idxOrigem, 1);
      listaCols.splice(idxAlvo, 0, movida);
      return listaCols;
    });
  };

  const handleDragEndColuna = () => setColunaArrastando(null);

  // ------------------------------------------
  // ORDENAÇÃO COM 3 CLIQUES (asc -> desc -> none)
  // ------------------------------------------
  const handleOrdenar = (id: ColunaId) => {
    if (colunaOrdenacao !== id) {
      setColunaOrdenacao(id);
      setDirecao('asc');
    } else if (direcao === 'asc') {
      setDirecao('desc');
    } else if (direcao === 'desc') {
      setColunaOrdenacao(null);
      setDirecao(null);
    } else {
      setDirecao('asc');
    }
  };

  // ------------------------------------------
  // VALOR DE ORDENAÇÃO POR COLUNA
  // ------------------------------------------
  const valorOrdenacao = (animal: any, coluna: ColunaId): string | number => {
    switch (coluna) {
      case 'identificacao':
        return String(animal.identificacao || '');
      case 'nome':
        return String(animal.nome || '');
      case 'raca':
        return String(animal.raca?.nome || '');
      case 'categoria':
        return String(animal.categoria?.nome || '');
      case 'sexo':
        return String(animal.sexo || '');
      case 'idade':
        return animal.dataNascimento ? new Date(animal.dataNascimento).getTime() : 0;
      case 'peso':
        return Number(animal.peso) || 0;
      case 'pasto':
        return String(animal.pasto?.nome || rotuloSemPasto);
      case 'lote':
        return String(animal.lote?.nome || '');
      case 'quantidade':
        return Number(animal.quantidade) || 0;
      case 'situacao':
        return String(animal.situacao || '');
      default:
        return '';
    }
  };

  // ------------------------------------------
  // LISTA ORDENADA
  // ------------------------------------------
  const listaOrdenada = useMemo(() => {
    if (!colunaOrdenacao || !direcao) return lista;

    const arr = [...lista];
    arr.sort((a, b) => {
      const va = valorOrdenacao(a, colunaOrdenacao);
      const vb = valorOrdenacao(b, colunaOrdenacao);

      let cmp = 0;
      if (typeof va === 'number' && typeof vb === 'number') cmp = va - vb;
      else cmp = String(va).localeCompare(String(vb), 'pt-BR', { sensitivity: 'base' });

      return direcao === 'asc' ? cmp : -cmp;
    });
    return arr;
  }, [lista, colunaOrdenacao, direcao, rotuloSemPasto]);

  // ------------------------------------------
  // RENDER DE CÉLULA
  // ------------------------------------------
  const renderCelula = (animal: any, coluna: ColunaId) => {
    switch (coluna) {
      case 'identificacao':
        return <span className="font-bold text-gray-900">{animal.identificacao}</span>;
      case 'nome':
        return <span>{animal.nome || '-'}</span>;
      case 'raca':
        return <span>{animal.raca?.nome || '-'}</span>;
      case 'categoria':
        return <span>{animal.categoria?.nome || '-'}</span>;
      case 'sexo':
        return <span>{animal.sexo || '-'}</span>;
      case 'idade':
        return (
          <span className="font-medium text-gray-600">
            {calcularIdade(animal.dataNascimento)}
          </span>
        );
      case 'peso':
        return <span className="font-medium">{formatarPeso(animal.peso)}</span>;
      case 'pasto':
        return (
          <span className="text-blue-700 font-medium">
            {animal.pasto?.nome || rotuloSemPasto}
          </span>
        );
      case 'lote':
        return <span>{animal.lote?.nome || '-'}</span>;
      case 'quantidade':
        return <span>{animal.quantidade}</span>;
      case 'situacao':
        return (
          <span
            className={`px-2 py-1 rounded-full text-xs font-bold ${getSituacaoColor(
              animal.situacao
            )}`}
          >
            {animal.situacao}
          </span>
        );
      default:
        return null;
    }
  };

  const colunasVisiveis = ehColmeia ? colunas.filter((c) => !FORA_DA_COLMEIA.has(c.id)) : colunas;

  // ------------------------------------------
  // RENDERIZAÇÃO
  // ------------------------------------------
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

            {colunasVisiveis.map((col) => {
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
                  }`}
                >
                  <span className="inline-flex items-center gap-1">
                    {(ehColmeia && ROTULOS_COLMEIA[col.id]) || col.label}
                    {ordenando && direcao && (
                      <span className="text-[#1b4332]">
                        {direcao === 'asc' ? (
                          <ChevronUp size={14} />
                        ) : (
                          <ChevronDown size={14} />
                        )}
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
              <td
                colSpan={colunasVisiveis.length + 1}
                className="p-8 text-center text-gray-500 italic"
              >
                {ehColmeia ? 'Nenhuma colmeia encontrada.' : 'Nenhum animal encontrado.'}
              </td>
            </tr>
          ) : (
            listaOrdenada.map((animal: any) => (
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

                {colunasVisiveis.map((col) => (
                  <td key={col.id} className="p-3 border-r border-gray-100">
                    {renderCelula(animal, col.id)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}