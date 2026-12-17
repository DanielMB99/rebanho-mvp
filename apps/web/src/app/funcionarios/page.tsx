'use client';

import { Users } from 'lucide-react';
import EmBreveModulo from '@/components/EmBreveModulo';

export default function FuncionariosPage() {
  return (
    <EmBreveModulo
      titulo="Funcionários"
      descricao="Gestão de funcionários, cargos e atividades."
      Icone={Users}
      corIcone="text-rose-500"
      corFundoIcone="bg-rose-50"
      voltarHref="/inicial"
      voltarTexto="Voltar para o início"
    />
  );
}