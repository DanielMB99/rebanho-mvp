// ==========================================
// HELPERS DO MÓDULO DE SANIDADE (frontend)
// Funções puras para regras de carência e próxima dose.
// ==========================================
import type { Aplicacao } from './tipos';

// Data de hoje no formato AAAA-MM-DD (fuso local)
export const hojeISO = () => new Date().toLocaleDateString('sv-SE');

// Verifica se a aplicação ainda está dentro do período de carência
export function emCarencia(a: Aplicacao, hoje: string): boolean {
  if (!a.carenciaDias || a.carenciaDias <= 0) return false;
  const fim = new Date(a.data);
  fim.setDate(fim.getDate() + a.carenciaDias);
  return hoje < fim.toISOString().slice(0, 10);
}

// Verifica se a próxima dose já passou (atrasada)
export function proximaAtrasada(a: Aplicacao, hoje: string): boolean {
  return !!a.proximaDose && a.proximaDose < hoje;
}

// Precisa de atenção se está em carência ou com próxima dose atrasada
export function precisaDeAtencao(a: Aplicacao, hoje: string): boolean {
  return emCarencia(a, hoje) || proximaAtrasada(a, hoje);
}