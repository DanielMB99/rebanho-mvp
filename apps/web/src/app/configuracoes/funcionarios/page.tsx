'use client';

import { Users } from 'lucide-react';
import EmBreveModulo from '@/components/EmBreveModulo';

export default function ConfiguracoesFuncionarios() {
  return (
    <EmBreveModulo
      titulo="Funcionários"
      descricao="Cargos e funções."
      Icone={Users}
      corIcone="text-purple-600"
      corFundoIcone="bg-purple-50"
      voltarHref="/configuracoes"
      voltarTexto="Voltar para Configurações"
    />
  );
}
