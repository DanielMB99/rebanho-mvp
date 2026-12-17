'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// ==========================================
// TIPOS E DEFINIÇÕES
// ==========================================
type UnidadePeso = 'KG' | 'ARROBA';
type UnidadeArea = 'HECTARE' | 'KM2' | 'M2';

interface UnidadesContextType {
  unidadePeso: UnidadePeso;
  unidadeArea: UnidadeArea;
  setUnidadePeso: (u: UnidadePeso) => void;
  setUnidadeArea: (u: UnidadeArea) => void;
  // Funções de conversão
  formatarPeso: (pesoKg: number | null | undefined) => string;
  formatarArea: (areaHa: number | null | undefined) => string;
  formatarPesoEspecie: (pesoKg: number | null | undefined, unidadeEspecie?: string | null) => string;
  formatarAreaEspecie: (areaHa: number | null | undefined, unidadeEspecie?: string | null) => string;
}

// ==========================================
// CONTEXTO
// ==========================================
const UnidadesContext = createContext<UnidadesContextType | undefined>(undefined);

// ==========================================
// PROVEDOR DO CONTEXTO
// ==========================================
export function UnidadesProvider({ children }: { children: ReactNode }) {
  const [unidadePeso, setUnidadePesoState] = useState<UnidadePeso>('KG');
  const [unidadeArea, setUnidadeAreaState] = useState<UnidadeArea>('HECTARE');

  // Carrega as preferências do localStorage ao iniciar
  useEffect(() => {
    const pesoSalvo = localStorage.getItem('agrologix_unidade_peso') as UnidadePeso;
    const areaSalva = localStorage.getItem('agrologix_unidade_area') as UnidadeArea;
    
    if (pesoSalvo) setUnidadePesoState(pesoSalvo);
    if (areaSalva) setUnidadeAreaState(areaSalva);
  }, []);

  // Salva as preferências no localStorage
  const setUnidadePeso = (u: UnidadePeso) => {
    setUnidadePesoState(u);
    localStorage.setItem('agrologix_unidade_peso', u);
  };

  const setUnidadeArea = (u: UnidadeArea) => {
    setUnidadeAreaState(u);
    localStorage.setItem('agrologix_unidade_area', u);
  };

  // ==========================================
  // FUNÇÕES DE CONVERSÃO E FORMATAÇÃO
  // ==========================================
  // A unidade da espécie vale quando existe; senão, a unidade geral
  const formatarPesoEspecie = (
    pesoKg: number | null | undefined,
    unidadeEspecie?: string | null
  ): string => {
    if (pesoKg === null || pesoKg === undefined) return '-';
    // 1 arroba = 15 kg (para bovinos)
    if ((unidadeEspecie || unidadePeso) === 'ARROBA') return `${(pesoKg / 15).toFixed(2)} @`;
    // Aves e peixes pesam pouco: abaixo de 10 kg mostra até 3 casas (0.74, 0.01)
    const casas = pesoKg < 10 ? Math.max(1, (String(Number(pesoKg.toFixed(3))).split('.')[1] || '').length) : 1;
    return `${pesoKg.toFixed(casas)} kg`;
  };

  const formatarAreaEspecie = (
    areaHa: number | null | undefined,
    unidadeEspecie?: string | null
  ): string => {
    if (areaHa === null || areaHa === undefined) return '-';
    const unidade = unidadeEspecie || unidadeArea;
    if (unidade === 'KM2') return `${(areaHa / 100).toFixed(4)} km²`;
    if (unidade === 'M2') return `${(areaHa * 10000).toLocaleString('pt-BR', { maximumFractionDigits: 0 })} m²`;
    return `${areaHa.toFixed(1)} ha`;
  };

  const formatarPeso = (pesoKg: number | null | undefined) => formatarPesoEspecie(pesoKg);
  const formatarArea = (areaHa: number | null | undefined) => formatarAreaEspecie(areaHa);

  return (
    <UnidadesContext.Provider value={{
      unidadePeso,
      unidadeArea,
      setUnidadePeso,
      setUnidadeArea,
      formatarPeso,
      formatarArea,
      formatarPesoEspecie,
      formatarAreaEspecie,
    }}>
      {children}
    </UnidadesContext.Provider>
  );
}

// ==========================================
// HOOK PARA USAR O CONTEXTO
// ==========================================
export function useUnidades() {
  const context = useContext(UnidadesContext);
  if (!context) {
    throw new Error('useUnidades deve ser usado dentro de um UnidadesProvider');
  }
  return context;
}