// ==========================================
// HELPERS VISUAIS DA LISTA DE ANIMAIS (cards)
// ==========================================

// ------------------------------------------
// Tema do card por situação
// Retorna classes Tailwind para:
// - border: cor da borda do card
// - body: fundo do corpo do card
// - header: gradiente do cabeçalho colorido
// ------------------------------------------
export function temaCardAnimalLista(animal: any) {
  const sit = String(animal?.situacao || '').toUpperCase();

  // SAUDÁVEL: verde
  if (sit === 'SAUDÁVEL') {
    return {
      border: 'border-green-200',
      body: 'bg-green-50/50',
      header: 'bg-gradient-to-r from-green-600 to-green-500',
    };
  }

  // EM TRATAMENTO / EM QUARENTENA: amarelo
  if (sit === 'EM TRATAMENTO' || sit === 'EM QUARENTENA') {
    return {
      border: 'border-yellow-200',
      body: 'bg-yellow-50/50',
      header: 'bg-gradient-to-r from-yellow-600 to-yellow-500',
    };
  }

  // VENDIDO: cinza
  if (sit === 'VENDIDO') {
    return {
      border: 'border-gray-300',
      body: 'bg-gray-50',
      header: 'bg-gradient-to-r from-gray-600 to-gray-500',
    };
  }

  // MORTO / TRANSFERIDO: vermelho
  if (sit === 'MORTO' || sit === 'TRANSFERIDO') {
    return {
      border: 'border-red-200',
      body: 'bg-red-50/50',
      header: 'bg-gradient-to-r from-red-700 to-red-600',
    };
  }

  // Fallback: cinza neutro
  return {
    border: 'border-gray-200',
    body: 'bg-white',
    header: 'bg-gradient-to-r from-slate-600 to-slate-500',
  };
}