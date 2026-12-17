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
// TIPOS
// ==========================================
type TipoUnidade = 'area' | 'peso' | 'numero';

type GraficoDonutProps = {
  dados: any[];
  dataKey?: string;
  nameKey?: string;
  tituloCentro?: React.ReactNode;
  tipoUnidade?: TipoUnidade;
  unidadeEspecie?: string | null;
};

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================
export default function GraficoDonut({
  dados,
  dataKey = 'area',
  nameKey = 'especie',
  tituloCentro,
  tipoUnidade = 'numero',
  unidadeEspecie,
}: GraficoDonutProps) {
  const { formatarArea, formatarPeso, formatarAreaEspecie, formatarPesoEspecie } = useUnidades();

  // ==========================================
  // ESTADO VAZIO
  // ==========================================
  if (!dados || dados.length === 0 || dados.every((d) => d[dataKey] === 0)) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-gray-400">
        <p>Nenhum dado registrado.</p>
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

    if (tipoUnidade === 'area') {
      return unidadeEspecie
        ? formatarAreaEspecie(numero, unidadeEspecie)
        : formatarArea(numero);
    }
    if (tipoUnidade === 'peso') {
      return unidadeEspecie
        ? formatarPesoEspecie(numero, unidadeEspecie)
        : formatarPeso(numero);
    }
    return String(numero);
  };

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================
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
            innerRadius={60}
            outerRadius={80}
            paddingAngle={2}
            fill="#8884d8"
          >
            {dados.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={PALETA_GRAFICOS[index % PALETA_GRAFICOS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => [formatarValor(value), nameKey]} />
          <Legend verticalAlign="bottom" height={36} />
        </PieChart>
      </ResponsiveContainer>

      {tituloCentro && (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-[-30px]">
          <span className="text-sm text-gray-500">Total</span>
          <span className="text-xl font-bold text-gray-800">{tituloCentro}</span>
        </div>
      )}
    </div>
  );
}