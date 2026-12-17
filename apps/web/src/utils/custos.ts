// ==========================================
// RÓTULOS E CONTAS DE CUSTOS
// ==========================================
export const CLASSES = [
  { valor: 'INSUMO', label: 'Insumo' },
  { valor: 'PRODUCAO_PROPRIA', label: 'Produção própria' },
  { valor: 'MAO_DE_OBRA', label: 'Mão de obra' },
  { valor: 'MAQUINA', label: 'Máquina' },
  { valor: 'SERVICO', label: 'Serviço' },
];

export const RATEIOS = [
  { valor: 'IGUAL', label: 'Igual por cabeça' },
  { valor: 'POR_PESO', label: 'Por peso' },
  { valor: 'POR_CONSUMO', label: 'Por consumo' },
  { valor: 'MANUAL', label: 'Manual (R$ por animal)' },
];

export const ALVOS = [
  { valor: 'TODOS', label: 'Todos os animais' },
  { valor: 'LOTE', label: 'Um lote' },
  { valor: 'CICLO', label: 'Um ciclo' },
  { valor: 'PASTO', label: 'Um pasto' },
  { valor: 'ANIMAL', label: 'Um animal' },
];

export function formatarReais(valor: string | number): string {
  return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Soma em centavos para não acumular erro de ponto flutuante
export function somarReais(valores: (string | number)[]): number {
  return valores.reduce<number>((acc, v) => acc + Math.round(Number(v || 0) * 100), 0) / 100;
}
