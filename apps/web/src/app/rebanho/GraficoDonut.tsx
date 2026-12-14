'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

// Paleta de cores padrão do Agrologix
const COLORS = ['#1b4332', '#2d6a4f', '#40916c', '#52b788', '#74c69d', '#95d5b2'];

export default function GraficoDonut({ 
  dados, 
  dataKey = 'area', 
  nameKey = 'especie',
  tituloCentro 
}: { 
  dados: any[]; 
  dataKey?: string; 
  nameKey?: string;
  tituloCentro?: string;
}) {
  if (!dados || dados.length === 0 || dados.every(d => d[dataKey] === 0)) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-gray-400">
        <p>Nenhum dado registrado.</p>
      </div>
    );
  }

  return (
    <div className="h-64 w-full relative">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={dados}
            dataKey={dataKey}
            nameKey={nameKey}
            cx="50%"
            cy="50%"
            innerRadius={60} // Furo no meio (Donut)
            outerRadius={80}
            paddingAngle={2}
            fill="#8884d8"
          >
            {dados.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value: number) => [value, nameKey]} />
          <Legend verticalAlign="bottom" height={36} />
        </PieChart>
      </ResponsiveContainer>
      
      {/* Texto no centro do Donut */}
      {tituloCentro && (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-[-30px]">
          <span className="text-sm text-gray-500">Total</span>
          <span className="text-xl font-bold text-gray-800">{tituloCentro}</span>
        </div>
      )}
    </div>
  );
}