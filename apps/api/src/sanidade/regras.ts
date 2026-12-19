// ==========================================
// SANIDADE — REGRAS PURAS
// Recebem dados puros (datas em AAAA-MM-DD) e dizem:
// - se um animal está em carência (não pode ser vendido/abatido)
// - quais próximas doses estão atrasadas ou vencendo
// - quais itens de estoque sanitário estão abaixo do mínimo
// ==========================================

export const OPCOES = {
  via: ['INTRAMUSCULAR', 'SUBCUTANEA', 'INTRADERMICA', 'ORAL', 'TOPICA', 'INTRANASAL', 'OUTRA'],
  destino: ['ANIMAL', 'LOTE', 'CICLO', 'PASTO', 'GRUPO', 'TODOS'],
  rateio: ['IGUAL', 'POR_PESO', 'POR_CONSUMO', 'MANUAL'],
};

export type Aplicacao = {
  id: string;
  data: string;           // AAAA-MM-DD
  carenciaDias: number | null;
  proximaDose: string | null; // AAAA-MM-DD
  deletado?: boolean;
};

// Soma dias a uma data AAAA-MM-DD e devolve AAAA-MM-DD
export function somarDias(data: string, dias: number): string {
  const [a, m, d] = data.split('-').map(Number);
  const dt = new Date(Date.UTC(a, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + dias);
  return dt.toISOString().slice(0, 10);
}

// Diferença em dias (b - a)
export function diferencaDias(a: string, b: string): number {
  const [a1, m1, d1] = a.split('-').map(Number);
  const [a2, m2, d2] = b.split('-').map(Number);
  const da = Date.UTC(a1, m1 - 1, d1);
  const db = Date.UTC(a2, m2 - 1, d2);
  return Math.round((db - da) / 86400000);
}

// Data em que a carência termina (inclusive). null se não há carência.
export function fimDaCarencia(data: string, carenciaDias: number | null): string | null {
  if (!carenciaDias || carenciaDias <= 0) return null;
  return somarDias(data, carenciaDias);
}

// O animal está em carência hoje?
// Regra: se hoje < fimDaCarencia, está em carência.
export function emCarencia(data: string, carenciaDias: number | null, hoje: string): boolean {
  const fim = fimDaCarencia(data, carenciaDias);
  if (!fim) return false;
  return hoje < fim;
}

// Dias restantes de carência (0 se já passou ou não há)
export function diasRestantesCarencia(
  data: string,
  carenciaDias: number | null,
  hoje: string
): number {
  const fim = fimDaCarencia(data, carenciaDias);
  if (!fim) return 0;
  const d = diferencaDias(hoje, fim);
  return d > 0 ? d : 0;
}

export type AlertaProximaDose = {
  aplicacaoId: string;
  proximaDose: string;
  diasParaVencer: number; // negativo = atrasada
  atrasada: boolean;
};

// Próximas doses dentro da janela (padrão 30 dias) ou já atrasadas
export function alertasProximasDoses(
  aplicacoes: Aplicacao[],
  hoje: string,
  janelaDias = 30
): AlertaProximaDose[] {
  const alertas: AlertaProximaDose[] = [];
  for (const a of aplicacoes) {
    if (a.deletado) continue;
    if (!a.proximaDose) continue;
    const dias = diferencaDias(hoje, a.proximaDose);
    const atrasada = dias < 0;
    if (atrasada || dias <= janelaDias) {
      alertas.push({
        aplicacaoId: a.id,
        proximaDose: a.proximaDose,
        diasParaVencer: dias,
        atrasada,
      });
    }
  }
  return alertas.sort((x, y) => x.diasParaVencer - y.diasParaVencer);
}

// Calcula a próxima dose a partir de uma periodicidade em dias configurada no insumo
export function calcularProximaDose(data: string, periodicidadeDias: number | null): string | null {
  if (!periodicidadeDias || periodicidadeDias <= 0) return null;
  return somarDias(data, periodicidadeDias);
}

// Verifica se um animal (ou grupo) pode ser vendido/abatido hoje (sem carência ativa)
export function podeVender(
  aplicacoes: Aplicacao[],
  hoje: string
): { ok: boolean; motivo?: string; liberaEm?: string } {
  let maiorFim: string | null = null;
  for (const a of aplicacoes) {
    if (a.deletado) continue;
    if (!emCarencia(a.data, a.carenciaDias, hoje)) continue;
    const fim = fimDaCarencia(a.data, a.carenciaDias);
    if (fim && (!maiorFim || fim > maiorFim)) maiorFim = fim;
  }
  if (!maiorFim) return { ok: true };
  return {
    ok: false,
    motivo: 'Animal em período de carência.',
    liberaEm: maiorFim,
  };
}