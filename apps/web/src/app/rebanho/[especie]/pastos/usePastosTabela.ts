'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useEffect, useMemo, useState } from 'react';
import {
  Coluna,
  ColunaId,
  COLUNAS_PADRAO,
  LS_COLUNAS,
  LS_ORDEM,
} from './colunasPastos';
import { labelFinalidade } from './helpersPastos';

// ==========================================
// HOOK: gerencia colunas, ordenação, drag e localStorage
// ==========================================
export function usePastosTabela(pastos: any[]) {
  const lista = pastos || [];

  const [colunas, setColunas] = useState<Coluna[]>(COLUNAS_PADRAO);
  const [colunaOrdenacao, setColunaOrdenacao] = useState<ColunaId | null>(null);
  const [direcao, setDirecao] = useState<'asc' | 'desc' | null>(null);
  const [colunaArrastando, setColunaArrastando] = useState<ColunaId | null>(null);

  // Carrega preferências do localStorage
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
    } catch {
      // ignora erro de parse
    }
  }, []);

  // Persiste colunas
  useEffect(() => {
    try {
      localStorage.setItem(LS_COLUNAS, JSON.stringify(colunas.map((c) => c.id)));
    } catch {}
  }, [colunas]);

  // Persiste ordenação
  useEffect(() => {
    try {
      localStorage.setItem(
        LS_ORDEM,
        JSON.stringify({ coluna: colunaOrdenacao, dir: direcao })
      );
    } catch {}
  }, [colunaOrdenacao, direcao]);

  // Drag & drop das colunas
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

  // Ordenação com 3 cliques (asc -> desc -> none)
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

  // Valor de ordenação por coluna
  const valorOrdenacao = (p: any, coluna: ColunaId): string | number => {
    switch (coluna) {
      case 'nome':
        return String(p.nome || '');
      case 'finalidade':
        return labelFinalidade(p.finalidade);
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

  // Lista ordenada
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

  return {
    colunas,
    colunaOrdenacao,
    direcao,
    colunaArrastando,
    listaOrdenada,
    handleDragStartColuna,
    handleDragOverColuna,
    handleDragEndColuna,
    handleOrdenar,
  };
}