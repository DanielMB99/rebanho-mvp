'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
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
}: GraficoBarrasProps) {
  const { formatarArea, formatarPeso } = useUnidades();

  // ==========================================
  // ESTADO VAZIO
  // ==========================================
  if (!dados || dados.length === 0 || dados.every((d) => !Number(d[dataKey]))) {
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

    if (tipoUnidade === 'area') return formatarArea(numero);
    if (tipoUnidade === 'peso') return formatarPeso(numero);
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
  // O valor fica sempre escrito ao lado da barra, por isso não há tooltip:
  // ele só repetiria o número e cobriria os textos.
  const ordenados = [...dados].sort((a, b) => Number(b[dataKey]) - Number(a[dataKey]));

  return (
    <div className="w-full" style={{ height: Math.max(256, ordenados.length * 36) }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={ordenados}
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
          <Bar dataKey={dataKey} radius={[0, 8, 8, 0]} barSize={24}>
            {ordenados.map((entry, index) => (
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