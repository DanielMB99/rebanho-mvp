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
      // Aves e peixes pesam pouco: abaixo de 10 kg mostra até 3 casas (0.74, 0.01)
      const casas = pesoKg < 10 ? Math.max(1, (String(Number(pesoKg.toFixed(3))).split('.')[1] || '').length) : 1;
      return `${pesoKg.toFixed(casas)} kg`;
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
      formatarArea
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