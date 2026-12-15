'use client';

import { useUnidades } from '../contexts/UnidadesContext';

// Componente utilitário: exibe um valor de área já convertido pela unidade ativa
export default function AreaFormatada({ areaHa }: { areaHa: number | null | undefined }) {
  const { formatarArea } = useUnidades();
  return <>{formatarArea(areaHa)}</>;
}