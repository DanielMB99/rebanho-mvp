'use client';

import { Package } from 'lucide-react';
import EmBreveModulo from '@/components/EmBreveModulo';

export default function InsumosPage() {
  return (
    <EmBreveModulo
      titulo="Insumos"
      descricao="Catálogo e estoque de insumos."
      Icone={Package}
      corIcone="text-amber-600"
      corFundoIcone="bg-amber-50"
      voltarHref="/inicial"
      voltarTexto="Voltar para o início"
    />
  );
}
