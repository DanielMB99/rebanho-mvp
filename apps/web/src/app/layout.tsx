'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState, useEffect } from 'react';
import { Inter } from 'next/font/google';
import { usePathname } from 'next/navigation';
import './globals.css';

import { UnidadesProvider } from '../contexts/UnidadesContext';
import Sidebar from '../components/layout/Sidebar';
import Header from '../components/layout/Header';
import {
  getNomeFazenda,
  NOME_FAZENDA_PADRAO,
  EVENTO_NOME_FAZENDA,
} from '../utils/fazenda';
import { API_URL, pedir } from '@/utils/api';

const inter = Inter({ subsets: ['latin'] });

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const [badgeLixeira, setBadgeLixeira] = useState<number>(0);
  const [usuario, setUsuario] = useState<{ nome: string } | null>(null);
  const naTelaDeLogin = pathname === '/login';
  const [nomeFazenda, setNomeFazendaState] = useState<string>(NOME_FAZENDA_PADRAO);

  // ==========================================
  // NOME DA FAZENDA (localStorage + evento)
  // ==========================================
  useEffect(() => {
    setNomeFazendaState(getNomeFazenda());

    const onAlterou = () => setNomeFazendaState(getNomeFazenda());
    window.addEventListener(EVENTO_NOME_FAZENDA, onAlterou as any);
    return () => window.removeEventListener(EVENTO_NOME_FAZENDA, onAlterou as any);
  }, []);

  // ==========================================
  // BADGE DA LIXEIRA (contagem de itens excluídos)
  // ==========================================
  const carregarBadgeLixeira = async () => {
    try {
      let total = 0;

      const resAnimais = await fetch(`${API_URL}/api/lixeira/animais`);
      if (resAnimais.ok) total += (await resAnimais.json()).length;

      const resPastos = await fetch(`${API_URL}/api/lixeira/pastos`);
      if (resPastos.ok) total += (await resPastos.json()).length;

      setBadgeLixeira(total);
    } catch {
      // silencioso
    }
  };

  // ==========================================
  // SESSÃO: confere a cada página; se expirou, volta ao login
  // ==========================================
  useEffect(() => {
    if (naTelaDeLogin) return;
    pedir('auth/sessao')
      .then((sessao) => {
        if (!sessao.usuario) {
          window.location.replace('/login');
          return;
        }
        setUsuario(sessao.usuario);
        carregarBadgeLixeira();
      })
      .catch(() => {
        // API fora do ar: a própria página mostra o erro
      });
  }, [pathname, naTelaDeLogin]);

  const sair = async () => {
    await pedir('auth/logout', 'POST').catch(() => {});
    window.location.replace('/login');
  };

  if (naTelaDeLogin) {
    return (
      <html lang="pt-BR">
        <body className={`${inter.className} h-screen bg-gray-100 text-gray-900`}>{children}</body>
      </html>
    );
  }

  return (
    <html lang="pt-BR">
      <body className={`${inter.className} flex h-screen bg-gray-100 text-gray-900`}>
        <UnidadesProvider>

          {/* SIDEBAR */}
          <Sidebar nomeFazenda={nomeFazenda} badgeLixeira={badgeLixeira} />

          {/* ÁREA PRINCIPAL */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <Header nomeFazenda={nomeFazenda} nomeUsuario={usuario?.nome} onSair={sair} />

            <main className="flex-1 overflow-auto p-8">
              {children}
            </main>
          </div>

        </UnidadesProvider>
      </body>
    </html>
  );
}