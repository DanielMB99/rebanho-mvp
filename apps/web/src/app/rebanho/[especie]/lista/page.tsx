'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================
export default function ListaAnimais() {
  const params = useParams();
  const router = useRouter();
  const especie = (params.especie as string).toUpperCase();

  // ==========================================
  // ESTADOS
  // ==========================================
  const [animais, setAnimais] = useState<any[]>([]);
  const [filtroStatus, setFiltroStatus] = useState('');
  const [busca, setBusca] = useState('');
  const [selecionados, setSelecionados] = useState<string[]>([]);
  
  // Estado para controlar a ordenação:
  // null = sem ordenação
  // 'asc' = crescente
  // 'desc' = decrescente
  const [ordem, setOrdem] = useState<{ coluna: string, direcao: string | null }>({ coluna: '', direcao: null });

  // ==========================================
  // BUSCA DE DADOS
  // ==========================================
  const carregarAnimais = async () => {
    const res = await fetch(`http://127.0.0.1:3333/api/animais?especie=${especie}`, { cache: 'no-store' });
    if (res.ok) setAnimais(await res.json());
  };

  useEffect(() => {
    carregarAnimais();
  }, [especie]);

  // ==========================================
  // FUNÇÕES DE SELEÇÃO E EXCLUSÃO EM MASSA
  // ==========================================
  const toggleSelecao = (id: string) => {
    if (selecionados.includes(id)) {
      setSelecionados(selecionados.filter(item => item !== id));
    } else {
      setSelecionados([...selecionados, id]);
    }
  };

  const toggleTodos = () => {
    if (selecionados.length === animaisFiltrados.length) {
      setSelecionados([]);
    } else {
      setSelecionados(animaisFiltrados.map(a => a.id));
    }
  };

  const excluirSelecionados = async () => {
    if (!confirm(`Tem certeza que deseja excluir ${selecionados.length} animal(is)?`)) return;

    for (const id of selecionados) {
      await fetch(`http://127.0.0.1:3333/api/animais/${id}`, { method: 'DELETE' });
    }
    
    setSelecionados([]);
    carregarAnimais();
  };

  // ==========================================
  // FUNÇÕES AUXILIARES
  // ==========================================
  const calcularIdade = (dataNascimento: string) => {
    if (!dataNascimento) return '-';
    const hoje = new Date();
    const nasc = new Date(dataNascimento);
    let anos = hoje.getFullYear() - nasc.getFullYear();
    let meses = hoje.getMonth() - nasc.getMonth();
    if (meses < 0 || (meses === 0 && hoje.getDate() < nasc.getDate())) {
      anos--;
      meses += 12;
    }
    if (anos > 0) return `${anos}a ${meses}m`;
    return `${meses} meses`;
  };

  const getSituacaoColor = (situacao: string) => {
    const sit = situacao.toUpperCase();
    if (sit === 'SAUDÁVEL') return 'bg-green-100 text-green-800 border border-green-200';
    if (sit === 'EM TRATAMENTO' || sit === 'EM QUARENTENA') return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
    if (sit === 'VENDIDO') return 'bg-gray-100 text-gray-800 border border-gray-300';
    if (sit === 'MORTO' || sit === 'TRANSFERIDO') return 'bg-red-100 text-red-800 border border-red-200';
    return 'bg-gray-100 text-gray-800';
  };

  // ==========================================
  // LÓGICA DE ORDENAÇÃO
  // ==========================================
  const handleOrdenar = (coluna: string) => {
    if (ordem.coluna === coluna) {
      // Se clicou na mesma coluna, alterna a direção
      if (ordem.direcao === 'asc') setOrdem({ coluna, direcao: 'desc' });
      else if (ordem.direcao === 'desc') setOrdem({ coluna: '', direcao: null }); // Remove a ordenação
      else setOrdem({ coluna, direcao: 'asc' });
    } else {
      // Se clicou em outra coluna, começa com crescente
      setOrdem({ coluna, direcao: 'asc' });
    }
  };

  // ==========================================
  // FILTRO E ORDENAÇÃO DOS DADOS
  // ==========================================
  let animaisFiltrados = animais.filter((animal) => {
    const bateStatus = filtroStatus ? animal.status === filtroStatus : true;
    const bateBusca = animal.identificacao.includes(busca) || (animal.nome && animal.nome.toLowerCase().includes(busca.toLowerCase()));
    return bateStatus && bateBusca;
  });

  // Aplica a ordenação se houver uma coluna selecionada
  if (ordem.coluna && ordem.direcao) {
    animaisFiltrados = [...animaisFiltrados].sort((a, b) => {
      let valA = a[ordem.coluna];
      let valB = b[ordem.coluna];

      // Tratamento para colunas que são objetos (raca, categoria, pasto)
      if (ordem.coluna === 'raca') valA = a.raca?.nome || ''; valB = b.raca?.nome || '';
      if (ordem.coluna === 'categoria') valA = a.categoria?.nome || ''; valB = b.categoria?.nome || '';
      if (ordem.coluna === 'pasto') valA = a.pasto?.nome || ''; valB = b.pasto?.nome || '';
      
      // Tratamento para números (peso)
      if (ordem.coluna === 'peso') {
        valA = a.peso || 0;
        valB = b.peso || 0;
      }

      // Comparação
      if (valA < valB) return ordem.direcao === 'asc' ? -1 : 1;
      if (valA > valB) return ordem.direcao === 'asc' ? 1 : -1;
      return 0;
    });
  }

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================
  return (
    <div className="p-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        
        {/* CABEÇALHO E FILTROS */}
        <div className="p-4 border-b border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gray-50">
          <h2 className="text-lg font-bold text-gray-800">
            Gestão e Listagem de {especie}S
          </h2>
          
          <div className="flex flex-wrap gap-3 w-full md:w-auto">
            <select 
              className="border border-gray-300 rounded p-2 text-sm text-gray-700 bg-white"
              value={filtroStatus} 
              onChange={(e) => setFiltroStatus(e.target.value)}
            >
              <option value="">Todos os Status</option>
              <option value="ATIVO">ATIVO</option>
              <option value="BLOQUEADO">BLOQUEADO</option>
              <option value="INATIVO">INATIVO</option>
            </select>
            
            <input 
              type="text" 
              placeholder="Buscar brinco/nome..." 
              className="border border-gray-300 rounded p-2 text-sm text-gray-700 bg-white" 
              value={busca} 
              onChange={(e) => setBusca(e.target.value)} 
            />

            <a 
              href={`/rebanho/${params.especie}/novo`} 
              className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded text-sm font-medium"
            >
              + Novo Animal
            </a>
          </div>
        </div>
        
        {/* TABELA */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-700 border-b-2 border-gray-300">
                <th className="p-3 w-10 text-center border-r border-gray-200">
                  <input 
                    type="checkbox" 
                    checked={animaisFiltrados.length > 0 && selecionados.length === animaisFiltrados.length}
                    onChange={toggleTodos}
                    className="w-4 h-4 cursor-pointer"
                  />
                </th>
                <th 
                  className="p-3 font-semibold border-r border-gray-200 cursor-pointer hover:bg-gray-200 transition-colors"
                  onClick={() => handleOrdenar('identificacao')}
                >
                  Brinco {ordem.coluna === 'identificacao' && (ordem.direcao === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="p-3 font-semibold border-r border-gray-200 cursor-pointer hover:bg-gray-200 transition-colors"
                  onClick={() => handleOrdenar('nome')}
                >
                  Nome {ordem.coluna === 'nome' && (ordem.direcao === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="p-3 font-semibold border-r border-gray-200 cursor-pointer hover:bg-gray-200 transition-colors"
                  onClick={() => handleOrdenar('raca')}
                >
                  Raça {ordem.coluna === 'raca' && (ordem.direcao === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="p-3 font-semibold border-r border-gray-200 cursor-pointer hover:bg-gray-200 transition-colors"
                  onClick={() => handleOrdenar('categoria')}
                >
                  Categoria {ordem.coluna === 'categoria' && (ordem.direcao === 'asc' ? '↑' : '↓')}
                </th>
                <th className="p-3 font-semibold border-r border-gray-200">Sexo</th>
                <th className="p-3 font-semibold border-r border-gray-200">Idade</th>
                <th 
                  className="p-3 font-semibold border-r border-gray-200 cursor-pointer hover:bg-gray-200 transition-colors"
                  onClick={() => handleOrdenar('peso')}
                >
                  Peso {ordem.coluna === 'peso' && (ordem.direcao === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="p-3 font-semibold border-r border-gray-200 cursor-pointer hover:bg-gray-200 transition-colors"
                  onClick={() => handleOrdenar('pasto')}
                >
                  Pasto {ordem.coluna === 'pasto' && (ordem.direcao === 'asc' ? '↑' : '↓')}
                </th>
               
               {/* <th className="p-3 font-semibold">Situação</th> */}



                <th 
                className="p-3 font-semibold cursor-pointer hover:bg-gray-200 transition-colors"
                onClick={() => handleOrdenar('situacao')}
              >
                Situação {ordem.coluna === 'situacao' && (ordem.direcao === 'asc' ? '↑' : '↓')}
              </th>




              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-gray-800">
              {animaisFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-gray-500 italic">
                    Nenhum animal encontrado.
                  </td>
                </tr>
              ) : (
                animaisFiltrados.map((animal: any) => (
                  <tr 
                    key={animal.id} 
                    className="hover:bg-blue-50 transition-colors cursor-pointer"
                    onDoubleClick={() => router.push(`/rebanho/${params.especie}/${animal.id}`)}
                  >
                    <td className="p-3 text-center border-r border-gray-100" onClick={(e) => e.stopPropagation()}>
                      <input 
                        type="checkbox" 
                        checked={selecionados.includes(animal.id)}
                        onChange={() => toggleSelecao(animal.id)}
                        className="w-4 h-4 cursor-pointer"
                      />
                    </td>
                    <td className="p-3 font-bold text-gray-900 border-r border-gray-100">{animal.identificacao}</td>
                    <td className="p-3 border-r border-gray-100">{animal.nome || '-'}</td>
                    <td className="p-3 border-r border-gray-100">{animal.raca?.nome || '-'}</td>
                    <td className="p-3 border-r border-gray-100">{animal.categoria?.nome || '-'}</td>
                    <td className="p-3 border-r border-gray-100">{animal.sexo || '-'}</td>
                    <td className="p-3 border-r border-gray-100 font-medium text-gray-600">{calcularIdade(animal.dataNascimento)}</td>
                    <td className="p-3 border-r border-gray-100 font-medium">{animal.peso ? `${animal.peso} kg` : '-'}</td>
                    <td className="p-3 border-r border-gray-100 text-blue-700 font-medium">{animal.pasto?.nome || 'Sem pasto'}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${getSituacaoColor(animal.situacao)}`}>
                        {animal.situacao}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* RODAPÉ DE EXCLUSÃO EM MASSA */}
        {selecionados.length > 0 && (
          <div className="p-4 bg-red-50 border-t border-red-200 flex justify-between items-center animate-fade-in">
            <span className="text-sm font-medium text-red-800">
              {selecionados.length} animal(is) selecionado(s)
            </span>
            <button 
              onClick={excluirSelecionados}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm font-bold transition-colors"
            >
              Excluir Selecionados
            </button>
          </div>
        )}
      </div>
    </div>
  );
}