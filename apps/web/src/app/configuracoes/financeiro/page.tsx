'use client';

import { CircleDollarSign } from 'lucide-react';
import EmBreveModulo from '@/components/EmBreveModulo';

export default function ConfiguracoesFinanceiro() {
  return (
    <EmBreveModulo
      titulo="Financeiro"
      descricao="Categorias de receitas e despesas."
      Icone={CircleDollarSign}
      corIcone="text-blue-600"
      corFundoIcone="bg-blue-50"
      voltarHref="/configuracoes"
      voltarTexto="Voltar para Configurações"
    />
  );
}
