'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

// Cores para as fatias do gráfico
const COLORS = ['#1b4332', '#2d6a4f', '#40916c', '#52b788', '#74c69d', '#95d5b2'];

export default function GraficoPizza({ dados }: { dados: any[] }) {
  // Se não houver dados ou todos os valores forem zero, mostra mensagem
  if (!dados || dados.length === 0 || dados.every(d => d.area === 0)) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-gray-400">
        <p>Nenhuma área ocupada registrada.</p>
        <p className="text-xs">Cadastre pastos ativos para ver o gráfico.</p>
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={dados}
            dataKey="area"
            nameKey="especie"
            cx="50%"
            cy="50%"
            outerRadius={80}
            fill="#8884d8"
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
          >
            {dados.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value: number) => [`${value} ha`, 'Área']} 
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}