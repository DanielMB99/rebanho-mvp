'use client';

// ==========================================
// MODAL: cadastrar um ancestral externo
// Ancestral externo existe só para genealogia (externo=true).
// Reaproveita o FormularioAnimal em modo cadastro, travado como externo.
// ==========================================
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import FormularioAnimal from '@/components/animal/FormularioAnimal';
import { API_URL } from '@/utils/api';

type Props = {
  especieId: string;
  especieNome: string;
  onFechar: () => void;
  onSalvo: () => void;
};

export default function ModalNovoAnimalExterno({ especieId, especieNome, onFechar, onSalvo }: Props) {
  const [racas, setRacas] = useState<any[]>([]);
  const [categorias, setCategorias] = useState<any[]>([]);
  const [formularioConfig, setFormularioConfig] = useState<any | null>(null);
  const [unidadePeso, setUnidadePeso] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [r, c, e] = await Promise.all([
          fetch(`${API_URL}/api/racas?especie=${especieId}`).then((x) => (x.ok ? x.json() : [])),
          fetch(`${API_URL}/api/categorias?especie=${especieId}`).then((x) => (x.ok ? x.json() : [])),
          fetch(`${API_URL}/api/especies`).then((x) => (x.ok ? x.json() : [])),
        ]);
        setRacas(r || []);
        setCategorias(c || []);
        const esp = (e || []).find((x: any) => x.id === especieId);
        setFormularioConfig(esp?.formularioConfig || null);
        setUnidadePeso(esp?.unidadePeso || null);
      } finally {
        setCarregando(false);
      }
    })();
  }, [especieId]);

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
          {carregando ? (
            <div className="p-8 text-center text-gray-500">Carregando...</div>
          ) : (
            <FormularioAnimal
              modo="cadastro"
              especieId={especieId}
              especieNome={especieNome}
              racas={racas}
              categorias={categorias}
              pastos={[]}
              formularioConfig={formularioConfig}
              unidadePeso={unidadePeso}
              externoFixo
              onSucesso={() => onSalvo()}
              onCancelar={onFechar}
            />
          )}
        </div>
      </div>
    </div>
  );
}