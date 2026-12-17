'use client';

// ==========================================
// LOGIN E CRIAÇÃO DO PRIMEIRO ADMINISTRADOR
// ==========================================
import { useEffect, useState } from 'react';
import { pedir } from '@/utils/api';

const campo =
  'w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 bg-white focus:ring-2 focus:ring-[#2d6a4f] focus:outline-none';
const rotulo = 'block text-sm font-medium text-gray-700 mb-1';

export default function LoginPage() {
  const [primeiroAcesso, setPrimeiroAcesso] = useState<boolean | null>(null);
  const [form, setForm] = useState({ nome: '', email: '', senha: '' });
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    pedir('auth/sessao')
      .then((s) => {
        if (s.usuario) window.location.replace('/inicial');
        else setPrimeiroAcesso(s.primeiroAcesso);
      })
      .catch(() => setErro('Não foi possível falar com o servidor. Recarregue a página.'));
  }, []);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      await pedir(primeiroAcesso ? 'auth/primeiro-acesso' : 'auth/login', 'POST', form);
      // Carga completa: as páginas do servidor já saem com a sessão nova
      window.location.replace('/inicial');
    } catch (error: any) {
      setErro(error.message);
      setEnviando(false);
    }
  };

  return (
    <div className="min-h-full flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <p className="text-2xl font-bold tracking-wider text-[#1b4332]">Agrologix</p>
        <h1 className="text-sm text-gray-600 mb-6">
          {primeiroAcesso
            ? 'Primeiro acesso: crie o administrador do sistema.'
            : 'Entre com o seu e-mail e senha.'}
        </h1>

        {erro && (
          <p role="alert" className="mb-4 p-3 rounded-lg text-sm bg-red-50 text-red-800 border border-red-200">
            {erro}
          </p>
        )}

        {primeiroAcesso !== null && (
          <form onSubmit={enviar} className="space-y-4">
            {primeiroAcesso && (
              <div>
                <label htmlFor="nome" className={rotulo}>Nome</label>
                <input
                  id="nome"
                  className={campo}
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  autoComplete="name"
                  required
                />
              </div>
            )}
            <div>
              <label htmlFor="email" className={rotulo}>E-mail</label>
              <input
                id="email"
                type="email"
                className={campo}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                autoComplete="username"
                required
              />
            </div>
            <div>
              <label htmlFor="senha" className={rotulo}>Senha</label>
              <input
                id="senha"
                type="password"
                className={campo}
                value={form.senha}
                onChange={(e) => setForm({ ...form, senha: e.target.value })}
                autoComplete={primeiroAcesso ? 'new-password' : 'current-password'}
                minLength={primeiroAcesso ? 8 : undefined}
                required
              />
              {primeiroAcesso && (
                <p className="text-xs text-gray-500 mt-1">Pelo menos 8 caracteres.</p>
              )}
            </div>
            <button
              type="submit"
              disabled={enviando}
              className="w-full bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2.5 rounded-lg text-sm font-bold disabled:opacity-50"
            >
              {enviando ? 'Aguarde...' : primeiroAcesso ? 'Criar administrador' : 'Entrar'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
