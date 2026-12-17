// BOVINO vira "Bovinos"; ABELHAS, AVES e PEIXES já estão no plural
export function nomeNoPlural(nome: string): string {
  const texto = nome.charAt(0).toUpperCase() + nome.slice(1).toLowerCase();
  return texto.endsWith('s') ? texto : `${texto}s`;
}
