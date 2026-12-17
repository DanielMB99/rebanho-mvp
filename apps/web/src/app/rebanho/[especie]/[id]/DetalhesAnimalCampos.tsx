'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import {
  MapPin,
  Scale,
  Calendar,
  Tag,
  Layers,
  Dna,
  Home,
  Hash,
  ShieldCheck,
  ClipboardList,
} from 'lucide-react';
import { useUnidades } from '../../../../contexts/UnidadesContext';
import { formatarData } from '@/utils/datas';
import { temaCardAnimal } from './helpersAnimal';

// ==========================================
// TIPOS
// ==========================================
type DetalhesAnimalCamposProps = {
  animal: any;
  unidadePeso?: string | null;
  unidadeArea?: string | null;
  formularioConfig?: any | null;
};

// ==========================================
// COMPONENTE INTERNO DE CAMPO
// ==========================================
function Campo({
  rotulo,
  children,
  icone: Icone,
}: {
  rotulo: string;
  children: React.ReactNode;
  icone?: any;
}) {
  return (
    // VISUAL: card do campo (fundo branco, borda suave, sombra leve, cantos arredondados)
    <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
      {/* VISUAL: rótulo pequeno (10px, cinza claro, negrito, maiúsculo) */}
      <p className="text-[10px] text-gray-400 font-bold uppercase mb-1 flex items-center gap-1">
        {Icone && <Icone size={12} />} {rotulo}
      </p>
      {/* VISUAL: valor do campo (fonte pequena, negrito, cinza escuro) */}
      <div className="text-sm font-bold text-gray-900">{children}</div>
    </div>
  );
}

// ==========================================
// COMPONENTE: CORPO DO CARD (CAMPOS)
// ==========================================
export default function DetalhesAnimalCampos({
  animal,
  unidadePeso,
  unidadeArea,
  formularioConfig,
}: DetalhesAnimalCamposProps) {
  const { formatarPesoEspecie, formatarAreaEspecie } = useUnidades();

  const ehColmeia = animal.registro === 'COLMEIA';
  const ehGrupo = animal.registro === 'GRUPO';
  const individual = !ehColmeia && !ehGrupo;

  // Nome do campo no formulário da espécie (ex.: pasto vira "Galpão" nas aves)
  const rotuloDoCampo = (id: string, padrao: string): string =>
    (formularioConfig?.secoes || [])
      .flatMap((secao: any) => secao.campos || [])
      .find((c: any) => c.id === id)?.label || padrao;

  // VISUAL: fundo do corpo do card conforme a situação do animal
  const tema = temaCardAnimal(animal);

  // ==========================================
  // CAMPOS PERSONALIZADOS (dadosExtras)
  // ==========================================
  const camposCustomizados: { id: string; label: string; valor: any }[] = [];
  const config = formularioConfig;
  if (config && Array.isArray(config.secoes) && animal?.dadosExtras) {
    for (const secao of config.secoes) {
      for (const campo of secao.campos || []) {
        if (!campo.id?.startsWith('custom_')) continue;
        const valor = animal.dadosExtras[campo.id];
        if (valor === undefined || valor === null || valor === '') continue;
        camposCustomizados.push({ id: campo.id, label: campo.label || campo.id, valor });
      }
    }
  }

  return (
    // VISUAL: grade dos campos (1 coluna em telas pequenas, 2 em médias+, espaçamento 3)
    <div className={`p-6 grid grid-cols-1 md:grid-cols-2 gap-3 ${tema.body}`}>

      {!ehColmeia && <Campo rotulo="Espécie" icone={Layers}>{animal.especie?.nome || '-'}</Campo>}
      <Campo rotulo={rotuloDoCampo('racaId', 'Raça')} icone={Tag}>{animal.raca?.nome || '-'}</Campo>
      <Campo rotulo="Categoria" icone={ClipboardList}>{animal.categoria?.nome || '-'}</Campo>
      {individual && <Campo rotulo="Sexo" icone={Hash}>{animal.sexo || '-'}</Campo>}

      <Campo rotulo={ehGrupo ? 'Peso médio por cabeça' : 'Peso'} icone={Scale}>
        {formatarPesoEspecie(animal.peso, unidadePeso)}
      </Campo>

      <Campo rotulo={rotuloDoCampo('pastoId', 'Pasto Atual')} icone={MapPin}>
        <span className="text-[#1b4332]">
          {animal.pasto?.nome || formularioConfig?.rotuloSemPasto || 'SEM PASTO'}
          {animal.pasto?.hectares ? (
            <span className="text-gray-500 font-normal">
              {' '}({formatarAreaEspecie(animal.pasto.hectares, unidadeArea)})
            </span>
          ) : null}
        </span>
      </Campo>

      {!ehColmeia && (
        <Campo rotulo="Nascimento" icone={Calendar}>{formatarData(animal.dataNascimento)}</Campo>
      )}
      <Campo rotulo="Origem" icone={Home}>
        {animal.origem || '-'}
        {animal.origemVendedor ? ` — ${animal.origemVendedor}` : ''}
      </Campo>

      {individual && (
        <Campo rotulo="Genealogia" icone={Dna}>
          Pai: {animal.paiBrinco || '-'} · Mãe: {animal.maeBrinco || '-'}
        </Campo>
      )}

      <Campo rotulo="Status" icone={ShieldCheck}>{animal.status || '-'}</Campo>

      <Campo rotulo="Registro">
        {ehColmeia
          ? 'Colmeia'
          : ehGrupo
            ? `Grupo de ${Number(animal.quantidade).toLocaleString('pt-BR')} cabeças`
            : 'Animal identificado'}
      </Campo>
      <Campo rotulo="Lote / Ciclo">
        {animal.lote?.nome || 'Sem lote'} · {animal.ciclo?.nome || 'Sem ciclo'}
      </Campo>
      {animal.valorCompra !== null && animal.valorCompra !== undefined && (
        <Campo rotulo="Compra">
          {Number(animal.valorCompra).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          {' em '}{formatarData(animal.dataCompra)}
        </Campo>
      )}

      {/* CAMPOS PERSONALIZADOS */}
      {camposCustomizados.length > 0 && (
        <>
          {/* VISUAL: divisor do bloco personalizado (linha superior, ocupa as 2 colunas) */}
          <div className="col-span-1 md:col-span-2 mt-2 pt-4 border-t">
            {/* VISUAL: título do bloco (pequeno, negrito, verde da marca, maiúsculo) */}
            <p className="text-xs font-bold text-[#1b4332] uppercase tracking-wider mb-2">
              Campos Personalizados
            </p>
          </div>

          {camposCustomizados.map((c) => (
            <Campo key={c.id} rotulo={c.label}>
              {typeof c.valor === 'boolean'
                ? c.valor
                  ? 'SIM'
                  : 'NÃO'
                : Array.isArray(c.valor)
                  ? c.valor.join(', ')
                  : String(c.valor)}
            </Campo>
          ))}
        </>
      )}

    </div>
  );
}