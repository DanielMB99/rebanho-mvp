'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useUnidades } from '../../contexts/UnidadesContext';

// ==========================================
// PALETA MULTICOLOR (embutida)
// ==========================================
const PALETA_GRAFICOS = [
  '#1b4332', '#2d6a4f', '#2563eb', '#f59e0b', '#8b5cf6',
  '#ec4899', '#06b6d4', '#ef4444', '#84cc16', '#6366f1',
];

// ==========================================
// TIPO DAS PROPS
// ==========================================
type GraficoPizzaProps = {
  dados: any[];
  dataKey?: string;
  nameKey?: string;
  unidadeEspecie?: string | null;
};

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================
export default function GraficoPizza({
  dados,
  dataKey = 'area',
  nameKey = 'especie',
  unidadeEspecie,
}: GraficoPizzaProps) {
  const { formatarArea, formatarAreaEspecie } = useUnidades();

  // ==========================================
  // ESTADO VAZIO
  // ==========================================
  if (!dados || dados.length === 0 || dados.every((d) => d[dataKey] === 0)) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-gray-400">
        <p>Nenhuma área ocupada registrada.</p>
        <p className="text-xs">Cadastre pastos ativos para ver o gráfico.</p>
      </div>
    );
  }

  // ==========================================
  // FORMATAÇÃO SEGURA DO VALOR DO TOOLTIP
  // ==========================================
  const formatarValor = (valor: unknown): string => {
    if (valor === null || valor === undefined) return '-';
    const numero = typeof valor === 'number' ? valor : Number(valor);
    if (Number.isNaN(numero)) return String(valor);
    return unidadeEspecie
      ? formatarAreaEspecie(numero, unidadeEspecie)
      : formatarArea(numero);
  };

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={dados}
            dataKey={dataKey}
            nameKey={nameKey}
            cx="50%"
            cy="50%"
            outerRadius={80}
            fill="#8884d8"
            label={({ name, percent }) => `${name ?? '-'} ${((percent ?? 0) * 100).toFixed(0)}%`}
          >
            {dados.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={PALETA_GRAFICOS[index % PALETA_GRAFICOS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => [formatarValor(value), 'Área']} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}