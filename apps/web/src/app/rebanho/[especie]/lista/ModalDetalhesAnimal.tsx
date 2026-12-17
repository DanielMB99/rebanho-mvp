'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { X } from 'lucide-react';
import DetalhesAnimal from '../[id]/DetalhesAnimal';

// ==========================================
// TIPOS
// ==========================================
type ModalDetalhesAnimalProps = {
  animal: any;
  especieNome: string;
  racas: any[];
  categorias: any[];
  pastos: any[];
  formularioConfig?: any | null;
  unidadePeso?: string | null;
  unidadeArea?: string | null;
  iconeEspecie?: string | null;
  onFechar: () => void;
  onAtualizado?: () => void;
};

// ==========================================
// COMPONENTE (MODAL)
// ==========================================
export default function ModalDetalhesAnimal({
  animal,
  especieNome,
  racas,
  categorias,
  pastos,
  formularioConfig,
  unidadePeso,
  unidadeArea,
  iconeEspecie,
  onFechar,
  onAtualizado,
}: ModalDetalhesAnimalProps) {
  return (
    // VISUAL: fundo escurecido que cobre a tela (bg-black/60 + blur) e centraliza o conteúdo
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      {/* VISUAL: card do modal (branco, cantos arredondados, sombra forte, borda suave, posição relativa para o X) */}
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full overflow-hidden border border-gray-100 relative">

        {/* VISUAL: botão X de fechar no canto superior direito (cinza, hover escuro, fundo cinza claro no hover, círculo) */}
        <button
          onClick={onFechar}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full p-1 transition-colors z-10"
          title="Fechar"
        >
          <X size={22} />
        </button>

        {/* VISUAL: área rolável do conteúdo (altura máxima de 90% da tela) */}
        <div className="max-h-[90vh] overflow-y-auto">
          <DetalhesAnimal
            animal={animal}
            especieNome={especieNome}
            racas={racas}
            categorias={categorias}
            pastos={pastos}
            formularioConfig={formularioConfig}
            unidadePeso={unidadePeso}
            unidadeArea={unidadeArea}
            iconeEspecie={iconeEspecie}  // repassa o ícone personalizado da espécie
            onAtualizado={onAtualizado}
            onFechar={onFechar}          // repassa o fechar (usado pela seta de voltar)
          />
        </div>

      </div>
    </div>
  );
}