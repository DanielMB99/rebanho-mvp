// ==========================================
// RÓTULO DO "LOCAL" POR ESPÉCIE
// Lê o label do campo pastoId no formularioConfig (ex.: "Piquete", "Baia",
// "Galpão"). Se não houver, cai em "Pasto".
// Também devolve o rótulo de "sem local" (ex.: "SEM PIQUETE").
// ==========================================
export function rotuloLocalDaEspecie(formularioConfig: any): string {
  const secoes = formularioConfig?.secoes || [];
  for (const secao of secoes) {
    for (const campo of secao.campos || []) {
      if (campo.id === 'pastoId' && campo.label) {
        return String(campo.label).trim();
      }
    }
  }
  return 'Pasto';
}

export function rotuloSemLocal(formularioConfig: any): string {
  const rotulo = rotuloLocalDaEspecie(formularioConfig).toUpperCase();
  return `SEM ${rotulo}`;
}