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
