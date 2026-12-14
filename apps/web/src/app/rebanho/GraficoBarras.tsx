'use client';

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const COLORS = ['#1b4332', '#2d6a4f', '#40916c', '#52b788', '#74c69d'];

export default function GraficoBarras({ 
  dados, 
  dataKey = 'valor', 
  nameKey = 'nome',
  corBase = '#1b4332' 
}: { 
  dados: any[]; 
  dataKey?: string; 
  nameKey?: string;
  corBase?: string;
}) {
  if (!dados || dados.length === 0) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-gray-400">
        <p>Nenhum dado registrado.</p>
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={dados}
          layout="vertical"
          margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
        >
          <XAxis type="number" hide />
          <YAxis 
            type="category" 
            dataKey={nameKey} 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#4b5563', fontSize: 12 }} 
            width={100}
          />
          <Tooltip 
            cursor={{ fill: 'transparent' }}
            formatter={(value: number) => [value, dataKey]}
          />
          <Bar dataKey={dataKey} radius={[0, 4, 4, 0]} barSize={20}>
            {dados.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={index === 0 ? corBase : '#a7c4bc'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}