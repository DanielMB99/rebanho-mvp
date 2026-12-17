'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';
import { API_URL } from '@/utils/api';

// ==========================================
// TIPOS
// ==========================================
type FormularioUsuarioProps = {
  usuario?: any | null;
  onSalvar: () => void;
  onCancelar: () => void;
};

// ==========================================
// COMPONENTE
// ==========================================
export default function FormularioUsuario({
  usuario,
  onSalvar,
  onCancelar,
}: FormularioUsuarioProps) {
  const editando = !!usuario;

  const [formData, setFormData] = useState({
    nome: usuario?.nome || '',
    cpf: usuario?.cpf || '',
    email: usuario?.email || '',
    telefone: usuario?.telefone || '',
    cargo: usuario?.cargo || '',
    papel: usuario?.papel || 'OPERADOR',
    status: usuario?.status || 'ATIVO',
    senha: '',
  });

  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');

    if (!formData.nome.trim()) {
      setErro('Informe o nome do usuário.');
      return;
    }
    if (!formData.cargo.trim()) {
      setErro('Informe o cargo do usuário.');
      return;
    }

    setSalvando(true);
    try {
      const payload: Record<string, any> = {
        nome: formData.nome.trim(),
        cpf: formData.cpf ? formData.cpf.replace(/\D/g, '') : null,
        email: formData.email.trim() || null,
        telefone: formData.telefone.trim() || null,
        cargo: formData.cargo.trim(),
        papel: formData.papel,
        status: formData.status,
      };

      // Só envia a senha se o usuário digitou algo
      if (formData.senha.trim().length > 0) {
        payload.senha = formData.senha;
      }

      const url = editando
        ? `${API_URL}/api/usuarios/${usuario.id}`
        : `${API_URL}/api/usuarios`;

      const method = editando ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Erro ao salvar usuário.');
      }

      onSalvar();
    } catch (error: any) {
      setErro(error.message || 'Erro ao salvar usuário.');
    } finally {
      setSalvando(false);
    }
  };

  const inputClass =
    'w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 bg-white focus:ring-2 focus:ring-[#2d6a4f] focus:outline-none';
  const labelClass = 'block text-xs font-semibold text-gray-600 uppercase mb-1';

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-gray-100 relative">

        {/* CABEÇALHO */}
        <div className="bg-gradient-to-r from-[#1b4332] to-[#2d6a4f] p-6 text-white relative">
          <button
            onClick={onCancelar}
            className="absolute top-4 right-4 text-white/80 hover:text-white hover:bg-white/20 rounded-full p-1 transition-colors"
          >
            <X size={24} />
          </button>
          <h2 className="text-2xl font-bold">
            {editando ? `Editar Usuário — ${usuario.nome}` : 'Novo Usuário'}
          </h2>
          <p className="text-green-100 text-sm">
            {editando ? 'Atualize os dados do usuário.' : 'Cadastre um novo usuário do sistema.'}
          </p>
        </div>

        {/* FORMULÁRIO */}
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto bg-gray-50/50">

            {erro && (
              <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-medium border border-red-200 flex items-center gap-2">
                <AlertCircle size={18} /> {erro}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Nome *</label>
                <input
                  type="text"
                  className={inputClass}
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  placeholder="Nome completo"
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Cargo *</label>
                <input
                  type="text"
                  className={inputClass}
                  value={formData.cargo}
                  onChange={(e) => setFormData({ ...formData, cargo: e.target.value })}
                  placeholder="EX: GERENTE DE FAZENDA"
                  required
                />
              </div>

              <div>
                <label className={labelClass}>CPF</label>
                <input
                  type="text"
                  className={inputClass}
                  value={formData.cpf}
                  onChange={(e) =>
                    setFormData({ ...formData, cpf: e.target.value.replace(/\D/g, '') })
                  }
                  placeholder="Somente números"
                />
              </div>

              <div>
                <label className={labelClass}>Telefone</label>
                <input
                  type="text"
                  className={inputClass}
                  value={formData.telefone}
                  onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                  placeholder="(00) 00000-0000"
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>E-mail</label>
                <input
                  type="email"
                  className={inputClass}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="usuario@fazenda.com (opcional)"
                />
              </div>

              <div>
                <label className={labelClass}>Papel</label>
                <select
                  className={`${inputClass} uppercase`}
                  value={formData.papel}
                  onChange={(e) => setFormData({ ...formData, papel: e.target.value })}
                >
                  <option value="ADMIN">ADMIN</option>
                  <option value="GERENTE">GERENTE</option>
                  <option value="OPERADOR">OPERADOR</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Status</label>
                <select
                  className={`${inputClass} uppercase`}
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="ATIVO">ATIVO</option>
                  <option value="INATIVO">INATIVO</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>
                  {editando ? 'Nova Senha (deixe em branco para não alterar)' : 'Senha'}
                </label>
                <input
                  type="password"
                  className={inputClass}
                  value={formData.senha}
                  onChange={(e) => setFormData({ ...formData, senha: e.target.value })}
                  placeholder={
                    editando
                      ? 'Deixe em branco para manter a senha atual'
                      : 'Mínimo de 8 caracteres; sem senha, não entra no sistema'
                  }
                  autoComplete="new-password"
                />
              </div>
            </div>

          </div>

          {/* RODAPÉ */}
          <div className="p-4 border-t border-gray-200 flex justify-end gap-3 bg-white">
            <button
              type="button"
              onClick={onCancelar}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={salvando}
              className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-6 py-2 rounded-lg text-sm font-medium flex items-center gap-2 disabled:opacity-50"
            >
              <Save size={16} /> {salvando ? 'Salvando...' : editando ? 'Salvar Alterações' : 'Cadastrar Usuário'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}