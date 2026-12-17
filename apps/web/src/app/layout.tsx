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
import { API_URL } from '@/utils/api';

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

  useEffect(() => {
    carregarBadgeLixeira();
  }, [pathname]);

  return (
    <html lang="pt-BR">
      <body className={`${inter.className} flex h-screen bg-gray-100 text-gray-900`}>
        <UnidadesProvider>

          {/* SIDEBAR */}
          <Sidebar nomeFazenda={nomeFazenda} badgeLixeira={badgeLixeira} />

          {/* ÁREA PRINCIPAL */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <Header nomeFazenda={nomeFazenda} />

            <main className="flex-1 overflow-auto p-8">
              {children}
            </main>
          </div>

        </UnidadesProvider>
      </body>
    </html>
  );
}