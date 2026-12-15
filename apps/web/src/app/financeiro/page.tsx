'use client';

import { CircleDollarSign } from 'lucide-react';
import EmBreveModulo from '@/components/EmBreveModulo';

export default function FinanceiroPage() {
  return (
    <EmBreveModulo
      titulo="Financeiro"
      descricao="Controle de receitas, despesas e fluxo de caixa."
      Icone={CircleDollarSign}
      corIcone="text-purple-500"
      corFundoIcone="bg-purple-50"
      voltarHref="/"
      voltarTexto="Voltar para a Visão Geral"
    />
  );
}