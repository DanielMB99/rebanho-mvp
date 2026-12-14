'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function MovimentacaoAnimais() {
  const params = useParams();
  const router = useRouter();
  const especie = (params.especie as string).toUpperCase();

  const [animais, setAnimais] = useState<any[]>([]);
  const [pastos, setPastos] = useState<any[]>([]);
  const [selecionados, setSelecionados] = useState<string[]>([]);
  const [pastoDestino, setPastoDestino] = useState('');
  const [mensagem, setMensagem] = useState({ texto: '', tipo: '' });
  const [carregando, setCarregando] = useState(false);

  // Carrega animais e pastos
  const carregarDados = async () => {
    const resAnimais = await fetch(`http://127.0.0.1:3333/api/animais?especie=${especie}`, { cache: 'no-store' });
    if (resAnimais.ok) setAnimais(await resAnimais.json());

    const resPastos = await fetch('http://127.0.0.1:3333/api/pastos?status=ATIVO', { cache: 'no-store' });
    if (resPastos.ok) setPastos(await resPastos.json());
  };

  useEffect(() => {
    carregarDados();
  }, [especie]);

  // Lógica de seleção
  const toggleSelecao = (id: string) => {
    if (selecionados.includes(id)) {
      setSelecionados(selecionados.filter(item => item !== id));
    } else {
      setSelecionados([...selecionados, id]);
    }
  };

  const toggleTodos = () => {
    if (selecionados.length === animais.length) {
      setSelecionados([]);
    } else {
      setSelecionados(animais.map(a => a.id));
    }
  };

  // Executa a movimentação
  const moverAnimais = async () => {
    if (selecionados.length === 0) {
      setMensagem({ texto: 'Selecione pelo menos um animal.', tipo: 'erro' });
      return;
    }
    if (!pastoDestino) {
      setMensagem({ texto: 'Selecione o pasto de destino.', tipo: 'erro' });
      return;
    }

    setCarregando(true);
    setMensagem({ texto: '', tipo: '' });

    const res = await fetch('http://127.0.0.1:3333/api/animais/mover', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        animaisIds: selecionados,
        pastoDestinoId: pastoDestino
      })
    });

    if (res.ok) {
      const data = await res.json();
      setMensagem({ texto: data.message, tipo: 'sucesso' });
      setSelecionados([]);
      setPastoDestino('');
      carregarDados(); // Recarrega a lista para atualizar os pastos
    } else {
      const data = await res.json();
      setMensagem({ texto: data.error || 'Erro ao mover animais.', tipo: 'erro' });
    }
    setCarregando(false);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        
        {/* CABEÇALHO */}
        <div className="p-4 border-b border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gray-50">
          <div>
            <h2 className="text-lg font-bold text-gray-800">Movimentação de {especie}S</h2>
            <p className="text-xs text-gray-500">Mova animais entre pastos de forma rápida.</p>
          </div>
          
          <div className="flex flex-wrap gap-3 items-center">
            <span className="text-sm font-medium text-gray-700">Pasto de Destino:</span>
            <select 
              className="border border-gray-300 rounded p-2 text-sm text-gray-700 bg-white"
              value={pastoDestino}
              onChange={(e) => setPastoDestino(e.target.value)}
            >
              <option value="">Selecione um pasto...</option>
              {pastos.map((p: any) => (
                <option key={p.id} value={p.id}>{p.nome} ({p.hectares} ha)</option>
              ))}
            </select>
            
            <button 
              onClick={moverAnimais}
              disabled={carregando}
              className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-6 py-2 rounded text-sm font-bold transition-colors disabled:opacity-50"
            >
              {carregando ? 'Movendo...' : 'Mover Animais'}
            </button>
          </div>
        </div>

        {/* MENSAGEM DE FEEDBACK */}
        {mensagem.texto && (
          <div className={`m-4 p-3 rounded text-sm font-medium ${mensagem.tipo === 'sucesso' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {mensagem.texto}
          </div>
        )}

        {/* TABELA DE ANIMAIS */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-700 border-b-2 border-gray-300">
                <th className="p-3 w-10 text-center border-r border-gray-200">
                  <input 
                    type="checkbox" 
                    checked={animais.length > 0 && selecionados.length === animais.length}
                    onChange={toggleTodos}
                    className="w-4 h-4 cursor-pointer"
                  />
                </th>
                <th className="p-3 font-semibold border-r border-gray-200">Brinco</th>
                <th className="p-3 font-semibold border-r border-gray-200">Nome</th>
                <th className="p-3 font-semibold border-r border-gray-200">Pasto Atual</th>
                <th className="p-3 font-semibold">Situação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-gray-800">
              {animais.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-500 italic">
                    Nenhum animal encontrado para esta espécie.
                  </td>
                </tr>
              ) : (
                animais.map((animal: any) => (
                  <tr key={animal.id} className="hover:bg-blue-50 transition-colors">
                    <td className="p-3 text-center border-r border-gray-100">
                      <input 
                        type="checkbox" 
                        checked={selecionados.includes(animal.id)}
                        onChange={() => toggleSelecao(animal.id)}
                        className="w-4 h-4 cursor-pointer"
                      />
                    </td>
                    <td className="p-3 font-bold text-gray-900 border-r border-gray-100">{animal.identificacao}</td>
                    <td className="p-3 border-r border-gray-100">{animal.nome || '-'}</td>
                    <td className="p-3 border-r border-gray-100 text-blue-700 font-medium">
                      {animal.pasto?.nome || 'Sem pasto'}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${animal.situacao === 'SAUDÁVEL' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {animal.situacao}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* RODAPÉ DE SELEÇÃO */}
        {selecionados.length > 0 && (
          <div className="p-4 bg-blue-50 border-t border-blue-200 flex justify-between items-center">
            <span className="text-sm font-medium text-blue-800">
              {selecionados.length} animal(is) selecionado(s) para mover.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}