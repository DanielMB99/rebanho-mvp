// ==========================================
// BUSCAS FEITAS NO SERVIDOR DO NEXT (Server Components)
// Repassa o cookie de sessão de quem abriu a página.
// ==========================================
import { cookies } from 'next/headers';
import { API_URL } from './api';

export async function buscarNoServidor(caminho: string): Promise<Response> {
  const sessao = (await cookies()).toString();
  return fetch(`${API_URL}/api/${caminho}`, {
    cache: 'no-store',
    headers: sessao ? { cookie: sessao } : {},
  });
}
