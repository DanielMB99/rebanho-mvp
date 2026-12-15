'use client';

import { Users } from 'lucide-react';
import EmBreveModulo from '../EmBreveModulo';

export default function LixeiraFuncionarios() {
  return (
    <EmBreveModulo
      titulo="Lixeira - Funcionários"
      descricao="Restauração de itens excluídos do módulo de Funcionários."
      Icone={Users}
      corIcone="text-rose-500"
      corFundoIcone="bg-rose-50"
    />
  );
}