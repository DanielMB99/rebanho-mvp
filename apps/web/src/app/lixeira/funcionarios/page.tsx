'use client';

import ListaLixeira from '../ListaLixeira';

export default function LixeiraFuncionarios() {
  return (
    <ListaLixeira
      tipo="funcionarios"
      titulo="Funcionários"
      colunas={[
        { nome: 'Nome', valor: (f) => f.nome },
        { nome: 'Cargo', valor: (f) => f.cargo || '-' },
      ]}
    />
  );
}
