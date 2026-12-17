'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { AlertTriangle } from 'lucide-react';
import { CampoConfig } from './CampoDinamico';
import { useUnidades } from '../../contexts/UnidadesContext';

// ==========================================
// TIPOS
// ==========================================
type CamposEspeciaisProps = {
  campo: CampoConfig;
  valores: Record<string, any>;
  setValor: (id: string, v: any) => void;
  racas: any[];
  categorias: any[];
  pastosCompativeis: any[];
  rotuloSemPasto: string;
  unidadeArea?: string | null;
};

// ==========================================
// COMPONENTE
// Renderiza os campos especiais (raça, categoria, pasto)
// Retorna null para os demais campos (para o CampoDinamico render padrão)
// ==========================================
export default function CamposEspeciais({
  campo,
  valores,
  setValor,
  racas,
  categorias,
  pastosCompativeis,
  rotuloSemPasto,
  unidadeArea,
}: CamposEspeciaisProps) {
  const { formatarAreaEspecie } = useUnidades();
  const inputClass =
    'w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 bg-white focus:ring-2 focus:ring-[#2d6a4f] focus:outline-none';
  const labelClass = 'block text-xs font-semibold text-gray-600 uppercase mb-1';

  if (campo.id === 'racaId') {
    return (
      <div>
        <label className={labelClass}>{campo.label}{campo.obrigatorio && ' *'}</label>
        <select
          className={`${inputClass} uppercase`}
          required={campo.obrigatorio}
          value={valores['racaId'] || ''}
          onChange={(e) => setValor('racaId', e.target.value)}
        >
          <option value="">Selecione...</option>
          {racas.map((r: any) => (
            <option key={r.id} value={r.id}>
              {r.nome}
            </option>
          ))}
        </select>
      </div>
    );
  }

  if (campo.id === 'categoriaId') {
    return (
      <div>
        <label className={labelClass}>{campo.label}</label>
        <select
          className={`${inputClass} uppercase`}
          value={valores['categoriaId'] || ''}
          onChange={(e) => setValor('categoriaId', e.target.value)}
        >
          <option value="">Selecione...</option>
          {categorias.map((c: any) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </select>
      </div>
    );
  }

  if (campo.id === 'pastoId') {
    const semPasto = !valores['pastoId'];
    return (
      <div className="md:col-span-2">
        <label className={labelClass}>{campo.label}</label>
        <select
          className={`${inputClass} uppercase`}
          value={valores['pastoId'] || ''}
          onChange={(e) => setValor('pastoId', e.target.value)}
        >
          <option value="">{rotuloSemPasto} / NÃO ALOCADO</option>
          {pastosCompativeis.map((p: any) => (
            <option key={p.id} value={p.id}>
              {p.nome} — {p.finalidade} ({formatarAreaEspecie(p.hectares, unidadeArea)})
            </option>
          ))}
        </select>

        {semPasto && (
          <div className="mt-2 flex items-start gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
            <AlertTriangle size={14} className="mt-0.5" />
            <span>
              Ficará {rotuloSemPasto}. A alocação pode ser feita depois.
            </span>
          </div>
        )}
      </div>
    );
  }

  return null;
}