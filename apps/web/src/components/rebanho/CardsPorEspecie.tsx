'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import IconeEspecie from '../IconeEspecie';
import AreaFormatada from '../AreaFormatada';
import { nomeNoPlural } from '@/utils/especies';

// ==========================================
// TIPOS
// ==========================================
type EspecieComEstatisticas = {
  id: string;
  nome: string;
  icone?: string | null;
  estatisticas: {
    totalAnimais: number;
    animaisAtivos: number;
    animaisBloqueados: number;
    animaisInativos: number;
    animaisVendidos: number;
    animaisMortos: number;
    animaisTransferidos: number;
    animaisEmTratamento: number;
    animaisEmQuarentena: number;
    areaOcupada: number;
    taxaLotacao: number | string;
  };
};

type CardsPorEspecieProps = {
  especies: EspecieComEstatisticas[];
};

// ==========================================
// COMPONENTE
// ==========================================
export default function CardsPorEspecie({ especies }: CardsPorEspecieProps) {
  const [indice, setIndice] = useState(0);

  if (!especies || especies.length === 0) {
    return (
      <div className="text-center py-10 text-gray-400 italic">
        Nenhuma espécie cadastrada. Cadastre uma espécie em Configurações.
      </div>
    );
  }

  const VISIVEIS = 3;
  const total = especies.length;

  // Loop 360°: avança/volta 1 card; ao passar do fim, volta ao início e vice-versa.
  const avancar = () => setIndice((prev) => (prev + 1) % total);
  const voltar = () => setIndice((prev) => (prev - 1 + total) % total);

  // Monta as 3 posições visíveis com wrap-around
  const especiesVisiveis = Array.from({ length: Math.min(VISIVEIS, total) }, (_, i) => {
    return especies[(indice + i) % total];
  });

  return (
    <div className="relative px-10">

      {/* ==========================================
          SETA ESQUERDA (pílula verde, altura da tabela)
          ========================================== */}
      <button
        onClick={voltar}
        className="absolute left-0 top-1/2 -translate-y-1/2 z-10 h-12 w-7 rounded-full bg-[#1b4332] hover:bg-[#2d6a4f] text-white shadow-md flex items-center justify-center transition-colors"
        aria-label="Anterior"
      >
        <ChevronLeft size={18} />
      </button>

      {/* ==========================================
          SETA DIREITA (pílula verde, altura da tabela)
          ========================================== */}
      <button
        onClick={avancar}
        className="absolute right-0 top-1/2 -translate-y-1/2 z-10 h-12 w-7 rounded-full bg-[#1b4332] hover:bg-[#2d6a4f] text-white shadow-md flex items-center justify-center transition-colors"
        aria-label="Próximo"
      >
        <ChevronRight size={18} />
      </button>

      {/* ==========================================
          TABELAS VISÍVEIS (3 por vez)
          ========================================== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {especiesVisiveis.map((esp, i) => (
          <div key={`${esp.id}-${i}`} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <h4 className="text-md font-bold text-[#1b4332] mb-3 border-b pb-2 flex items-center gap-2">
              <IconeEspecie
                icone={esp.icone || undefined}
                nomeEspecie={esp.nome}
                tamanho={24}
              />
              <span className="capitalize">
                {nomeNoPlural(esp.nome)}
              </span>
            </h4>

            <div className="space-y-2 text-sm text-gray-700">
              <div className="flex justify-between">
                <span>Total:</span>
                <span className="font-bold">{esp.estatisticas.totalAnimais}</span>
              </div>
              <div className="flex justify-between">
                <span>Ativos:</span>
                <span className="font-bold text-green-600">{esp.estatisticas.animaisAtivos}</span>
              </div>
              <div className="flex justify-between">
                <span>Bloqueados:</span>
                <span className="font-bold text-red-600">{esp.estatisticas.animaisBloqueados}</span>
              </div>
              <div className="flex justify-between">
                <span>Inativos:</span>
                <span className="font-bold text-gray-500">{esp.estatisticas.animaisInativos}</span>
              </div>
              <div className="flex justify-between">
                <span>Vendidos:</span>
                <span className="font-bold">{esp.estatisticas.animaisVendidos}</span>
              </div>
              <div className="flex justify-between">
                <span>Área:</span>
                <span className="font-bold">
                  <AreaFormatada areaHa={esp.estatisticas.areaOcupada} />
                </span>
              </div>
              <div className="flex justify-between">
                <span>Lotação:</span>
                <span className="font-bold">{esp.estatisticas.taxaLotacao} UA/ha</span>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}