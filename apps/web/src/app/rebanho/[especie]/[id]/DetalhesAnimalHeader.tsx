'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import IconeEspecie from '../../../../components/IconeEspecie';
import { temaCardAnimal, corSituacao } from './helpersAnimal';

// ==========================================
// TÍTULO DA PÁGINA
// ==========================================
export function TituloAnimal({ animal, especieNome, onVoltar }: {
  animal: any;
  especieNome: string;
  onVoltar: () => void;
}) {
  const [titulo, subtitulo] =
    animal.registro === 'COLMEIA'
      ? ['Colmeia', 'Detalhes da colmeia']
      : animal.registro === 'GRUPO'
        ? ['Grupo', 'Detalhes do grupo']
        : ['Animal', 'Detalhes do animal'];

  return (
    <div className="flex items-center gap-4">
      <button
        onClick={onVoltar}
        className="text-gray-600 hover:text-gray-900 transition-colors"
        title="Voltar para a lista"
      >
        <ArrowLeft size={26} />
      </button>
      <div>
        <h1 className="text-2xl font-bold text-[#1b4332]">{titulo} {animal.identificacao}</h1>
        <p className="text-sm text-gray-700">{subtitulo} — {especieNome}</p>
      </div>
    </div>
  );
}

// ==========================================
// FAIXA COLORIDA DO CARD (cor conforme a situação)
// ==========================================
export default function DetalhesAnimalHeader({ animal, especieNome }: {
  animal: any;
  especieNome: string;
}) {
  const ehColmeia = animal.registro === 'COLMEIA';
  const ehGrupo = animal.registro === 'GRUPO';
  const codigo = `${ehColmeia ? 'Colmeia' : ehGrupo ? 'Grupo' : 'Brinco:'} ${animal.identificacao}`;
  const descricao = ehColmeia
    ? animal.raca?.nome || 'ESPÉCIE NÃO INFORMADA'
    : ehGrupo
      ? [animal.raca?.nome, `${Number(animal.quantidade).toLocaleString('pt-BR')} cabeças`]
          .filter(Boolean)
          .join(' · ')
      : animal.nome || 'SEM NOME';

  return (
    <div className={`p-6 text-white flex items-center gap-4 ${temaCardAnimal(animal).header}`}>
      <div className="w-20 h-20 shrink-0 bg-white/20 rounded-full flex items-center justify-center">
        <IconeEspecie icone={animal.especie?.icone} nomeEspecie={animal.especie?.nome} tamanho={40} />
      </div>
      <Link
        href={`/rebanho/${especieNome.toLowerCase()}/${animal.id}`}
        className="flex-1 min-w-0"
        title="Abrir a página completa"
      >
        <span className="block text-lg md:text-xl font-bold">{codigo}</span>
        <span className="block text-2xl md:text-3xl font-extrabold text-white/95">{descricao}</span>
      </Link>
      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${corSituacao(animal.situacao)}`}>
        {animal.situacao || '-'}
      </span>
    </div>
  );
}
