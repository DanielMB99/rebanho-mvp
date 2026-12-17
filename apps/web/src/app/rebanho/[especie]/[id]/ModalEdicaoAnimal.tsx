'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
// Ícone X (fechar) do lucide
import { X } from 'lucide-react';
// Formulário de animal (usado em modo edição dentro do modal)
import FormularioAnimal from '../../../../components/animal/FormularioAnimal';

// ==========================================
// TIPOS
// ==========================================
// Props do modal de edição: animal, espécie, auxiliares e callbacks
type ModalEdicaoAnimalProps = {
  animal: any;
  especieNome: string;
  especieId: string;
  racas: any[];
  categorias: any[];
  pastos: any[];
  formularioConfig?: any | null;
  unidadePeso?: string | null;
  unidadeArea?: string | null;
  onFechar: () => void;
  onSalvo: () => void;
};

// ==========================================
// COMPONENTE (MODAL)
// ==========================================
export default function ModalEdicaoAnimal({
  animal,
  especieNome,
  especieId,
  racas,
  categorias,
  pastos,
  formularioConfig,
  unidadePeso,
  unidadeArea,
  onFechar,
  onSalvo,
}: ModalEdicaoAnimalProps) {
  return (
    // VISUAL: fundo escurecido que cobre a tela (bg-black/60 + blur) e centraliza o modal
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      {/* VISUAL: card do modal (branco, cantos arredondados, sombra forte, borda suave, posição relativa para o X) */}
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full overflow-hidden border border-gray-100 relative">
        {/* VISUAL: botão X de fechar (cinza médio, hover escuro, fundo cinza claro no hover, círculo) */}
        <button
          onClick={onFechar}
          className="absolute top-4 right-4 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full p-1 transition-colors z-10"
          title="Fechar"
        >
          <X size={22} />
        </button>

        {/* VISUAL: área rolável do conteúdo (altura máxima de 90% da tela) */}
        <div className="max-h-[90vh] overflow-y-auto">
          {/* FormularioAnimal em modo edição: recebe o animal inicial e os callbacks */}
          <FormularioAnimal
            modo="edicao"
            especieId={especieId}
            especieNome={especieNome}
            racas={racas}
            categorias={categorias}
            pastos={pastos}
            formularioConfig={formularioConfig}
            unidadePeso={unidadePeso}
            unidadeArea={unidadeArea}
            animalInicial={animal}
            onSucesso={onSalvo}
            onCancelar={onFechar}
          />
        </div>
      </div>
    </div>
  );
}