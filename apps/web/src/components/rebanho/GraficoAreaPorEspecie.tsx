'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import GraficoPizza from '../graficos/GraficoPizza';

// ==========================================
// TIPOS
// ==========================================
type GraficoAreaPorEspecieProps = {
  dados: any[];
};

// ==========================================
// COMPONENTE
// ==========================================
export default function GraficoAreaPorEspecie({ dados }: GraficoAreaPorEspecieProps) {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2">Ocupação de Área por Cultura</h3>
      <GraficoPizza dados={dados} />
    </div>
  );
}