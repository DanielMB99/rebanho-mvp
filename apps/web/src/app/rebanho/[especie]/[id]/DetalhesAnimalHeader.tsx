'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
// Link do Next para navegação entre rotas
import Link from 'next/link';
// Seta de voltar (ícone lucide)
import { ArrowLeft } from 'lucide-react';
// Componente que renderiza o ícone da espécie (emoji ou chave lucide)
import IconeEspecie from '../../../../components/IconeEspecie';
// Helpers visuais: tema do card por situação e cor do selo de situação
import { temaCardAnimal, corSituacao } from './helpersAnimal';

// ==========================================
// TIPOS
// ==========================================
// Props do cabeçalho: recebe o animal, o nome da espécie, o ícone da espécie
// e callbacks (onFechar para modal / onVoltarFallback para página direta)
type DetalhesAnimalHeaderProps = {
  animal: any;
  especieNome: string;
  iconeEspecie?: string | null;
  onFechar?: () => void;
  onVoltarFallback: () => void;
};

// ==========================================
// COMPONENTE: CABEÇALHO DA PÁGINA + CABEÇALHO COLORIDO DO CARD
// ==========================================
export default function DetalhesAnimalHeader({
  animal,
  especieNome,
  iconeEspecie,
  onFechar,
  onVoltarFallback,
}: DetalhesAnimalHeaderProps) {
  // VISUAL: cores do cabeçalho do card conforme a situação do animal
  // (ex.: SAUDÁVEL = verde, EM TRATAMENTO = amarelo, MORTO = cinza)
  const tema = temaCardAnimal(animal);

  // Link para a página de detalhes do animal (rota direta)
  const hrefDetalhes = `/rebanho/${especieNome.toLowerCase()}/${animal.id}`;

  // ==========================================
  // RENDER DO ÍCONE DA ESPÉCIE
  // emoji (ex.: 🐄) renderiza direto; senão usa IconeEspecie (lucide)
  // ==========================================
  // Limpa espaços e verifica se o valor é um emoji (curto e sem caracteres alfanuméricos)
  const valorIcone = (iconeEspecie || '').trim();
  const ehEmoji =
    valorIcone.length > 0 &&
    valorIcone.length <= 4 &&
    !/^[a-zA-Z0-9_-]+$/.test(valorIcone);

  // Função que decide como renderizar o ícone da espécie
  const renderIconeEspecie = () => {
    if (ehEmoji) {
      // VISUAL: tamanho do emoji no círculo (text-5xl = fonte muito grande)
      return <span className="text-5xl">{valorIcone}</span>;
    }
    // Senão usa o componente IconeEspecie (lucide)
    return (
      <IconeEspecie
        icone={iconeEspecie || undefined}
        nomeEspecie={especieNome}
        // VISUAL: tamanho do ícone lucide (px)
        tamanho={40}
      />
    );
  };

  return (
    <>
      {/* ==========================================
          CABEÇALHO DA PÁGINA
          ========================================== */}
      {/* VISUAL: linha alinhada à esquerda com espaçamento entre seta e título (flex items-center gap-4) */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => {
            // Se veio onFechar (modal), fecha o modal; senão volta para a lista (página direta)
            if (onFechar) onFechar();
            else onVoltarFallback();
          }}
          // VISUAL: seta de voltar (cinza MÉDIO — text-gray-600 — e escurece para quase preto no hover)
          className="text-gray-600 hover:text-gray-900 transition-colors"
          title="Voltar para a lista"
        >
          <ArrowLeft size={26} />
        </button>

        <div>
          {/* VISUAL: título (text-2xl = grande, font-bold = negrito, text-[#1b4332] = verde da marca) */}
          <h1 className="text-2xl font-bold text-[#1b4332]">
            Animal {animal.identificacao}
          </h1>
          {/* VISUAL: subtítulo (text-sm = pequeno, text-gray-700 = cinza MÉDIO-ESCURO — escurecido de gray-500) */}
          <p className="text-sm text-gray-700">Detalhes do animal — {especieNome}</p>
        </div>
      </div>

      {/* ==========================================
          CABEÇALHO COLORIDO DO CARD
          ========================================== */}
      {/* VISUAL: faixa colorida do topo
          - p-6 = espaçamento interno
          - text-white = texto branco
          - flex items-center gap-4 = alinhamento horizontal com espaçamento
          - tema.header = gradiente/cores conforme a situação do animal */}
      <div className={`p-6 text-white flex items-center gap-4 ${tema.header}`}>
        {/* VISUAL: círculo do ícone
            - w-20 h-20 = 80px x 80px
            - bg-white/20 = branco translúcido (20% de opacidade)
            - rounded-full = círculo
            - flex items-center justify-center = centraliza o ícone */}
        <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
          {/* ÍCONE PERSONALIZADO DA ESPÉCIE (emoji ou lucide) */}
          {renderIconeEspecie()}
        </div>

        {/* VISUAL: área clicável única envolvendo BRINCO + NOME
            - flex-1 = ocupa o espaço disponível
            - group = permite efeitos no hover dos filhos
            - Link único, sem sublinhado (no-underline nos spans) */}
        <Link
          href={hrefDetalhes}
          className="flex-1 group"
          title="Abrir página do animal"
        >
          {/* VISUAL: BRINCO (menor que o nome; font-bold = negrito; no-underline = sem sublinhado) */}
          <span className="block text-l md:text-xl font-bold no-underline">
            Brinco: {animal.identificacao}
          </span>

          {/* VISUAL: NOME (maior que o brinco; text-2xl md:text-3xl = grande; font-extrabold = bem negrito; text-white/95 = branco quase puro) */}
          <span className="block text-2xl md:text-3xl font-extrabold text-white/95 no-underline">
            {animal.nome || 'SEM NOME'}
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {/* VISUAL: selo de situação
              - px-3 py-1 = espaçamento horizontal/vertical
              - rounded-full = pílula
              - text-xs = fonte pequena
              - font-bold = negrito
              - border = borda
              - corSituacao(...) = cor de fundo/texto/borda conforme a situação */}
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold border ${corSituacao(
              animal.situacao
            )}`}
          >
            {animal.situacao || '-'}
          </span>
        </div>
      </div>
    </>
  );
}