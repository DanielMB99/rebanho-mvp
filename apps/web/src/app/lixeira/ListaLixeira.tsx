'use client';

// ==========================================
// LISTA DE EXCLUÍDOS DE UM MÓDULO, COM RESTAURAÇÃO
// Tabela no padrão TabelaScroll (altura fixa, scroll interno, cabeçalho sticky).
// Cabeçalho padrão: título + busca abaixo à esquerda; botão restaurar por linha.
// ==========================================
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowLeft, RotateCcw, Trash2 } from 'lucide-react';
import { pedir } from '@/utils/api';
import TabelaScroll from '@/components/TabelaScroll';

export default function ListaLixeira({
  tipo,
  titulo,
  colunas,
}: {
  tipo: 'insumos' | 'funcionarios';
  titulo: string;
  colunas: { nome: string; valor: (item: any) => string }[];
}) {
  const [itens, setItens] = useState<any[] | null>(null);
  const [busca, setBusca] = useState('');
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    try {
      setItens(await pedir(`lixeira/${tipo}`));
      setErro('');
    } catch (e: any) {
      setErro(e.message);
    }
  }, [tipo]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const restaurar = async (id: string) => {
    if (!confirm('Restaurar este item para a lista ativa?')) return;
    try {
      await pedir(`lixeira/${tipo}/${id}/restaurar`, 'PUT');
      await carregar();
    } catch (e: any) {
      setErro(e.message);
    }
  };

  const itensFiltrados = useMemo(() => {
    if (!itens) return [];
    const t = busca.trim().toLowerCase();
    if (!t) return itens;
    return itens.filter((item) =>
      colunas.some((c) => String(c.valor(item) || '').toLowerCase().includes(t))
    );
  }, [itens, busca, colunas]);

  const cabecalho = (
    <tr className="border-b border-gray-200">
      {colunas.map((c) => (
        <th key={c.nome} className="p-3 font-semibold">{c.nome}</th>
      ))}
      <th className="p-3 font-semibold">Data de exclusão</th>
      <th className="p-3" />
    </tr>
  );

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* CABEÇALHO PADRÃO */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-start gap-4">
        <div className="flex flex-col gap-2 w-full md:w-auto">
          <div className="flex items-center gap-3">
            <Link href="/lixeira" aria-label="Voltar" className="text-gray-400 hover:text-gray-800">
              <ArrowLeft size={28} />
            </Link>
            <Trash2 size={28} className="text-red-500" />
            <h1 className="text-2xl font-bold text-gray-800">Lixeira - {titulo}</h1>
          </div>
          <input
            type="text"
            placeholder={`Buscar em ${titulo.toLowerCase()}...`}
            className="border border-gray-300 rounded p-2 text-sm text-gray-700 bg-white w-full md:w-72"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
      </div>

      {erro && (
        <div role="alert" className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-medium border border-red-200 flex items-center gap-2">
          <AlertCircle size={18} /> {erro}
        </div>
      )}

      <TabelaScroll cabecalho={cabecalho} alturaMax="55vh">
        <tbody className="divide-y divide-gray-200 text-gray-800">
          {itensFiltrados.length === 0 && (
            <tr>
              <td colSpan={colunas.length + 2} className="p-8 text-center text-gray-500 italic">
                {itens ? 'Nada na lixeira.' : erro ? '-' : 'Carregando...'}
              </td>
            </tr>
          )}
          {itensFiltrados.map((item) => (
            <tr key={item.id}>
              {colunas.map((c) => (
                <td key={c.nome} className="p-3">{c.valor(item)}</td>
              ))}
              <td className="p-3 text-gray-500">
                {item.deletadoEm ? new Date(item.deletadoEm).toLocaleDateString('pt-BR') : '-'}
              </td>
              <td className="p-3">
                <button
                  type="button"
                  onClick={() => restaurar(item.id)}
                  className="ml-auto bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-xs font-bold flex items-center gap-1"
                >
                  <RotateCcw size={14} /> Restaurar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </TabelaScroll>

      <p className="text-sm text-gray-500">
        Os itens ficam na lixeira até serem restaurados. Nada é apagado automaticamente.
      </p>
    </div>
  );
}