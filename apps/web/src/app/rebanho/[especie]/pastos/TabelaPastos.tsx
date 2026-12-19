'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useEffect, useMemo, useState } from 'react';
import { ChevronUp, ChevronDown, Fence } from 'lucide-react';
import { useUnidades } from '../../../../contexts/UnidadesContext';
import TabelaScroll from '@/components/TabelaScroll';
import {
  Coluna,
  ColunaId,
  COLUNAS_PADRAO,
  LS_COLUNAS,
  LS_ORDEM,
} from './colunasPastos';
import { corFinalidade, labelFinalidade, corStatus } from './helpersPastos';

// ==========================================
// TIPOS
// ==========================================
type TabelaPastosProps = {
  pastos: any[];
  selecionados: string[];
  onToggleSelecao: (id: string) => void;
  onToggleTodos: () => void;
  onCliqueDuplo: (pasto: any) => void;
  unidadeAreaEspecie?: string | null;
  rodape?: React.ReactNode;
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
  rodape,
}: TabelaPastosProps) {
  const lista = pastos || [];
  const { formatarAreaEspecie } = useUnidades();

  const [colunas, setColunas] = useState<Coluna[]>(COLUNAS_PADRAO);
  const [colunaOrdenacao, setColunaOrdenacao] = useState<ColunaId | null>(null);
  const [direcao, setDirecao] = useState<'asc' | 'desc' | null>(null);
  const [colunaArrastando, setColunaArrastando] = useState<ColunaId | null>(null);

  useEffect(() => {
    try {
      const salvoColunas = localStorage.getItem(LS_COLUNAS);
      if (salvoColunas) {
        const ids: ColunaId[] = JSON.parse(salvoColunas);
        const mapa = new Map(COLUNAS_PADRAO.map((c) => [c.id, c]));
        const reordenadas = ids.map((id) => mapa.get(id)).filter((c): c is Coluna => !!c);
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
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LS_COLUNAS, JSON.stringify(colunas.map((c) => c.id)));
    } catch {}
  }, [colunas]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_ORDEM, JSON.stringify({ coluna: colunaOrdenacao, dir: direcao }));
    } catch {}
  }, [colunaOrdenacao, direcao]);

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

  const valorOrdenacao = (p: any, coluna: ColunaId): string | number => {
    switch (coluna) {
      case 'nome':
        return String(p.nome || '');
      case 'finalidade':
        return String(p.finalidade || '');
      case 'situacao':
        return String(p.situacao || '');
      case 'status':
        return String(p.status || '');
      case 'especies':
        return (p.especies || []).map((e: any) => e.nome).join(', ');
      case 'tipo':
        return String(p.tipo || '');
      case 'area':
        return Number(p.hectares) || 0;
      case 'animais':
        return Number(p._count?.animais) || 0;
      default:
        return '';
    }
  };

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
  }, [lista, colunaOrdenacao, direcao]);

  const renderCelula = (p: any, coluna: ColunaId) => {
    switch (coluna) {
      case 'nome':
        return (
          <span className="font-bold text-gray-900 inline-flex items-center gap-1.5">
            <Fence size={16} className="text-[#1b4332] shrink-0" />
            {p.nome}
          </span>
        );
      case 'finalidade': {
        const fin = String(p.finalidade || 'EM PRODUCAO').toUpperCase();
        return (
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${corFinalidade(fin)}`}>
            {labelFinalidade(fin)}
          </span>
        );
      }
      case 'situacao':
        return <span>{p.situacao || '-'}</span>;
      case 'status':
        return (
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${corStatus(p.status)}`}>
            {p.status}
          </span>
        );
      case 'especies':
        return <span>{(p.especies || []).map((e: any) => e.nome).join(', ') || '-'}</span>;
      case 'tipo':
        return <span>{p.tipo || '-'}</span>;
      case 'area':
        return <span>{formatarAreaEspecie(p.hectares, unidadeAreaEspecie)}</span>;
      case 'animais':
        return <span>{p._count?.animais ?? 0}</span>;
      default:
        return null;
    }
  };

  const cabecalho = (
    <tr className="border-b border-gray-200">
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
            title="Clique para ordenar (3 cliques) · Arraste para reordenar"
            className={`p-3 font-semibold border-r border-gray-200 select-none cursor-grab active:cursor-grabbing transition-colors hover:bg-gray-200 ${
              colunaArrastando === col.id ? 'opacity-50 bg-gray-200' : ''
            }`}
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
  );

  return (
    <TabelaScroll cabecalho={cabecalho} rodape={rodape}>
      <tbody className="divide-y divide-gray-200 text-gray-800">
        {listaOrdenada.length === 0 ? (
          <tr>
            <td colSpan={colunas.length + 1} className="p-8 text-center text-gray-500 italic">
              Nenhum pasto encontrado.
            </td>
          </tr>
        ) : (
          listaOrdenada.map((p: any) => (
            <tr
              key={p.id}
              className="hover:bg-blue-50 transition-colors cursor-pointer"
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
                  {renderCelula(p, col.id)}
                </td>
              ))}
            </tr>
          ))
        )}
      </tbody>
    </TabelaScroll>
  );
}