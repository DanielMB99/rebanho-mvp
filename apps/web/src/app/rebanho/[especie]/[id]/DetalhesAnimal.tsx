'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle } from 'lucide-react';
import { temaCardAnimal } from './helpersAnimal';
import DetalhesAnimalHeader, { TituloAnimal } from './DetalhesAnimalHeader';
import DetalhesAnimalCampos from './DetalhesAnimalCampos';
import DetalhesAnimalAcoes from './DetalhesAnimalAcoes';
import ModalEdicaoAnimal from './ModalEdicaoAnimal';
import PainelPesagens from './PainelPesagens';
import PainelColmeia from './PainelColmeia';
import HistoricoSanidadeAnimal from '../../../../components/rebanho/sanidade/HistoricoSanidadeAnimal';
import { API_URL } from '@/utils/api';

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
  // Na janela da lista, quem abriu recarrega os dados e fecha
  onAtualizado?: () => void;
  onFechar?: () => void;
}) {
  const router = useRouter();

  const [modalEdicaoAberta, setModalEdicaoAberta] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState('');

  // VISUAL: cores do card conforme a situação do animal
  const tema = temaCardAnimal(animal);

  const voltar = onFechar ?? (() => router.push(`/rebanho/${especieNome.toLowerCase()}/lista`));
  const atualizar = onAtualizado ?? (() => router.refresh());
  const unidade =
    animal.registro === 'COLMEIA' ? 'a colmeia' : animal.registro === 'GRUPO' ? 'o grupo' : 'o animal';

  // URL da página completa do animal (usada no link do histórico no modal)
  const urlPagina = `/rebanho/${especieNome.toLowerCase()}/${animal.id}`;

  // ==========================================
  // EXCLUIR (soft delete -> lixeira)
  // ==========================================
  const handleExcluir = async () => {
    if (!confirm(`Deseja enviar ${unidade} ${animal.identificacao} para a lixeira?`)) return;

    setErro('');
    setExcluindo(true);
    try {
      const res = await fetch(`${API_URL}/api/animais/${animal.id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Erro ao excluir animal.');
      }

      voltar();
      atualizar();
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

      <TituloAnimal animal={animal} especieNome={especieNome} onVoltar={voltar} />

      {/* MENSAGEM DE ERRO */}
      {erro && (
        // VISUAL: alerta de erro (fundo vermelho claro, texto vermelho escuro, borda vermelha, cantos arredondados)
        <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-medium border border-red-200 flex items-center gap-2">
          <AlertCircle size={18} /> {erro}
        </div>
      )}

      {animal.registro === 'COLMEIA' && <PainelColmeia colmeiaId={animal.id} />}

      {/* CARD DE DETALHES */}
      {/* VISUAL: card branco (cantos arredondados, sombra suave, borda colorida pela situação) */}
      <div className={`bg-white rounded-2xl shadow-sm border overflow-hidden ${tema.border}`}>

        <DetalhesAnimalHeader animal={animal} especieNome={especieNome} />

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

      <PainelPesagens animal={animal} unidadePeso={unidadePeso} onAtualizado={atualizar} />

      {/* HISTÓRICO SANITÁRIO:
          - No modal (onFechar definido): resumo com até 5 aplicações + link para a página.
          - Na página: histórico completo. */}
      <HistoricoSanidadeAnimal
        animalId={animal.id}
        limite={onFechar ? 5 : undefined}
        linkCompleto={onFechar ? urlPagina : undefined}
      />

      {/* MODAL DE EDIÇÃO */}
      {modalEdicaoAberta && (
        <ModalEdicaoAnimal
          animal={animal}
          especieNome={especieNome}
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
            atualizar();
          }}
        />
      )}

    </div>
  );
}