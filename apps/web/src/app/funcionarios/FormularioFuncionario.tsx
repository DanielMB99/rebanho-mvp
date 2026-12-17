'use client';

// ==========================================
// CADASTRO E EDIÇÃO DE FUNCIONÁRIO
// ==========================================
import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { pedir } from '@/utils/api';

export const STATUS: Record<string, string> = {
  ATIVO: 'Ativo',
  FERIAS: 'Em férias',
  INATIVO: 'Inativo',
};

const campo = 'w-full border border-gray-300 rounded-lg p-2 text-sm text-gray-900 bg-white';
const rotulo = 'block text-xs font-semibold text-gray-600 uppercase mb-1';

export default function FormularioFuncionario({
  funcionario,
  onSalvo,
  onCancelar,
}: {
  funcionario?: any;
  onSalvo: () => void;
  onCancelar: () => void;
}) {
  const [dados, setDados] = useState({
    nome: funcionario?.nome ?? '',
    cargo: funcionario?.cargo ?? '',
    cpf: funcionario?.cpf ?? '',
    telefone: funcionario?.telefone ?? '',
    salario: funcionario?.salario ?? '',
    status: funcionario?.status ?? 'ATIVO',
  });
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const mudar = (mudanca: Partial<typeof dados>) => setDados((d) => ({ ...d, ...mudanca }));

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setOcupado(true);
    try {
      await pedir(
        funcionario ? `funcionarios/${funcionario.id}` : 'funcionarios',
        funcionario ? 'PUT' : 'POST',
        dados
      );
      onSalvo();
    } catch (err: any) {
      setErro(err.message);
      setOcupado(false);
    }
  };

  return (
    <form onSubmit={salvar} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 space-y-5">
      <h2 className="text-lg font-bold text-[#1b4332]">
        {funcionario ? `Editar ${funcionario.nome}` : 'Novo funcionário'}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="nome" className={rotulo}>Nome *</label>
          <input id="nome" required autoFocus className={campo} value={dados.nome} onChange={(e) => mudar({ nome: e.target.value })} />
        </div>
        <div>
          <label htmlFor="cargo" className={rotulo}>Cargo</label>
          <input id="cargo" className={campo} value={dados.cargo} onChange={(e) => mudar({ cargo: e.target.value })} />
        </div>
        <div>
          <label htmlFor="salario" className={rotulo}>Salário (R$)</label>
          <input id="salario" type="number" min="0" step="0.01" className={campo} value={dados.salario} onChange={(e) => mudar({ salario: e.target.value })} />
        </div>
        <div>
          <label htmlFor="cpf" className={rotulo}>CPF</label>
          <input id="cpf" inputMode="numeric" className={campo} value={dados.cpf} onChange={(e) => mudar({ cpf: e.target.value })} />
        </div>
        <div>
          <label htmlFor="telefone" className={rotulo}>Telefone</label>
          <input id="telefone" type="tel" className={campo} value={dados.telefone} onChange={(e) => mudar({ telefone: e.target.value })} />
        </div>
        <div>
          <label htmlFor="status" className={rotulo}>Situação</label>
          <select id="status" className={campo} value={dados.status} onChange={(e) => mudar({ status: e.target.value })}>
            {Object.entries(STATUS).map(([valor, nome]) => (
              <option key={valor} value={valor}>{nome}</option>
            ))}
          </select>
        </div>
      </div>

      {erro && (
        <div role="alert" className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-medium border border-red-200 flex items-center gap-2">
          <AlertCircle size={18} className="shrink-0" /> {erro}
        </div>
      )}

      <div className="flex gap-3 border-t pt-4">
        <button type="submit" disabled={ocupado} className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50">
          Salvar funcionário
        </button>
        <button type="button" onClick={onCancelar} className="px-4 py-2 text-sm text-gray-700">Cancelar</button>
      </div>
    </form>
  );
}
