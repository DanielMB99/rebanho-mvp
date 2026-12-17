'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useEffect, useMemo, useState } from 'react';
// Ícones de seta para indicar ordenação (asc/desc)
// ⚠️ GripVertical REMOVIDO (padrão do projeto: sem os 6 pontinhos no cabeçalho)
import { ChevronUp, ChevronDown } from 'lucide-react';
// Tipos e constantes das colunas (ids, colunas padrão, chaves do localStorage)
import {
  Coluna,
  ColunaId,
  COLUNAS_PADRAO,
  LS_COLUNAS,
  LS_ORDEM,
} from './colunasAnimais';
// Helpers: cálculo de idade e cor do selo de situação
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
  formatarArea: (areaHa: number | null | undefined) => string;
  formatarPesoEspecie: (pesoKg: number | null | undefined, unidadeEspecie?: string | null) => string;
  formatarAreaEspecie: (areaHa: number | null | undefined, unidadeEspecie?: string | null) => string;
  rotuloSemPasto: string;
  unidadePeso?: string | null;
  unidadeArea?: string | null;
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
  formatarArea,
  formatarPesoEspecie,
  formatarAreaEspecie,
  rotuloSemPasto,
  unidadePeso,
  unidadeArea,
}: TabelaAnimaisProps) {
  // Garante que a lista nunca seja undefined
  const lista = animais || [];

  // Estado das colunas (ordem atual) — persiste no localStorage
  const [colunas, setColunas] = useState<Coluna[]>(COLUNAS_PADRAO);
  // Coluna atualmente usada para ordenação (ou null = sem ordenação)
  const [colunaOrdenacao, setColunaOrdenacao] = useState<ColunaId | null>(null);
  // Direção da ordenação: asc, desc ou null (sem ordenação)
  const [direcao, setDirecao] = useState<'asc' | 'desc' | null>(null);
  // Coluna que está sendo arrastada (para efeito visual de opacidade)
  const [colunaArrastando, setColunaArrastando] = useState<ColunaId | null>(null);

  // ==========================================
  // CARREGAR PREFERÊNCIAS DO LOCALSTORAGE (na montagem)
  // ==========================================
  useEffect(() => {
    try {
      // Ordem das colunas
      const salvoColunas = localStorage.getItem(LS_COLUNAS);
      if (salvoColunas) {
        const ids: ColunaId[] = JSON.parse(salvoColunas);
        const mapa = new Map(COLUNAS_PADRAO.map((c) => [c.id, c]));
        const reordenadas = ids.map((id) => mapa.get(id)).filter((c): c is Coluna => !!c);
        // Adiciona colunas novas que ainda não estavam salvas (evita perder colunas ao evoluir)
        for (const c of COLUNAS_PADRAO) {
          if (!reordenadas.find((r) => r.id === c.id)) reordenadas.push(c);
        }
        setColunas(reordenadas);
      }

      // Ordenação atual
      const salvoOrdem = localStorage.getItem(LS_ORDEM);
      if (salvoOrdem) {
        const { coluna, dir } = JSON.parse(salvoOrdem);
        if (coluna) setColunaOrdenacao(coluna);
        if (dir === 'asc' || dir === 'desc') setDirecao(dir);
      }
    } catch {}
  }, []);

  // ==========================================
  // PERSISTIR ORDEM DAS COLUNAS
  // ==========================================
  useEffect(() => {
    try {
      localStorage.setItem(LS_COLUNAS, JSON.stringify(colunas.map((c) => c.id)));
    } catch {}
  }, [colunas]);

  // ==========================================
  // PERSISTIR ORDENAÇÃO
  // ==========================================
  useEffect(() => {
    try {
      localStorage.setItem(
        LS_ORDEM,
        JSON.stringify({ coluna: colunaOrdenacao, dir: direcao })
      );
    } catch {}
  }, [colunaOrdenacao, direcao]);

  // ==========================================
  // DRAG & DROP DAS COLUNAS
  // ==========================================
  // Inicia o arrasto: guarda qual coluna está sendo arrastada
  const handleDragStartColuna = (id: ColunaId) => setColunaArrastando(id);

  // Durante o arrasto: reordena visualmente quando passa por cima de outra coluna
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

  // Fim do arrasto: limpa o estado
  const handleDragEndColuna = () => setColunaArrastando(null);

  // ==========================================
  // ORDENAÇÃO EM 3 CLIQUES (asc → desc → sem ordenação)
  // ==========================================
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

  // ==========================================
  // VALOR DE ORDENAÇÃO POR COLUNA
  // ==========================================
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
        // Ordena por data de nascimento (timestamp)
        return animal.dataNascimento ? new Date(animal.dataNascimento).getTime() : 0;
      case 'peso':
        return Number(animal.peso) || 0;
      case 'pasto':
        return String(animal.pasto?.nome || rotuloSemPasto);
      case 'situacao':
        return String(animal.situacao || '');
      default:
        return '';
    }
  };

  // ==========================================
  // LISTA ORDENADA (memoizada)
  // ==========================================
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

  // ==========================================
  // RENDER DE CADA CÉLULA POR COLUNA
  // ==========================================
  const renderCelula = (animal: any, coluna: ColunaId) => {
    switch (coluna) {
      case 'identificacao':
        // VISUAL: brinco em negrito e cinza quase preto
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
        // VISUAL: idade em cinza médio e negrito leve
        return (
          <span className="font-medium text-gray-600">
            {calcularIdade(animal.dataNascimento)}
          </span>
        );
      case 'peso':
        // VISUAL: peso em negrito leve, formatado pela unidade da espécie
        return (
          <span className="font-medium">
            {formatarPesoEspecie ? formatarPesoEspecie(animal.peso, unidadePeso) : formatarPeso(animal.peso)}
          </span>
        );
      case 'pasto':
        // VISUAL: pasto em azul e negrito leve (ou rótulo "sem pasto" da espécie)
        return (
          <span className="text-blue-700 font-medium">
            {animal.pasto?.nome || rotuloSemPasto}
          </span>
        );
      case 'situacao':
        // VISUAL: selo de situação (pílula, fonte pequena, negrito, cor por situação)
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

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================
  return (
    // VISUAL: container com rolagem horizontal quando a tabela é larga
    <div className="overflow-x-auto">
      {/* VISUAL: tabela ocupando 100% da largura, texto alinhado à esquerda, fonte pequena, bordas colapsadas */}
      <table className="w-full text-left text-sm border-collapse">
        {/* CABEÇALHO */}
        <thead>
          {/* VISUAL: linha do cabeçalho (fundo cinza claro, texto cinza escuro, borda inferior grossa) */}
          <tr className="bg-gray-100 text-gray-700 border-b-2 border-gray-300">
            {/* VISUAL: célula do checkbox (padding, largura fixa, centralizado, borda à direita) */}
            <th className="p-3 w-10 text-center border-r border-gray-200">
              <input
                type="checkbox"
                checked={lista.length > 0 && selecionados.length === lista.length}
                onChange={onToggleTodos}
                // VISUAL: checkbox 16x16 com cursor de mão
                className="w-4 h-4 cursor-pointer"
              />
            </th>

            {/* CABEÇALHOS DAS COLUNAS (arrastáveis e clicáveis para ordenar) */}
            {colunas.map((col) => {
              const ordenando = colunaOrdenacao === col.id;
              return (
                <th
                  key={col.id}
                  // O cabeçalho INTEIRO é arrastável (padrão do projeto: sem os 6 pontinhos)
                  draggable
                  onDragStart={() => handleDragStartColuna(col.id)}
                  onDragOver={(e) => handleDragOverColuna(e, col.id)}
                  onDragEnd={handleDragEndColuna}
                  onClick={() => handleOrdenar(col.id)}
                  title="Clique para ordenar (3 cliques) · Arraste para reordenar a coluna"
                  // VISUAL:
                  // - p-3 = padding
                  // - font-semibold = negrito leve
                  // - border-r border-gray-200 = borda à direita
                  // - select-none = não seleciona texto ao arrastar
                  // - cursor-grab = cursor de "agarrar" (active:cursor-grabbing ao segurar)
                  // - transition-colors = transição suave de cor
                  // - hover:bg-gray-200 = fundo cinza mais escuro no hover
                  // - opacity-50 bg-gray-200 = quando está sendo arrastada
                  className={`p-3 font-semibold border-r border-gray-200 select-none cursor-grab active:cursor-grabbing transition-colors hover:bg-gray-200 ${
                    colunaArrastando === col.id ? 'opacity-50 bg-gray-200' : ''
                  }`}
                >
                  {/* VISUAL: agrupa label + seta de ordenação, alinhados e com espaçamento */}
                  <span className="inline-flex items-center gap-1">
                    {/* ⚠️ GripVertical REMOVIDO aqui (padrão do projeto: sem os 6 pontinhos) */}
                    {col.label}
                    {/* VISUAL: seta de ordenação (verde da marca) quando a coluna está ordenada */}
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

        {/* CORPO */}
        {/* VISUAL: linhas separadas por divisórias cinza claro, texto cinza escuro */}
        <tbody className="divide-y divide-gray-200 text-gray-800">
          {listaOrdenada.length === 0 ? (
            // VISUAL: linha de "vazio" (padding grande, centralizado, cinza médio, itálico)
            <tr>
              <td colSpan={colunas.length + 1} className="p-8 text-center text-gray-500 italic">
                Nenhum animal encontrado.
              </td>
            </tr>
          ) : (
            listaOrdenada.map((animal: any) => (
              // VISUAL: linha da tabela
              // - hover:bg-blue-50 = fundo azul clarinho no hover
              // - transition-colors = transição suave
              // - cursor-pointer = cursor de mão
              // - onDoubleClick = abre o modal de detalhes
              <tr
                key={animal.id}
                className="hover:bg-blue-50 transition-colors cursor-pointer"
                onDoubleClick={() => onCliqueDuplo(animal)}
              >
                {/* VISUAL: célula do checkbox (padding, centralizado, borda à direita) */}
                <td
                  className="p-3 text-center border-r border-gray-100"
                  onClick={(e) => e.stopPropagation()}
                >
                  <input
                    type="checkbox"
                    checked={selecionados.includes(animal.id)}
                    onChange={() => onToggleSelecao(animal.id)}
                    // VISUAL: checkbox 16x16 com cursor de mão
                    className="w-4 h-4 cursor-pointer"
                  />
                </td>

                {/* CÉLULAS DE DADOS */}
                {colunas.map((col) => (
                  // VISUAL: célula com padding e borda à direita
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