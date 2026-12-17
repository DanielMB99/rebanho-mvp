'use client';

// ==========================================
// DETALHES EM JANELA, SOBRE A LISTA
// Busca o registro completo: a lista não traz as pesagens.
// ==========================================
import { useCallback, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import DetalhesAnimal from '../[id]/DetalhesAnimal';
import { pedir } from '@/utils/api';

export default function ModalDetalhesAnimal({ animalId, especie, onFechar, onAtualizado }: {
  animalId: string;
  especie: any;
  onFechar: () => void;
  onAtualizado: () => void;
}) {
  const [animal, setAnimal] = useState<any | null>(null);
  const [auxiliares, setAuxiliares] = useState<{ racas: any[]; categorias: any[]; pastos: any[] } | null>(null);
  const [erro, setErro] = useState('');

  const carregar = useCallback(
    () => pedir(`animais/${animalId}`).then(setAnimal).catch((e) => setErro(e.message)),
    [animalId]
  );

  useEffect(() => {
    carregar();
    Promise.all([
      pedir(`racas?especie=${especie.id}`),
      pedir(`categorias?especie=${especie.id}`),
      pedir(`pastos?status=ATIVO&especie=${especie.id}`),
    ])
      .then(([racas, categorias, pastos]) => setAuxiliares({ racas, categorias, pastos }))
      .catch((e) => setErro(e.message));
  }, [carregar, especie.id]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Detalhes"
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <div className="bg-gray-50 rounded-2xl shadow-2xl max-w-5xl w-full overflow-hidden border border-gray-100 relative">
        <button
          onClick={onFechar}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full p-1 transition-colors z-10"
          title="Fechar"
        >
          <X size={22} />
        </button>
        <div className="max-h-[90vh] overflow-y-auto">
          {animal && auxiliares ? (
            <DetalhesAnimal
              animal={animal}
              especieNome={especie.id}
              {...auxiliares}
              formularioConfig={especie.formularioConfig}
              unidadePeso={especie.unidadePeso}
              unidadeArea={especie.unidadeArea}
              onFechar={onFechar}
              onAtualizado={() => {
                carregar();
                onAtualizado();
              }}
            />
          ) : (
            <p className={`p-10 text-center ${erro ? 'text-red-700' : 'text-gray-500'}`}>
              {erro || 'Carregando...'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
