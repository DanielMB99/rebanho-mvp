'use client';

import { Wallet } from 'lucide-react';
import EmBreveModulo from '../EmBreveModulo';

export default function LixeiraFinanceiro() {
  return (
    <EmBreveModulo
      titulo="Lixeira - Financeiro"
      descricao="Restauração de itens excluídos do módulo Financeiro."
      Icone={Wallet}
      corIcone="text-purple-500"
      corFundoIcone="bg-purple-50"
    />
  );
}