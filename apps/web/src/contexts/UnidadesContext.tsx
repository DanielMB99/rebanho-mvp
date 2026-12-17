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
  const formatarPeso = (pesoKg: number | null | undefined): string => {
    if (pesoKg === null || pesoKg === undefined) return '-';
    
    if (unidadePeso === 'KG') {
      return `${pesoKg.toFixed(1)} kg`;
    } else {
      // 1 arroba = 15 kg (para bovinos)
      const arrobas = pesoKg / 15;
      return `${arrobas.toFixed(2)} @`;
    }
  };

  const formatarArea = (areaHa: number | null | undefined): string => {
    if (areaHa === null || areaHa === undefined) return '-';
    
    if (unidadeArea === 'HECTARE') {
      return `${areaHa.toFixed(1)} ha`;
    } else if (unidadeArea === 'KM2') {
      const km2 = areaHa / 100;
      return `${km2.toFixed(4)} km²`;
    } else {
      const m2 = areaHa * 10000;
      return `${m2.toLocaleString('pt-BR')} m²`;
    }
  };

  return (
    <UnidadesContext.Provider value={{
      unidadePeso,
      unidadeArea,
      setUnidadePeso,
      setUnidadeArea,
      formatarPeso,
      formatarArea,
      
      formatarPesoEspecie: (pesoKg, unidadeEspecie) => {
        const unidade = (unidadeEspecie || unidadePeso).toUpperCase();
        if (pesoKg === null || pesoKg === undefined) return '-';
        if (unidade === 'ARROBA') return `${(pesoKg / 15).toFixed(2)} @`;
        return `${pesoKg.toFixed(1)} kg`;
      },

      formatarAreaEspecie: (areaHa, unidadeEspecie) => {
        const unidade = (unidadeEspecie || unidadeArea).toUpperCase();
        if (areaHa === null || areaHa === undefined) return '-';
        if (unidade === 'KM2') return `${(areaHa / 100).toFixed(4)} km²`;
        if (unidade === 'M2') return `${(areaHa * 10000).toLocaleString('pt-BR')} m²`;
        return `${areaHa.toFixed(1)} ha`;
      },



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