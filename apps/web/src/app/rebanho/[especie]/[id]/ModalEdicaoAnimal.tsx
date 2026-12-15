'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { X } from 'lucide-react';
import FormularioAnimal from '../../../../components/animal/FormularioAnimal';

// ==========================================
// TIPOS
// ==========================================
type ModalEdicaoAnimalProps = {
  animal: any;
  especieNome: string;
  especieId: string;
  racas: any[];
  categorias: any[];
  pastos: any[];
  formularioConfig?: any | null;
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
  onFechar,
  onSalvo,
}: ModalEdicaoAnimalProps) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full overflow-hidden border border-gray-100 relative">
        <button
          onClick={onFechar}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full p-1 transition-colors z-10"
        >
          <X size={22} />
        </button>

        <div className="max-h-[90vh] overflow-y-auto">
          <FormularioAnimal
            modo="edicao"
            especieId={especieId}
            especieNome={especieNome}
            racas={racas}
            categorias={categorias}
            pastos={pastos}
            formularioConfig={formularioConfig}
            animalInicial={animal}
            onSucesso={onSalvo}
            onCancelar={onFechar}
          />
        </div>
      </div>
    </div>
  );
}