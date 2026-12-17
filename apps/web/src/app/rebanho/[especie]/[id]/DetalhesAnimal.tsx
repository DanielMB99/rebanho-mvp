'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle } from 'lucide-react';
import { temaCardAnimal } from './helpersAnimal';
import DetalhesAnimalHeader from './DetalhesAnimalHeader';
import DetalhesAnimalCampos from './DetalhesAnimalCampos';
import DetalhesAnimalAcoes from './DetalhesAnimalAcoes';
import ModalEdicaoAnimal from './ModalEdicaoAnimal';

// ==========================================
// COMPONENTE ORQUESTRADOR
// ==========================================
export default function DetalhesAnimal({
  animal,
  especieNome,
  racas,
  categorias,
  pastos,
  formularioConfig,
  unidadePeso,
  unidadeArea,
  iconeEspecie,
  onAtualizado,
  onFechar,
}: {
  animal: any;
  especieNome: string;
  racas: any[];
  categorias: any[];
  pastos: any[];
  formularioConfig?: any | null;
  unidadePeso?: string | null;
  unidadeArea?: string | null;
  iconeEspecie?: string | null;
  onAtualizado?: () => void;
  onFechar?: () => void;
}) {
  const router = useRouter();

  const [modalEdicaoAberta, setModalEdicaoAberta] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState('');

  // VISUAL: cores do card conforme a situação do animal
  const tema = temaCardAnimal(animal);

  // ==========================================
  // VOLTAR (fallback quando não veio onFechar)
  // ==========================================
  const voltarFallback = () => {
    router.push(`/rebanho/${especieNome.toLowerCase()}/lista`);
  };

  // ==========================================
  // EXCLUIR (soft delete -> lixeira)
  // ==========================================
  const handleExcluir = async () => {
    if (!confirm(`Deseja enviar o animal ${animal.identificacao} para a lixeira?`)) return;

    setErro('');
    setExcluindo(true);
    try {
      const res = await fetch(`http://127.0.0.1:3333/api/animais/${animal.id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Erro ao excluir animal.');
      }

      if (onAtualizado) {
        onAtualizado();
      } else {
        voltarFallback();
        router.refresh();
      }
    } catch (error: any) {
      setErro(error.message || 'Erro ao excluir animal.');
    } finally {
      setExcluindo(false);
    }
  };

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================
  return (
    // VISUAL: container (espaçamento externo, largura máxima, centralizado, espaço entre blocos)
    <div className="p-6 max-w-5xl mx-auto space-y-6">

      {/* MENSAGEM DE ERRO */}
      {erro && (
        // VISUAL: alerta de erro (fundo vermelho claro, texto vermelho escuro, borda vermelha, cantos arredondados)
        <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-medium border border-red-200 flex items-center gap-2">
          <AlertCircle size={18} /> {erro}
        </div>
      )}

      {/* CARD DE DETALHES */}
      {/* VISUAL: card branco (cantos arredondados, sombra suave, borda colorida pela situação) */}
      <div className={`bg-white rounded-2xl shadow-sm border overflow-hidden ${tema.border}`}>

        {/* CABEÇALHO (recebe onFechar para a seta fechar o modal) */}
        <DetalhesAnimalHeader
          animal={animal}
          especieNome={especieNome}
          iconeEspecie={iconeEspecie}
          onFechar={onFechar}
          onVoltarFallback={voltarFallback}
        />

        {/* CORPO */}
        <DetalhesAnimalCampos
          animal={animal}
          unidadePeso={unidadePeso}
          unidadeArea={unidadeArea}
          formularioConfig={formularioConfig}
        />

        {/* RODAPÉ */}
        <DetalhesAnimalAcoes
          excluindo={excluindo}
          onExcluir={handleExcluir}
          onEditar={() => setModalEdicaoAberta(true)}
        />

      </div>

      {/* MODAL DE EDIÇÃO */}
      {modalEdicaoAberta && (
        <ModalEdicaoAnimal
          animal={animal}
          especieNome={especieNome}
          // CORRIGIDO: ModalEdicaoAnimal usa especieId (obrigatório)
          especieId={especieNome}
          racas={racas}
          categorias={categorias}
          pastos={pastos}
          formularioConfig={formularioConfig}
          unidadePeso={unidadePeso}
          unidadeArea={unidadeArea}
          onFechar={() => setModalEdicaoAberta(false)}
          onSalvo={() => {
            setModalEdicaoAberta(false);
            if (onAtualizado) onAtualizado();
            else router.refresh();
          }}
        />
      )}

    </div>
  );
}