'use client';

// ==========================================
// TABELA SCROLL — PADRÃO PARA TODAS AS TABELAS
// Container com altura fixa; as linhas rolam por dentro; o cabeçalho
// (topo) e o rodapé (ações em massa) ficam fixos (sticky) na área visível.
// Uso:
//   <TabelaScroll cabecalho={<thead>...</thead>} rodape={...}>
//     <tbody>...</tbody>
//   </TabelaScroll>
// ==========================================
import React from 'react';

type Props = {
  cabecalho: React.ReactNode; // normalmente um <thead>
  children: React.ReactNode;  // normalmente um <tbody>
  rodape?: React.ReactNode;   // barra de ações em massa (fica fixa embaixo)
  // Altura máxima da área rolável (padrão: 60vh)
  alturaMax?: string;
};

export default function TabelaScroll({
  cabecalho,
  children,
  rodape,
  alturaMax = '60vh',
}: Props) {
  return (
    // VISUAL: card arredondado, sombra suave, borda clara; overflow-hidden para respeitar cantos
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

      {/* Área rolável das linhas */}
      <div className="overflow-auto" style={{ maxHeight: alturaMax }}>
        {/* VISUAL: tabela 100% da largura, texto à esquerda, fonte pequena */}
        <table className="w-full text-left text-sm border-collapse">
          {/* Cabeçalho sticky no topo da área rolável */}
          <thead className="sticky top-0 z-10 bg-gray-100 text-gray-700 shadow-[inset_0_-1px_0_0_rgb(229,231,235)]">
            {cabecalho}
          </thead>
          {children}
        </table>
      </div>

      {/* Rodapé sticky (ações em massa), sempre visível enquanto a tabela rola */}
      {rodape && (
        <div className="sticky bottom-0 z-10 border-t border-gray-200 bg-gray-50">
          {rodape}
        </div>
      )}
    </div>
  );
}