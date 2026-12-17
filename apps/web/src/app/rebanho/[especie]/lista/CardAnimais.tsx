'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { PawPrint, Tag, Calendar, Scale, MapPin, Layers, Lock, AlertTriangle } from 'lucide-react';
import { calcularIdade, getSituacaoColor } from './helpers';
import { temaCardAnimalLista } from './helpersAnimalLista';

// ==========================================
// TIPOS
// ==========================================
type CardAnimaisProps = {
  animais: any[];
  onCliqueDuplo?: (animal: any) => void;
  unidadePeso?: string | null;
  unidadeArea?: string | null;
  rotuloSemPasto: string;
};

// ==========================================
// COMPONENTE
// ==========================================
export default function CardAnimais({
  animais,
  onCliqueDuplo,
  unidadePeso,
  unidadeArea,
  rotuloSemPasto,
}: CardAnimaisProps) {
  const lista = animais || [];

  if (lista.length === 0) {
    // VISUAL: mensagem de vazio (centralizada, cinza claro, itálico)
    return (
      <div className="text-center py-10 text-gray-400 italic">
        Nenhum animal encontrado.
      </div>
    );
  }

  return (
    // VISUAL: grid responsivo (1 coluna em telas pequenas, 2 em médias, 3 em grandes, 4 em extra-grandes)
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {lista.map((animal: any) => {
        const bloqueado = String(animal.status).toUpperCase() === 'BLOQUEADO';
        const tema = temaCardAnimalLista(animal);

        return (
          // VISUAL: card do animal
          // - rounded-2xl = cantos bem arredondados (regra visual)
          // - shadow-sm hover:shadow-md = sombra leve, cresce no hover
          // - border = borda colorida pela situação (tema.border)
          // - cursor-pointer = cursor de mão
          // - overflow-hidden = corta conteúdo que ultrapassa (para o header colorido)
          <div
            key={animal.id}
            onDoubleClick={() => onCliqueDuplo && onCliqueDuplo(animal)}
            className={`rounded-2xl shadow-sm border cursor-pointer hover:shadow-md transition-all overflow-hidden ${tema.border} ${tema.body}`}
            title="Clique duplo para abrir os detalhes"
          >
            {/* CABEÇALHO COLORIDO */}
            {/* VISUAL: faixa colorida no topo (gradiente por situação, texto branco, padding) */}
            <div className={`p-4 ${tema.header}`}>
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-bold text-white flex items-center gap-2 leading-tight">
                  <PawPrint size={18} /> Brinco {animal.identificacao}
                </h3>
                {bloqueado && (
                  // VISUAL: selo "BLOQ." (fundo branco, texto vermelho, pílula, pequeno)
                  <span className="flex items-center gap-1 text-[10px] font-bold text-red-700 bg-white px-2 py-0.5 rounded-full shrink-0">
                    <Lock size={10} /> BLOQ.
                  </span>
                )}
              </div>
              {/* VISUAL: nome do animal (branco suave, fonte grande, negrito) */}
              <p className="text-sm text-white/90 font-semibold mt-1 truncate">
                {animal.nome || 'SEM NOME'}
              </p>
            </div>

            {/* CORPO */}
            <div className="p-4 space-y-3">

              {/* DESTAQUES: PESO E IDADE */}
              <div className="grid grid-cols-2 gap-2.5">
                {/* VISUAL: mini-card de peso (fundo branco, borda cinza claro, cantos arredondados) */}
                <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm">
                  <p className="text-[10px] text-gray-600 font-bold uppercase flex items-center gap-1 mb-1">
                    <Scale size={10} /> Peso
                  </p>
                  <p className="text-base font-bold text-gray-900">
                    {animal.peso ? `${animal.peso} ${unidadePeso || 'KG'}` : '-'}
                  </p>
                </div>
                {/* VISUAL: mini-card de idade */}
                <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm">
                  <p className="text-[10px] text-gray-600 font-bold uppercase flex items-center gap-1 mb-1">
                    <Calendar size={10} /> Idade
                  </p>
                  <p className="text-base font-bold text-gray-900">
                    {calcularIdade(animal.dataNascimento)}
                  </p>
                </div>
              </div>

              {/* ESPÉCIE / RAÇA / CATEGORIA */}
              <div className="bg-white/70 rounded-lg p-2.5 border border-gray-100 space-y-1">
                <p className="text-[10px] text-gray-600 font-bold uppercase flex items-center gap-1">
                  <Layers size={10} /> Espécie / Raça
                </p>
                <p className="text-xs text-gray-700 font-medium leading-snug">
                  {animal.especie?.nome || '-'}
                  {animal.raca?.nome ? ` · ${animal.raca.nome}` : ''}
                  {animal.categoria?.nome ? ` · ${animal.categoria.nome}` : ''}
                </p>
              </div>

              {/* PASTO */}
              <div className="bg-white/70 rounded-lg p-2.5 border border-gray-100">
                <p className="text-[10px] text-gray-600 font-bold uppercase flex items-center gap-1 mb-1">
                  <MapPin size={10} /> Pasto
                </p>
                <p className="text-xs text-gray-700 font-medium leading-snug">
                  {animal.pasto?.nome || rotuloSemPasto}
                </p>
              </div>

              {/* SELO DE SITUAÇÃO */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getSituacaoColor(animal.situacao)}`}>
                  {animal.situacao || '-'}
                </span>
              </div>

              {/* ALERTA DE BLOQUEADO */}
              {bloqueado && (
                // VISUAL: alerta (fundo vermelho claro, texto vermelho, borda vermelha, cantos arredondados)
                <div className="flex items-start gap-1.5 text-[10px] text-red-700 bg-red-50 border border-red-200 rounded-lg p-2">
                  <AlertTriangle size={12} className="mt-0.5 shrink-0" />
                  <span>Animal BLOQUEADO: em tratamento ou quarentena.</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}