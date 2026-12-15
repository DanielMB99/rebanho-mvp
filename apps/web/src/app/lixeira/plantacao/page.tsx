'use client';

import { Sprout } from 'lucide-react';
import EmBreveModulo from '../EmBreveModulo';

export default function LixeiraPlantacao() {
  return (
    <EmBreveModulo
      titulo="Lixeira - Plantação"
      descricao="Restauração de itens excluídos do módulo de Plantação."
      Icone={Sprout}
      corIcone="text-green-500"
      corFundoIcone="bg-green-50"
    />
  );
}