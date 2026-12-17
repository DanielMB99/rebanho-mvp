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
  onAbrir: (id: string) => void;
  formatarPeso: (pesoKg: number | null | undefined) => string;
  rotuloSemPasto: string;
  formularioConfig?: any;
};

// Dado em destaque (peso, idade, quantidade)
function Destaque({ rotulo, icone: Icone, children }: {
  rotulo: string;
  icone: any;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm">
      <p className="text-[10px] text-gray-600 font-bold uppercase flex items-center gap-1 mb-1">
        <Icone size={10} /> {rotulo}
      </p>
      <p className="text-base font-bold text-gray-900">{children}</p>
    </div>
  );
}

// ==========================================
// COMPONENTE
// ==========================================
export default function CardAnimais({
  animais,
  onAbrir,
  formatarPeso,
  rotuloSemPasto,
  formularioConfig,
}: CardAnimaisProps) {
  const lista = animais || [];

  // Nome do local na espécie (ex.: "Galpão" nas aves)
  const rotuloLocal =
    (formularioConfig?.secoes || [])
      .flatMap((secao: any) => secao.campos || [])
      .find((c: any) => c.id === 'pastoId')?.label || 'Pasto';

  if (lista.length === 0) {
    // VISUAL: mensagem de vazio (centralizada, cinza claro, itálico)
    return (
      <div className="text-center py-10 text-gray-400 italic">
        Nenhum registro encontrado.
      </div>
    );
  }

  return (
    // VISUAL: grid responsivo (1 coluna em telas pequenas, 2 em médias, 3 em grandes, 4 em extra-grandes)
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4">
      {lista.map((animal: any) => {
        const bloqueado = String(animal.status).toUpperCase() === 'BLOQUEADO';
        const tema = temaCardAnimalLista(animal);
        const ehColmeia = animal.registro === 'COLMEIA';
        const ehGrupo = animal.registro === 'GRUPO';

        return (
          <div
            key={animal.id}
            onDoubleClick={() => onAbrir(animal.id)}
            className={`rounded-2xl shadow-sm border cursor-pointer hover:shadow-md transition-all overflow-hidden ${tema.border} ${tema.body}`}
            title="Clique duplo para abrir os detalhes"
          >
            {/* CABEÇALHO COLORIDO */}
            {/* VISUAL: faixa colorida no topo (gradiente por situação, texto branco, padding) */}
            <div className={`p-4 ${tema.header}`}>
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-bold text-white flex items-center gap-2 leading-tight">
                  <PawPrint size={18} /> {ehColmeia ? 'Colmeia' : ehGrupo ? 'Grupo' : 'Brinco'} {animal.identificacao}
                </h3>
                {bloqueado && (
                  // VISUAL: selo "BLOQ." (fundo branco, texto vermelho, pílula, pequeno)
                  <span className="flex items-center gap-1 text-[10px] font-bold text-red-700 bg-white px-2 py-0.5 rounded-full shrink-0">
                    <Lock size={10} /> BLOQ.
                  </span>
                )}
              </div>
              {/* Grupo e colmeia não têm nome: mostra a raça ou espécie */}
              <p className="text-sm text-white/90 font-semibold mt-1 truncate">
                {ehColmeia || ehGrupo ? animal.raca?.nome || '-' : animal.nome || 'SEM NOME'}
              </p>
            </div>

            {/* CORPO */}
            <div className="p-4 space-y-3">

              <div className="grid grid-cols-2 gap-2.5">
                <Destaque rotulo={ehGrupo ? 'Peso médio' : 'Peso'} icone={Scale}>
                  {formatarPeso(animal.peso)}
                </Destaque>
                {ehGrupo ? (
                  <Destaque rotulo="Cabeças" icone={Tag}>
                    {Number(animal.quantidade).toLocaleString('pt-BR')}
                  </Destaque>
                ) : (
                  !ehColmeia && (
                    <Destaque rotulo="Idade" icone={Calendar}>{calcularIdade(animal.dataNascimento)}</Destaque>
                  )
                )}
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
                  <MapPin size={10} /> {rotuloLocal}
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
                  <span>BLOQUEADO: em tratamento ou quarentena.</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}