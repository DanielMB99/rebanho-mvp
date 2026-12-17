'use client';

import { Sprout } from 'lucide-react';
import EmBreveModulo from '@/components/EmBreveModulo';

export default function PlantacaoPage() {
  return (
    <EmBreveModulo
      titulo="Plantação & Safras"
      descricao="Gestão de plantação, safras, talhões e culturas."
      Icone={Sprout}
      corIcone="text-green-500"
      corFundoIcone="bg-green-50"
      voltarHref="/inicial"
      voltarTexto="Voltar para o início"
    />
  );
}