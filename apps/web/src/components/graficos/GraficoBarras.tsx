'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  CartesianGrid,
  LabelList,
} from 'recharts';
import { useUnidades } from '../../contexts/UnidadesContext';

// ==========================================
// PALETA MULTICOLOR (embutida)
// ==========================================
const PALETA_GRAFICOS = [
  '#1b4332', '#2d6a4f', '#2563eb', '#f59e0b', '#8b5cf6',
  '#ec4899', '#06b6d4', '#ef4444', '#84cc16', '#6366f1',
];

const COR_DESTAQUE = '#1b4332';

// ==========================================
// TIPOS
// ==========================================
type TipoUnidade = 'area' | 'peso' | 'numero';

type GraficoBarrasProps = {
  dados: any[];
  dataKey?: string;
  nameKey?: string;
  corBase?: string;
  tipoUnidade?: TipoUnidade;
  unidadeEspecie?: string | null;
};

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================
export default function GraficoBarras({
  dados,
  dataKey = 'valor',
  nameKey = 'nome',
  corBase = COR_DESTAQUE,
  tipoUnidade = 'numero',
  unidadeEspecie,
}: GraficoBarrasProps) {
  const { formatarArea, formatarPeso, formatarAreaEspecie, formatarPesoEspecie } = useUnidades();

  // ==========================================
  // ESTADO VAZIO
  // ==========================================
  if (!dados || dados.length === 0) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-gray-400">
        <p>Nenhum dado registrado.</p>
      </div>
    );
  }

  // ==========================================
  // FORMATAÇÃO SEGURA DE VALOR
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
  // COR DA BARRA
  // ==========================================
  const corDaBarra = (index: number) => {
    if (index === 0) return corBase;
    return PALETA_GRAFICOS[(index + 2) % PALETA_GRAFICOS.length];
  };

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={dados}
          layout="vertical"
          margin={{ top: 5, right: 70, left: 10, bottom: 5 }}
          barCategoryGap="25%"
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey={nameKey}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#374151', fontSize: 12, fontWeight: 500 }}
            width={110}
          />
          <Tooltip
            cursor={{ fill: 'rgba(27, 67, 50, 0.06)' }}
            formatter={(value) => [formatarValor(value), dataKey]}
          />
          <Bar dataKey={dataKey} radius={[0, 8, 8, 0]} barSize={24}>
            {dados.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={corDaBarra(index)} />
            ))}
            <LabelList
              dataKey={dataKey}
              position="right"
              formatter={(value: any) => formatarValor(value)}
              style={{ fill: '#374151', fontSize: 11, fontWeight: 600 }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}