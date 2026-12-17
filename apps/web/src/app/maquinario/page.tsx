'use client';

import { Tractor } from 'lucide-react';
import EmBreveModulo from '@/components/EmBreveModulo';

export default function MaquinarioPage() {
  return (
    <EmBreveModulo
      titulo="Maquinários"
      descricao="Gestão de máquinas, implementos e manutenções."
      Icone={Tractor}
      corIcone="text-amber-500"
      corFundoIcone="bg-amber-50"
      voltarHref="/inicial"
      voltarTexto="Voltar para o início"
    />
  );
}