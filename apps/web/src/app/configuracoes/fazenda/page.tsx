'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Save, CheckCircle, AlertCircle } from 'lucide-react';
import { setNomeFazenda } from '../../../utils/fazenda';
import { API_URL } from '@/utils/api';

// ==========================================
// COMPONENTE
// ==========================================
export default function ConfiguracoesFazenda() {
  const [formData, setFormData] = useState({
    nome: '',
    cidade: '',
    estado: '',
    telefone: '',
    email: '',
    cnpj: '',
    inscricaoEstadual: '',
  });

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState({ texto: '', tipo: '' });

  // ==========================================
  // CARREGA OS DADOS DA FAZENDA
  // ==========================================
  const carregarFazenda = async () => {
    setCarregando(true);
    try {
      const res = await fetch(`${API_URL}/api/fazenda`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setFormData({
          nome: data.nome || '',
          cidade: data.cidade || '',
          estado: data.estado || '',
          telefone: data.telefone || '',
          email: data.email || '',
          cnpj: data.cnpj || '',
          inscricaoEstadual: data.inscricaoEstadual || '',
        });
      }
    } catch {
      // mantém defaults
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarFazenda();
  }, []);

  // ==========================================
  // SALVAR
  // ==========================================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensagem({ texto: '', tipo: '' });

    if (!formData.nome.trim()) {
      setMensagem({ texto: 'Informe o nome da fazenda.', tipo: 'erro' });
      return;
    }

    setSalvando(true);
    try {
      const res = await fetch(`${API_URL}/api/fazenda`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Erro ao salvar a fazenda.');
      }

      const data = await res.json();
      // Atualiza o nome no localStorage/header/sidebar em tempo real
      setNomeFazenda(data.nome || formData.nome);

      setMensagem({ texto: 'Dados da fazenda salvos com sucesso!', tipo: 'sucesso' });
    } catch (error: any) {
      setMensagem({ texto: error.message || 'Erro ao salvar a fazenda.', tipo: 'erro' });
    } finally {
      setSalvando(false);
    }
  };

  const inputClass =
    'w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 bg-white focus:ring-2 focus:ring-[#2d6a4f] focus:outline-none';
  const labelClass = 'block text-xs font-semibold text-gray-600 uppercase mb-1';

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">

      {/* CABEÇALHO */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-center gap-4">
        <Link href="/configuracoes" className="text-gray-400 hover:text-gray-800 transition-colors">
          <ArrowLeft size={28} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Configurações da Fazenda</h1>
          <p className="text-sm text-gray-500">
            Dados da propriedade e informações de contato. O nome aparece no cabeçalho do sistema.
          </p>
        </div>
      </div>

      {/* MENSAGEM */}
      {mensagem.texto && (
        <div
          className={`p-4 rounded-lg text-sm font-medium flex items-center gap-2 border ${
            mensagem.tipo === 'sucesso'
              ? 'bg-green-50 text-green-800 border-green-200'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          {mensagem.tipo === 'sucesso' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          {mensagem.texto}
        </div>
      )}

      {/* FORMULÁRIO */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        {carregando ? (
          <p className="text-gray-400 italic">Carregando dados da fazenda...</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className={labelClass}>Nome da Fazenda *</label>
                <input
                  type="text"
                  className={inputClass}
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  placeholder="EX: FAZENDA AGROLOGIX"
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Cidade</label>
                <input
                  type="text"
                  className={inputClass}
                  value={formData.cidade}
                  onChange={(e) => setFormData({ ...formData, cidade: e.target.value })}
                  placeholder="EX: RIBEIRÃO PRETO"
                />
              </div>

              <div>
                <label className={labelClass}>Estado (UF)</label>
                <input
                  type="text"
                  className={`${inputClass} uppercase`}
                  value={formData.estado}
                  onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                  placeholder="EX: SP"
                  maxLength={2}
                />
              </div>

              <div>
                <label className={labelClass}>Telefone</label>
                <input
                  type="text"
                  className={inputClass}
                  value={formData.telefone}
                  onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                  placeholder="EX: (16) 99999-0000"
                />
              </div>

              <div>
                <label className={labelClass}>E-mail</label>
                <input
                  type="email"
                  className={inputClass}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="EX: contato@fazenda.com"
                />
              </div>

              <div>
                <label className={labelClass}>CNPJ</label>
                <input
                  type="text"
                  className={inputClass}
                  value={formData.cnpj}
                  onChange={(e) => setFormData({ ...formData, cnpj: e.target.value })}
                  placeholder="00.000.000/0000-00"
                />
              </div>

              <div>
                <label className={labelClass}>Inscrição Estadual</label>
                <input
                  type="text"
                  className={inputClass}
                  value={formData.inscricaoEstadual}
                  onChange={(e) =>
                    setFormData({ ...formData, inscricaoEstadual: e.target.value })
                  }
                  placeholder="Nº da IE"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Link
                href="/configuracoes"
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium"
              >
                Cancelar
              </Link>
              <button
                type="submit"
                disabled={salvando}
                className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-6 py-2 rounded-lg text-sm font-medium flex items-center gap-2 disabled:opacity-50"
              >
                <Save size={16} /> {salvando ? 'Salvando...' : 'Salvar Dados'}
              </button>
            </div>

          </form>
        )}
      </div>
    </div>
  );
}