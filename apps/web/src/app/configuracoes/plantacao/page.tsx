'use client';

import { Sprout } from 'lucide-react';
import EmBreveModulo from '@/components/EmBreveModulo';

export default function ConfiguracoesPlantacao() {
  return (
    <EmBreveModulo
      titulo="Plantação & Safras"
      descricao="Tipos de cultura e insumos."
      Icone={Sprout}
      corIcone="text-emerald-600"
      corFundoIcone="bg-emerald-50"
      voltarHref="/configuracoes"
      voltarTexto="Voltar para Configurações"
    />
  );
}
