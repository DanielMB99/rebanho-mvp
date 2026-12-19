'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import {
  PawPrint, Tag, Calendar, Scale, MapPin, Layers, Lock, AlertTriangle,
  Warehouse, Pencil, DollarSign, Eye, History, Plus, XCircle,
} from 'lucide-react';
import IconeEspecie from '@/components/IconeEspecie';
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
  valorPorKg?: number | null;

  // Ações (todas opcionais; o card só exibe se vierem)
  onEditar?: (animal: any) => void;
  onAdicionarALote?: (animal: any) => void;
  onMoverPasto?: (animal: any) => void;
  onRemoverDoLote?: (animal: any) => void;
  onRemoverDoPasto?: (animal: any) => void;
  onAbrirSanidade?: (animal: any) => void;
};

// ==========================================
// COMPONENTE INTERNO: DESTAQUE
// ==========================================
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
  valorPorKg,
  onEditar,
  onAdicionarALote,
  onMoverPasto,
  onRemoverDoLote,
  onRemoverDoPasto,
  onAbrirSanidade,
}: CardAnimaisProps) {
  const lista = animais || [];

  const rotuloLocal =
    (formularioConfig?.secoes || [])
      .flatMap((secao: any) => secao.campos || [])
      .find((c: any) => c.id === 'pastoId')?.label || 'Pasto';

  if (lista.length === 0) {
    return (
      <div className="text-center py-10 text-gray-400 italic">
        Nenhum registro encontrado.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4">
      {lista.map((animal: any) => {
        const bloqueado = String(animal.status).toUpperCase() === 'BLOQUEADO';
        const tema = temaCardAnimalLista(animal);
        const ehColmeia = animal.registro === 'COLMEIA';
        const ehGrupo = animal.registro === 'GRUPO';

        const precoKg = animal.categoria?.valorPorKg ?? valorPorKg ?? null;
        const valorBase = precoKg && animal.peso ? Number(animal.peso) * Number(precoKg) : null;
        const valorAgregado = animal.valorAgregado ? Number(animal.valorAgregado) : 0;
        const valorTotal = valorBase !== null ? valorBase + valorAgregado : (valorAgregado || null);

        return (
          <div
            key={animal.id}
            onDoubleClick={() => onAbrir(animal.id)}
            className={`rounded-2xl shadow-sm border cursor-pointer hover:shadow-md transition-all overflow-hidden ${tema.border} ${tema.body}`}
            title="Clique duplo para abrir os detalhes"
          >
            {/* CABEÇALHO */}
            <div className={`p-4 ${tema.header}`}>
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-bold text-white flex items-center gap-2 leading-tight">
                  {animal.especie?.icone ? (
                    <IconeEspecie icone={animal.especie.icone} nomeEspecie={animal.especie?.nome} tamanho={18} />
                  ) : (
                    <PawPrint size={18} />
                  )}
                  {ehColmeia ? 'Colmeia' : ehGrupo ? 'Grupo' : 'Brinco'} {animal.identificacao}
                </h3>
                {bloqueado && (
                  <span className="flex items-center gap-1 text-[10px] font-bold text-red-700 bg-white px-2 py-0.5 rounded-full shrink-0">
                    <Lock size={10} /> BLOQ.
                  </span>
                )}
              </div>
              <p className="text-sm text-white/90 font-semibold mt-1 truncate">
                {ehColmeia || ehGrupo ? animal.raca?.nome || '-' : animal.nome || 'SEM NOME'}
              </p>
            </div>

            {/* CORPO */}
            <div className="p-4 space-y-3">
              {/* DESTAQUES */}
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
                    <Destaque rotulo="Idade" icone={Calendar}>
                      {calcularIdade(animal.dataNascimento)}
                    </Destaque>
                  )
                )}
              </div>

              {valorTotal !== null && !ehGrupo && !ehColmeia && (
                <Destaque rotulo="Valor estimado" icone={DollarSign}>
                  {valorTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })}
                </Destaque>
              )}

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

              {/* PASTO E LOTE */}
              <div className="grid grid-cols-1 gap-2">
                <div className="bg-white/70 rounded-lg p-2.5 border border-gray-100">
                  <p className="text-[10px] text-gray-600 font-bold uppercase flex items-center gap-1 mb-1">
                    <MapPin size={10} /> {rotuloLocal}
                  </p>
                  <p className="text-xs text-gray-700 font-medium leading-snug">
                    {animal.pasto?.nome || rotuloSemPasto}
                  </p>
                </div>
                <div className="bg-white/70 rounded-lg p-2.5 border border-gray-100">
                  <p className="text-[10px] text-gray-600 font-bold uppercase flex items-center gap-1 mb-1">
                    <Warehouse size={10} /> Lote
                  </p>
                  <p className="text-xs text-gray-700 font-medium leading-snug">
                    {animal.lote?.nome || 'Sem lote'}
                  </p>
                </div>
              </div>

              {/* SELO DE SITUAÇÃO */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getSituacaoColor(animal.situacao)}`}>
                  {animal.situacao || '-'}
                </span>
              </div>

              {bloqueado && (
                <div className="flex items-start gap-1.5 text-[10px] text-red-700 bg-red-50 border border-red-200 rounded-lg p-2">
                  <AlertTriangle size={12} className="mt-0.5 shrink-0" />
                  <span>BLOQUEADO: em tratamento ou quarentena.</span>
                </div>
              )}

              {/* AÇÕES */}
              {(onEditar || onAdicionarALote || onMoverPasto || onAbrirSanidade || onRemoverDoLote || onRemoverDoPasto) && (
                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onAbrir(animal.id); }}
                    className="flex items-center gap-1 text-[11px] font-bold text-gray-600 hover:text-gray-900"
                    title="Abrir detalhes"
                  >
                    <Eye size={12} /> Detalhes
                  </button>

                  {onEditar && (
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onEditar(animal); }}
                      className="flex items-center gap-1 text-[11px] font-bold text-gray-600 hover:text-gray-900"
                      title="Editar"
                    >
                      <Pencil size={12} /> Editar
                    </button>
                  )}

                  {onAdicionarALote && (
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onAdicionarALote(animal); }}
                      className="flex items-center gap-1 text-[11px] font-bold text-[#1b4332] hover:text-[#2d6a4f]"
                      title="Adicionar a lote"
                    >
                      <Plus size={12} /> Lote
                    </button>
                  )}

                  {onMoverPasto && (
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onMoverPasto(animal); }}
                      className="flex items-center gap-1 text-[11px] font-bold text-[#1b4332] hover:text-[#2d6a4f]"
                      title="Mover para pasto"
                    >
                      <MapPin size={12} /> Pasto
                    </button>
                  )}

                  {onRemoverDoLote && animal.loteId && (
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onRemoverDoLote(animal); }}
                      className="flex items-center gap-1 text-[11px] font-bold text-amber-700 hover:text-amber-900"
                      title="Remover do lote"
                    >
                      <XCircle size={12} /> Sair do lote
                    </button>
                  )}

                  {onRemoverDoPasto && animal.pastoId && (
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onRemoverDoPasto(animal); }}
                      className="flex items-center gap-1 text-[11px] font-bold text-amber-700 hover:text-amber-900"
                      title="Retirar do pasto"
                    >
                      <XCircle size={12} /> Sair do pasto
                    </button>
                  )}

                  {onAbrirSanidade && (
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onAbrirSanidade(animal); }}
                      className="flex items-center gap-1 text-[11px] font-bold text-gray-600 hover:text-gray-900"
                      title="Histórico sanitário"
                    >
                      <History size={12} /> Sanidade
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}