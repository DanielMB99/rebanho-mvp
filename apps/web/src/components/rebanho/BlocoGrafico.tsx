'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { ReactNode } from 'react';

// ==========================================
// TIPOS
// ==========================================
type BlocoGraficoProps = {
  titulo: string;
  children: ReactNode;
};

// ==========================================
// COMPONENTE
// ==========================================
export default function BlocoGrafico({ titulo, children }: BlocoGraficoProps) {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <h3 className="text-lg font-bold text-gray-700 mb-4 border-b pb-2">{titulo}</h3>
      {children}
    </div>
  );
}