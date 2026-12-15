'use client';

import { useUnidades } from '../contexts/UnidadesContext';

export default function PesoFormatado({ pesoKg }: { pesoKg: number | null | undefined }) {
  const { formatarPeso } = useUnidades();
  return <>{formatarPeso(pesoKg)}</>;
}