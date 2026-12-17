'use client';

import { formatarQuantidade, SETORES } from '@/utils/insumos';
import ListaLixeira from '../ListaLixeira';

export default function LixeiraInsumos() {
  return (
    <ListaLixeira
      tipo="insumos"
      titulo="Insumos"
      colunas={[
        { nome: 'Insumo', valor: (i) => i.nome },
        { nome: 'Setor', valor: (i) => SETORES[i.modulo] ?? i.modulo },
        { nome: 'Estoque', valor: (i) => formatarQuantidade(i.quantidade, i.unidade) },
      ]}
    />
  );
}
