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
  CartesianGrid,
  LabelList,
} from 'recharts';
import { useUnidades } from '../../contexts/UnidadesContext';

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
  const { formatarAreaEspecie, formatarPesoEspecie } = useUnidades();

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

    if (tipoUnidade === 'area') return formatarAreaEspecie(numero, unidadeEspecie);
    if (tipoUnidade === 'peso') return formatarPesoEspecie(numero, unidadeEspecie);
    return String(numero);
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
          margin={{ top: 5, right: 90, left: 10, bottom: 5 }}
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
          <Bar dataKey={dataKey} fill={corBase} radius={[0, 8, 8, 0]} barSize={24}>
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