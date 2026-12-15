'use client';

import { Tractor } from 'lucide-react';
import EmBreveModulo from '../EmBreveModulo';

export default function LixeiraMaquinario() {
  return (
    <EmBreveModulo
      titulo="Lixeira - Maquinário"
      descricao="Restauração de itens excluídos do módulo de Maquinário."
      Icone={Tractor}
      corIcone="text-amber-500"
      corFundoIcone="bg-amber-50"
    />
  );
}