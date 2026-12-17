'use client';

// ==========================================
// LISTA DE EXCLUÍDOS DE UM MÓDULO, COM RESTAURAÇÃO
// ==========================================
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowLeft, RotateCcw, Trash2 } from 'lucide-react';
import { pedir } from '@/utils/api';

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
    try {
      await pedir(`lixeira/${tipo}/${id}/restaurar`, 'PUT');
      await carregar();
    } catch (e: any) {
      setErro(e.message);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-center gap-4">
        <Link href="/lixeira" aria-label="Voltar" className="text-gray-400 hover:text-gray-800">
          <ArrowLeft size={28} />
        </Link>
        <Trash2 size={32} className="text-red-500" />
        <h1 className="text-2xl font-bold text-gray-800">Lixeira - {titulo}</h1>
      </div>

      {erro && (
        <div role="alert" className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-medium border border-red-200 flex items-center gap-2">
          <AlertCircle size={18} /> {erro}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-800">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              {colunas.map((c) => (
                <th key={c.nome} className="p-3 font-semibold">{c.nome}</th>
              ))}
              <th className="p-3 font-semibold">Data de exclusão</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {!itens?.length && (
              <tr>
                <td colSpan={colunas.length + 2} className="p-8 text-center text-gray-500 italic">
                  {itens ? 'Nada na lixeira.' : erro ? '-' : 'Carregando...'}
                </td>
              </tr>
            )}
            {itens?.map((item) => (
              <tr key={item.id}>
                {colunas.map((c) => (
                  <td key={c.nome} className="p-3">{c.valor(item)}</td>
                ))}
                <td className="p-3 text-gray-500">{new Date(item.deletadoEm).toLocaleDateString('pt-BR')}</td>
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
        </table>
      </div>

      <p className="text-sm text-gray-500">
        Os itens ficam na lixeira até serem restaurados. Nada é apagado automaticamente.
      </p>
    </div>
  );
}
