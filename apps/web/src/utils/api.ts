// ==========================================
// ENDEREÇO BASE DA API
// - No navegador: vazio (mesma origem). O Next repassa /api/* ao backend
//   através do rewrite definido em next.config.ts.
// - No servidor (Server Components): chama o backend diretamente.
// ==========================================
export const API_URL =
  typeof window === 'undefined'
    ? process.env.API_INTERNAL_URL || 'http://127.0.0.1:3333'
    : '';

// Chama a API, devolve o JSON e lança Error com a mensagem do servidor
export async function pedir(caminho: string, metodo = 'GET', corpo?: unknown): Promise<any> {
  const res = await fetch(`${API_URL}/api/${caminho}`, {
    method: metodo,
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  const dados = res.status === 204 ? null : await res.json().catch(() => ({}));
  if (res.status === 401 && !caminho.startsWith('auth/')) window.location.replace('/login');
  if (!res.ok) throw new Error(dados?.error || 'Erro ao falar com o servidor.');
  return dados;
}
