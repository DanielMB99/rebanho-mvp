'use client';

import { Tractor } from 'lucide-react';
import EmBreveModulo from '@/components/EmBreveModulo';

export default function ConfiguracoesMaquinarios() {
  return (
    <EmBreveModulo
      titulo="Maquinários"
      descricao="Tipos de máquinas e implementos."
      Icone={Tractor}
      corIcone="text-orange-600"
      corFundoIcone="bg-orange-50"
      voltarHref="/configuracoes"
      voltarTexto="Voltar para Configurações"
    />
  );
}
