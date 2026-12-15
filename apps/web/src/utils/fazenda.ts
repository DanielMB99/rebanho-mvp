// ==========================================
// NOME DA FAZENDA (personalizável)
// Default: "Fazenda Agrologix"
// Salvo no localStorage (chave agrologix_nome_fazenda)
// ==========================================

export const NOME_FAZENDA_PADRAO = 'Fazenda Agrologix';
export const CHAVE_NOME_FAZENDA = 'agrologix_nome_fazenda';
export const EVENTO_NOME_FAZENDA = 'agrologix:nome-fazenda-alterado';

// Lê o nome da fazenda (com fallback para o padrão)
export function getNomeFazenda(): string {
  if (typeof window === 'undefined') return NOME_FAZENDA_PADRAO;
  try {
    const salvo = localStorage.getItem(CHAVE_NOME_FAZENDA);
    return salvo && salvo.trim().length > 0 ? salvo.trim() : NOME_FAZENDA_PADRAO;
  } catch {
    return NOME_FAZENDA_PADRAO;
  }
}

// Salva o nome da fazenda e avisa os componentes interessados
export function setNomeFazenda(nome: string): void {
  if (typeof window === 'undefined') return;
  try {
    const valor = (nome || '').trim();
    if (valor) {
      localStorage.setItem(CHAVE_NOME_FAZENDA, valor);
    } else {
      localStorage.removeItem(CHAVE_NOME_FAZENDA);
    }
    window.dispatchEvent(new CustomEvent(EVENTO_NOME_FAZENDA, { detail: valor }));
  } catch {
    // silencioso
  }
}