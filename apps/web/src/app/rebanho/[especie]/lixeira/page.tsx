'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function Lixeira() {
  const params = useParams();
  const router = useRouter();
  const especie = (params.especie as string).toUpperCase();

  const [animaisDeletados, setAnimaisDeletados] = useState<any[]>([]);
  const [pastosDeletados, setPastosDeletados] = useState<any[]>([]);
  const [abaAtiva, setAbaAtiva] = useState<'animais' | 'pastos'>('animais');

  const carregarLixeira = async () => {
    const resAnimais = await fetch(`http://127.0.0.1:3333/api/lixeira/animais?especie=${especie}`);
    if (resAnimais.ok) setAnimaisDeletados(await resAnimais.json());

    const resPastos = await fetch('http://127.0.0.1:3333/api/lixeira/pastos');
    if (resPastos.ok) setPastosDeletados(await resPastos.json());
  };

  useEffect(() => {
    carregarLixeira();
  }, []);

  const restaurarItem = async (tipo: 'animais' | 'pastos', id: string) => {
    await fetch(`http://127.0.0.1:3333/api/lixeira/${tipo}/${id}/restaurar`, { method: 'PUT' });
    carregarLixeira();
    alert('Item restaurado com sucesso!');
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">Lixeira e Restauração</h2>
          <button onClick={() => router.push(`/rebanho/${params.especie}/lista`)} className="text-sm text-[#1b4332] font-bold hover:underline">
            ← Voltar para a Lista
          </button>
        </div>

        <div className="flex border-b bg-gray-100 px-4 space-x-2 pt-2">
          <button 
            onClick={() => setAbaAtiva('animais')} 
            className={`px-4 py-2 text-sm font-bold rounded-t-md border-t border-x ${abaAtiva === 'animais' ? 'bg-white text-gray-800' : 'bg-transparent text-gray-500'}`}
          >
            Animais ({animaisDeletados.length})
          </button>
          <button 
            onClick={() => setAbaAtiva('pastos')} 
            className={`px-4 py-2 text-sm font-bold rounded-t-md border-t border-x ${abaAtiva === 'pastos' ? 'bg-white text-gray-800' : 'bg-transparent text-gray-500'}`}
          >
            Pastos ({pastosDeletados.length})
          </button>
        </div>

        <div className="p-6">
          {abaAtiva === 'animais' && (
            <table className="w-full text-left text-sm border">
              <thead className="bg-gray-100 border-b">
                <tr>
                  <th className="p-3">Brinco</th>
                  <th className="p-3">Nome</th>
                  <th className="p-3">Data Exclusão</th>
                  <th className="p-3 text-center">Ação</th>
                </tr>
              </thead>
              <tbody>
                {animaisDeletados.map((a: any) => (
                  <tr key={a.id} className="border-b">
                    <td className="p-3 font-bold text-gray-700">{a.identificacao}</td>
                    <td className="p-3">{a.nome || '-'}</td>
                    <td className="p-3 text-gray-500">{new Date(a.deletadoEm).toLocaleDateString('pt-BR')}</td>
                    <td className="p-3 text-center">
                      <button onClick={() => restaurarItem('animais', a.id)} className="bg-green-600 text-white px-3 py-1 rounded text-xs font-bold hover:bg-green-700">
                        Restaurar
                      </button>
                    </td>
                  </tr>
                ))}
                {animaisDeletados.length === 0 && <tr><td colSpan={4} className="p-6 text-center text-gray-500 italic">Nenhum animal na lixeira.</td></tr>}
              </tbody>
            </table>
          )}

          {abaAtiva === 'pastos' && (
            <table className="w-full text-left text-sm border">
              <thead className="bg-gray-100 border-b">
                <tr>
                  <th className="p-3">Nome do Pasto</th>
                  <th className="p-3">Área</th>
                  <th className="p-3">Data Exclusão</th>
                  <th className="p-3 text-center">Ação</th>
                </tr>
              </thead>
              <tbody>
                {pastosDeletados.map((p: any) => (
                  <tr key={p.id} className="border-b">
                    <td className="p-3 font-bold text-gray-700">{p.nome}</td>
                    <td className="p-3">{p.hectares} ha</td>
                    <td className="p-3 text-gray-500">{new Date(p.deletadoEm).toLocaleDateString('pt-BR')}</td>
                    <td className="p-3 text-center">
                      <button onClick={() => restaurarItem('pastos', p.id)} className="bg-green-600 text-white px-3 py-1 rounded text-xs font-bold hover:bg-green-700">
                        Restaurar
                      </button>
                    </td>
                  </tr>
                ))}
                {pastosDeletados.length === 0 && <tr><td colSpan={4} className="p-6 text-center text-gray-500 italic">Nenhum pasto na lixeira.</td></tr>}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}