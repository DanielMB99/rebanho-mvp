'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState } from 'react';
import { useRouter } from 'next/navigation';

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================
export default function FormularioPastos({ 
  pastosIniciais, especies, especieAtual 
}: { 
  pastosIniciais: any[]; especies: any[]; especieAtual: string;
}) {
  const router = useRouter();
  
  // ==========================================
  // ESTADOS
  // ==========================================
  const [pastos, setPastos] = useState(pastosIniciais);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [idEditando, setIdEditando] = useState<string | null>(null);
  const [selecionados, setSelecionados] = useState<string[]>([]);
  const [erro, setErro] = useState('');

  // Estado de ordenação (coluna e direção)
  const [ordem, setOrdem] = useState<{ coluna: string, direcao: string | null }>({ coluna: '', direcao: null });

  const [formData, setFormData] = useState({
    nome: '',
    hectares: '',
    tipo: 'MONOCULTURA',
    situacao: 'EM USO',
    especiesIds: [especieAtual]
  });

  // ==========================================
  // FUNÇÕES DE APOIO
  // ==========================================
  const atualizarLista = async () => {
    const res = await fetch('http://127.0.0.1:3333/api/pastos');
    if (res.ok) setPastos(await res.json());
  };

  const abrirNovoPasto = () => {
    setFormData({ nome: '', hectares: '', tipo: 'MONOCULTURA', situacao: 'EM USO', especiesIds: [especieAtual] });
    setIdEditando(null);
    setErro('');
    setMostrarFormulario(!mostrarFormulario);
  };

  const handleEditar = (pasto: any) => {
    setFormData({
      nome: pasto.nome,
      hectares: pasto.hectares,
      tipo: pasto.tipo,
      situacao: pasto.situacao,
      especiesIds: pasto.especies.map((e: any) => e.id)
    });
    setIdEditando(pasto.id);
    setErro('');
    setMostrarFormulario(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    
    const url = idEditando 
      ? `http://127.0.0.1:3333/api/pastos/${idEditando}`
      : 'http://127.0.0.1:3333/api/pastos';
    
    const method = idEditando ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });

    if (res.ok) {
      setMostrarFormulario(false);
      setIdEditando(null);
      setFormData({ nome: '', hectares: '', tipo: 'MONOCULTURA', situacao: 'EM USO', especiesIds: [especieAtual] });
      atualizarLista();
    } else {
      const data = await res.json();
      setErro(data.error || 'Erro ao salvar.');
    }
  };

  // ==========================================
  // SELEÇÃO E EXCLUSÃO EM MASSA
  // ==========================================
  const toggleSelecao = (id: string) => {
    if (selecionados.includes(id)) {
      setSelecionados(selecionados.filter(item => item !== id));
    } else {
      setSelecionados([...selecionados, id]);
    }
  };

  const toggleTodos = () => {
    if (selecionados.length === pastos.length) {
      setSelecionados([]);
    } else {
      setSelecionados(pastos.map(p => p.id));
    }
  };

  const excluirSelecionados = async () => {
    if (!confirm(`Tem certeza que deseja excluir ${selecionados.length} pasto(s)?`)) return;

    for (const id of selecionados) {
      await fetch(`http://127.0.0.1:3333/api/pastos/${id}`, { method: 'DELETE' });
    }
    
    setSelecionados([]);
    atualizarLista();
  };

  // ==========================================
  // INTERAÇÕES DO FORMULÁRIO
  // ==========================================
  const handleTipoChange = (tipo: string) => {
    setFormData({ ...formData, tipo, especiesIds: tipo === 'MONOCULTURA' ? [especieAtual] : [] });
  };

  const toggleEspecie = (id: string) => {
    const atual = formData.especiesIds;
    if (atual.includes(id)) setFormData({ ...formData, especiesIds: atual.filter(e => e !== id) });
    else setFormData({ ...formData, especiesIds: [...atual, id] });
  };

  const getStatusColor = (status: string) => {
    if (status === 'ATIVO') return 'bg-green-100 text-green-800';
    if (status === 'BLOQUEADO') return 'bg-red-100 text-red-800';
    return 'bg-gray-100 text-gray-800';
  };

  // ==========================================
  // LÓGICA DE ORDENAÇÃO
  // ==========================================
  const handleOrdenar = (coluna: string) => {
    if (ordem.coluna === coluna) {
      if (ordem.direcao === 'asc') setOrdem({ coluna, direcao: 'desc' });
      else if (ordem.direcao === 'desc') setOrdem({ coluna: '', direcao: null });
      else setOrdem({ coluna, direcao: 'asc' });
    } else {
      setOrdem({ coluna, direcao: 'asc' });
    }
  };

  // Aplica a ordenação na lista
  let pastosFiltrados = [...pastos];
  if (ordem.coluna && ordem.direcao) {
    pastosFiltrados.sort((a, b) => {
      let valA = a[ordem.coluna];
      let valB = b[ordem.coluna];

      // Tratamento para colunas aninhadas
      if (ordem.coluna === 'especies') {
        valA = a.especies?.map((e: any) => e.nome).join(', ') || '';
        valB = b.especies?.map((e: any) => e.nome).join(', ') || '';
      }
      if (ordem.coluna === 'ocupacao') {
        valA = a._count?.animais || 0;
        valB = b._count?.animais || 0;
      }
      if (ordem.coluna === 'hectares') {
        valA = a.hectares || 0;
        valB = b.hectares || 0;
      }

      if (valA < valB) return ordem.direcao === 'asc' ? -1 : 1;
      if (valA > valB) return ordem.direcao === 'asc' ? 1 : -1;
      return 0;
    });
  }

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        
        {/* CABEÇALHO */}
        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
          <h2 className="text-lg font-bold text-gray-800">Gestão de Pastos e Lotes</h2>
          <div className="flex gap-3">
            <button 
              onClick={abrirNovoPasto}
              className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded text-sm transition-colors font-medium"
            >
              {mostrarFormulario ? 'Cancelar Cadastro' : '+ Novo Pasto / Lote'}
            </button>
          </div>
        </div>

        {/* FORMULÁRIO */}
        {mostrarFormulario && (
          <div className="p-4 bg-gray-100 border-b border-gray-200">
            <h3 className="text-sm font-bold text-gray-700 mb-3 uppercase">
              {idEditando ? 'Editando Pasto' : 'Novo Pasto'}
            </h3>
            
            {erro && <div className="bg-red-100 text-red-700 p-2 rounded mb-4 text-xs font-medium">{erro}</div>}

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
              <div className="md:col-span-1">
                <label className="block text-xs font-medium text-gray-700 mb-1">Nome do Pasto</label>
                <input type="text" required className="w-full border border-gray-300 rounded p-2 text-sm text-gray-900 bg-white uppercase" value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} placeholder="EX: PASTO 01" />
              </div>
              <div className="md:col-span-1">
                <label className="block text-xs font-medium text-gray-700 mb-1">Área (Hectares)</label>
                <input type="number" step="0.1" required className="w-full border border-gray-300 rounded p-2 text-sm text-gray-900 bg-white" value={formData.hectares} onChange={e => setFormData({...formData, hectares: e.target.value})} placeholder="EX: 15.5" />
              </div>
              <div className="md:col-span-1">
                <label className="block text-xs font-medium text-gray-700 mb-1">Tipo</label>
                <select className="w-full border border-gray-300 rounded p-2 text-sm text-gray-900 bg-white uppercase" value={formData.tipo} onChange={e => handleTipoChange(e.target.value)}>
                  <option value="MONOCULTURA">MONOCULTURA</option>
                  <option value="MULTICULTURA">MULTICULTURA</option>
                </select>
              </div>
              <div className="md:col-span-1">
                <label className="block text-xs font-medium text-gray-700 mb-1">Situação</label>
                <select className="w-full border border-gray-300 rounded p-2 text-sm text-gray-900 bg-white uppercase" value={formData.situacao} onChange={e => setFormData({...formData, situacao: e.target.value})}>
                  <option value="EM USO">EM USO</option>
                  <option value="EM DESCANSO">EM DESCANSO</option>
                  <option value="EM REFORMA">EM REFORMA</option>
                  <option value="ALUGADO">ALUGADO</option>
                  <option value="BLOQUEADO">BLOQUEADO</option>
                </select>
              </div>
              <div className="md:col-span-1">
                <button type="submit" className="w-full bg-[#2d6a4f] hover:bg-[#1b4332] text-white px-4 py-2 rounded text-sm font-medium transition-colors h-10">
                  {idEditando ? 'Atualizar' : 'Salvar'}
                </button>
              </div>

              {formData.tipo === 'MULTICULTURA' && (
                <div className="md:col-span-5 mt-2 p-3 bg-white border border-gray-200 rounded-lg">
                  <p className="text-xs font-bold text-gray-600 mb-2 uppercase">Espécies neste pasto:</p>
                  <div className="flex flex-wrap gap-4">
                    {especies.map((esp: any) => (
                      <label key={esp.id} className="flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer">
                        <input type="checkbox" checked={formData.especiesIds.includes(esp.id)} onChange={() => toggleEspecie(esp.id)} className="w-4 h-4 text-[#1b4332]" />
                        {esp.nome}
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </form>
          </div>
        )}

        {/* TABELA */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead className="bg-gray-100 text-gray-700 border-b-2 border-gray-300">
              <tr>
                <th className="p-3 w-10 text-center border-r border-gray-200">
                  <input type="checkbox" checked={pastos.length > 0 && selecionados.length === pastos.length} onChange={toggleTodos} className="w-4 h-4 cursor-pointer" />
                </th>
                <th 
                  className="p-3 font-semibold border-r border-gray-200 cursor-pointer hover:bg-gray-200 transition-colors"
                  onClick={() => handleOrdenar('nome')}
                >
                  Nome {ordem.coluna === 'nome' && (ordem.direcao === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="p-3 font-semibold border-r border-gray-200 cursor-pointer hover:bg-gray-200 transition-colors"
                  onClick={() => handleOrdenar('hectares')}
                >
                  Área (ha) {ordem.coluna === 'hectares' && (ordem.direcao === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="p-3 font-semibold border-r border-gray-200 cursor-pointer hover:bg-gray-200 transition-colors"
                  onClick={() => handleOrdenar('tipo')}
                >
                  Tipo {ordem.coluna === 'tipo' && (ordem.direcao === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="p-3 font-semibold border-r border-gray-200 cursor-pointer hover:bg-gray-200 transition-colors"
                  onClick={() => handleOrdenar('especies')}
                >
                  Espécies {ordem.coluna === 'especies' && (ordem.direcao === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="p-3 font-semibold border-r border-gray-200 cursor-pointer hover:bg-gray-200 transition-colors"
                  onClick={() => handleOrdenar('ocupacao')}
                >
                  Ocupação {ordem.coluna === 'ocupacao' && (ordem.direcao === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="p-3 font-semibold border-r border-gray-200 cursor-pointer hover:bg-gray-200 transition-colors"
                  onClick={() => handleOrdenar('situacao')}
                >
                  Situação {ordem.coluna === 'situacao' && (ordem.direcao === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="p-3 font-semibold cursor-pointer hover:bg-gray-200 transition-colors"
                  onClick={() => handleOrdenar('status')}
                >
                  Status {ordem.coluna === 'status' && (ordem.direcao === 'asc' ? '↑' : '↓')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-gray-800">
              {pastosFiltrados.map((p: any) => (
                <tr 
                  key={p.id} 
                  className="hover:bg-blue-50 transition-colors cursor-pointer"
                  onDoubleClick={() => handleEditar(p)}
                >
                  <td className="p-3 text-center border-r border-gray-100" onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" checked={selecionados.includes(p.id)} onChange={() => toggleSelecao(p.id)} className="w-4 h-4 cursor-pointer" />
                  </td>
                  <td className="p-3 font-bold text-gray-900 border-r border-gray-100">{p.nome}</td>
                  <td className="p-3 font-medium border-r border-gray-100">{p.hectares} ha</td>
                  <td className="p-3 text-xs border-r border-gray-100">{p.tipo}</td>
                  <td className="p-3 text-blue-700 font-medium border-r border-gray-100">
                    {p.especies && p.especies.length > 0 ? p.especies.map((e: any) => e.nome).join(', ') : 'Nenhuma'}
                  </td>
                  <td className="p-3 border-r border-gray-100 font-medium text-gray-600">
                    {p._count?.animais || 0} animais / {p.hectares} ha
                  </td>
                  <td className="p-3 border-r border-gray-100">{p.situacao}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${getStatusColor(p.status)}`}>
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
              {pastosFiltrados.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-gray-500 italic">Nenhum pasto cadastrado ainda.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* RODAPÉ DE EXCLUSÃO */}
        {selecionados.length > 0 && (
          <div className="p-4 bg-red-50 border-t border-red-200 flex justify-between items-center animate-fade-in">
            <span className="text-sm font-medium text-red-800">
              {selecionados.length} pasto(s) selecionado(s)
            </span>
            <button 
              onClick={excluirSelecionados}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm font-bold transition-colors shadow-sm"
            >
              Excluir Selecionados
            </button>
          </div>
        )}
      </div>
    </div>
  );
}