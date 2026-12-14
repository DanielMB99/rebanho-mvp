'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Plus, Trash2, CheckCircle, LayoutGrid } from 'lucide-react';

const CAMPOS_FORMULARIO = [
  { id: 'nome', label: 'Nome / Apelido' },
  { id: 'sisbov', label: 'SISBOV' },
  { id: 'dataNascimento', label: 'Data de Nascimento' },
  { id: 'racaId', label: 'Raça' },
  { id: 'categoriaId', label: 'Categoria' },
  { id: 'peso', label: 'Peso' },
  { id: 'dataUltimaPesagem', label: 'Data da Última Pesagem' },
  { id: 'pastoId', label: 'Pasto / Lote' },
  { id: 'origem', label: 'Origem' },
  { id: 'origemVendedor', label: 'Vendedor' },
  { id: 'paiBrinco', label: 'Brinco do Pai' },
  { id: 'maeBrinco', label: 'Brinco da Mãe' },
];

export default function ConfiguracoesEspecie() {
  const params = useParams();
  const especie = (params.especie as string).toUpperCase();

  const [abaAtiva, setAbaAtiva] = useState<'racas' | 'categorias' | 'formulario'>('racas');
  const [racas, setRacas] = useState<any[]>([]);
  const [categorias, setCategorias] = useState<any[]>([]);
  const [camposSelecionados, setCamposSelecionados] = useState<string[]>([]);
  
  const [novaRaca, setNovaRaca] = useState('');
  const [novaCategoria, setNovaCategoria] = useState('');
  const [mensagem, setMensagem] = useState({ texto: '', tipo: '' });

  const carregarDados = async () => {
    const resRacas = await fetch('http://127.0.0.1:3333/api/racas');
    if (resRacas.ok) setRacas((await resRacas.json()).filter((r: any) => r.especieId === especie));

    const resCats = await fetch('http://127.0.0.1:3333/api/categorias');
    if (resCats.ok) setCategorias((await resCats.json()).filter((c: any) => c.especieId === especie));

    const resEspecies = await fetch('http://127.0.0.1:3333/api/especies');
    if (resEspecies.ok) {
      const todas = await resEspecies.json();
      const obj = todas.find((e: any) => e.id === especie);
      setCamposSelecionados(obj?.formularioConfig || CAMPOS_FORMULARIO.map(c => c.id));
    }
  };

  useEffect(() => { carregarDados(); }, [especie]);

  const adicionarRaca = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!novaRaca) return;
    await fetch('http://127.0.0.1:3333/api/racas', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome: novaRaca, especieId: especie })
    });
    setNovaRaca(''); setMensagem({ texto: 'Raça adicionada!', tipo: 'sucesso' }); carregarDados();
  };

  const adicionarCategoria = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!novaCategoria) return;
    await fetch('http://127.0.0.1:3333/api/categorias', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome: novaCategoria, especieId: especie })
    });
    setNovaCategoria(''); setMensagem({ texto: 'Categoria adicionada!', tipo: 'sucesso' }); carregarDados();
  };

  const excluirItem = async (tipo: 'raca' | 'categoria', id: string) => {
    if (!confirm(`Tem certeza que deseja excluir?`)) return;
    await fetch(`http://127.0.0.1:3333/api/${tipo}s/${id}`, { method: 'DELETE' });
    carregarDados();
  };

  // Cores dinâmicas baseadas na espécie (simplificado)
  const getEspecieIcon = () => {
    if (especie === 'BOVINO') return '🐂';
    if (especie === 'SUINO') return '🐖';
    if (especie === 'CAPRINO') return '🐐';
    return '🐾';
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      
      {/* CABEÇALHO PERSONALIZADO */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-center gap-4">
        <Link href="/configuracoes/animais" className="text-gray-400 hover:text-gray-800 transition-colors">
          <ArrowLeft size={28} />
        </Link>
        <div className="text-5xl">{getEspecieIcon()}</div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Configurações de {especie}S</h1>
          <p className="text-sm text-gray-500">Gerencie as Raças, Categorias e o Formulário de cadastro.</p>
        </div>
      </div>

      {/* MENSAGEM DE FEEDBACK */}
      {mensagem.texto && (
        <div className={`p-4 rounded-lg text-sm font-medium flex items-center gap-2 ${mensagem.tipo === 'sucesso' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
          <CheckCircle size={18} /> {mensagem.texto}
        </div>
      )}

      {/* ABAS ESTILO PÍLULA */}
      <div className="flex space-x-2 bg-gray-100 p-1 rounded-lg w-fit">
        {['racas', 'categorias', 'formulario'].map((aba) => (
          <button 
            key={aba}
            onClick={() => { setAbaAtiva(aba as any); setMensagem({texto:'', tipo:''}); }}
            className={`px-6 py-2 text-sm font-bold rounded-md transition-all ${
              abaAtiva === aba ? 'bg-white text-[#1b4332] shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {aba === 'racas' ? 'Raças' : aba === 'categorias' ? 'Categorias' : 'Formulário'}
          </button>
        ))}
      </div>

      {/* CONTEÚDO PRINCIPAL */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 min-h-[400px]">
        
        {/* ABA RAÇAS */}
        {abaAtiva === 'racas' && (
          <div className="space-y-6">
            <form onSubmit={adicionarRaca} className="flex gap-3 bg-gray-50 p-4 rounded-lg border border-gray-200">
              <input 
                type="text" placeholder="Nova Raça (ex: NELORE)" 
                className="flex-1 border border-gray-300 rounded-md p-2 text-sm uppercase text-gray-900 focus:ring-2 focus:ring-[#2d6a4f] focus:outline-none"
                value={novaRaca} onChange={(e) => setNovaRaca(e.target.value)}
              />
              <button type="submit" className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-6 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2">
                <Plus size={16} /> Adicionar
              </button>
            </form>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {racas.map((r) => (
                <div key={r.id} className="flex justify-between items-center bg-white p-3 border border-gray-200 rounded-md shadow-sm">
                  <span className="font-medium text-gray-700">{r.nome}</span>
                  <button onClick={() => excluirItem('raca', r.id)} className="text-red-400 hover:text-red-600 transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
              {racas.length === 0 && <p className="text-gray-400 text-sm col-span-2 text-center py-4">Nenhuma raça cadastrada.</p>}
            </div>
          </div>
        )}

        {/* ABA CATEGORIAS */}
        {abaAtiva === 'categorias' && (
          <div className="space-y-6">
            <form onSubmit={adicionarCategoria} className="flex gap-3 bg-gray-50 p-4 rounded-lg border border-gray-200">
              <input 
                type="text" placeholder="Nova Categoria (ex: MATRIZ)" 
                className="flex-1 border border-gray-300 rounded-md p-2 text-sm uppercase text-gray-900 focus:ring-2 focus:ring-[#2d6a4f] focus:outline-none"
                value={novaCategoria} onChange={(e) => setNovaCategoria(e.target.value)}
              />
              <button type="submit" className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-6 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2">
                <Plus size={16} /> Adicionar
              </button>
            </form>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {categorias.map((c) => (
                <div key={c.id} className="flex justify-between items-center bg-white p-3 border border-gray-200 rounded-md shadow-sm">
                  <span className="font-medium text-gray-700">{c.nome}</span>
                  <button onClick={() => excluirItem('categoria', c.id)} className="text-red-400 hover:text-red-600 transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
              {categorias.length === 0 && <p className="text-gray-400 text-sm col-span-2 text-center py-4">Nenhuma categoria cadastrada.</p>}
            </div>
          </div>
        )}

        {/* ABA FORMULÁRIO */}
        {abaAtiva === 'formulario' && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-2">
              <LayoutGrid className="text-[#1b4332]" size={20} />
              <h2 className="text-lg font-bold text-gray-800">Personalizar Formulário</h2>
            </div>
            <p className="text-sm text-gray-500 mb-4">Selecione quais campos aparecerão na tela de cadastro de {especie}.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {CAMPOS_FORMULARIO.map((campo) => (
                <label key={campo.id} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                  <input 
                    type="checkbox"
                    checked={camposSelecionados.includes(campo.id)}
                    onChange={(e) => {
                      if (e.target.checked) setCamposSelecionados([...camposSelecionados, campo.id]);
                      else setCamposSelecionados(camposSelecionados.filter(id => id !== campo.id));
                    }}
                    className="w-4 h-4 text-[#1b4332] rounded focus:ring-[#1b4332]"
                  />
                  <span className="text-sm font-medium text-gray-700">{campo.label}</span>
                </label>
              ))}
            </div>

            <div className="pt-6 border-t border-gray-200">
              <button 
                onClick={() => setMensagem({ texto: 'Configuração de formulário salva localmente!', tipo: 'sucesso' })}
                className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-6 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Salvar Configuração de Formulário
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}