'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useEffect, useMemo, useState } from 'react';
import { ChevronUp, ChevronDown, User } from 'lucide-react';
import {
  Coluna,
  ColunaId,
  COLUNAS_PADRAO,
  LS_COLUNAS,
  LS_ORDEM,
} from './colunasUsuarios';
import { corPapel, corStatus, formatarCpf, formatarTelefone } from './helpersUsuarios';

// ==========================================
// TIPOS
// ==========================================
type TabelaUsuariosProps = {
  usuarios: any[];
  selecionados: string[];
  onToggleSelecao: (id: string) => void;
  onToggleTodos: () => void;
  onCliqueDuplo: (usuario: any) => void;
};

// ==========================================
// COMPONENTE
// ==========================================
export default function TabelaUsuarios({
  usuarios,
  selecionados,
  onToggleSelecao,
  onToggleTodos,
  onCliqueDuplo,
}: TabelaUsuariosProps) {
  const lista = usuarios || [];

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
      localStorage.setItem(
        LS_ORDEM,
        JSON.stringify({ coluna: colunaOrdenacao, dir: direcao })
      );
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

  const valorOrdenacao = (u: any, coluna: ColunaId): string | number => {
    switch (coluna) {
      case 'nome':
        return String(u.nome || '');
      case 'cpf':
        return String(u.cpf || '');
      case 'email':
        return String(u.email || '');
      case 'telefone':
        return String(u.telefone || '');
      case 'cargo':
        return String(u.cargo || '');
      case 'papel':
        return String(u.papel || '');
      case 'status':
        return String(u.status || '');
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

  const renderCelula = (u: any, coluna: ColunaId) => {
    switch (coluna) {
      case 'nome':
        return (
          <span className="flex items-center gap-2">
            <User size={16} className="text-[#2d6a4f]" />
            <span className="font-bold text-gray-900">{u.nome || '-'}</span>
          </span>
        );
      case 'cpf':
        return <span className="text-xs text-gray-700">{formatarCpf(u.cpf)}</span>;
      case 'email':
        return <span className="text-xs text-gray-700">{u.email || '-'}</span>;
      case 'telefone':
        return <span className="text-xs text-gray-700">{formatarTelefone(u.telefone)}</span>;
      case 'cargo':
        return <span className="text-xs font-medium text-gray-800">{u.cargo || '-'}</span>;
      case 'papel':
        return (
          <span
            className={`px-2 py-1 rounded-full text-xs font-bold border ${corPapel(u.papel)}`}
          >
            {u.papel || 'OPERADOR'}
          </span>
        );
      case 'status':
        return (
          <span
            className={`px-2 py-1 rounded-full text-xs font-bold border ${corStatus(u.status)}`}
          >
            {u.status || 'ATIVO'}
          </span>
        );
      default:
        return null;
    }
  };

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
                  }`}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.label}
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
                colSpan={colunas.length + 1}
                className="p-8 text-center text-gray-500 italic"
              >
                Nenhum usuário cadastrado.
              </td>
            </tr>
          ) : (
            listaOrdenada.map((u: any) => (
              <tr
                key={u.id}
                className="hover:bg-blue-50 transition-colors cursor-pointer"
                onDoubleClick={() => onCliqueDuplo(u)}
              >
                <td
                  className="p-3 text-center border-r border-gray-100"
                  onClick={(e) => e.stopPropagation()}
                >
                  <input
                    type="checkbox"
                    checked={selecionados.includes(u.id)}
                    onChange={() => onToggleSelecao(u.id)}
                    className="w-4 h-4 cursor-pointer"
                  />
                </td>

                {colunas.map((col) => (
                  <td key={col.id} className="p-3 border-r border-gray-100">
                    {renderCelula(u, col.id)}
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