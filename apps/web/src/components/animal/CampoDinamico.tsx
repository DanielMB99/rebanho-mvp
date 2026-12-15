'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { ReactNode } from 'react';

// ==========================================
// TIPOS
// ==========================================
export type CampoConfig = {
  id: string;
  label: string;
  tipo: string; // texto, numero, data, selecao, multiselecao, texto_longo, booleano, email, telefone, url
  fixo?: boolean;
  visivel?: boolean;
  obrigatorio?: boolean;
  placeholder?: string;
  ajuda?: string;
  opcoes?: { valor: string; label: string }[];
  validacao?: {
    apenasNumeros?: boolean;
    min?: number | null;
    max?: number | null;
    regex?: string | null;
    minLength?: number | null;
    maxLength?: number | null;
    passo?: number | null;
  };
  ordem?: number;
};

type CampoDinamicoProps = {
  campo: CampoConfig;
  valor: any;
  onChange: (novoValor: any) => void;
  // Permite renderizar um select especial (ex.: raça, categoria, pasto) via children/custom
  renderCustom?: (campo: CampoConfig) => ReactNode;
  erro?: string;
};

// ==========================================
// COMPONENTE
// ==========================================
export default function CampoDinamico({
  campo,
  valor,
  onChange,
  renderCustom,
  erro,
}: CampoDinamicoProps) {
  // Se quem chamou forneceu um render customizado (ex.: selects de raça/categoria/pasto), usa
  if (renderCustom) {
    return <>{renderCustom(campo)}</>;
  }

  const labelClass = 'block text-xs font-semibold text-gray-600 uppercase mb-1';
  const inputClass =
    'w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 bg-white focus:ring-2 focus:ring-[#2d6a4f] focus:outline-none disabled:bg-gray-100 disabled:text-gray-500';
  const ajuda = campo.ajuda ? (
    <p className="text-[11px] text-gray-400 mt-1">{campo.ajuda}</p>
  ) : null;
  const erroEl = erro ? <p className="text-[11px] text-red-600 mt-1">{erro}</p> : null;

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let v = e.target.value;
    if (campo.validacao?.apenasNumeros) {
      v = v.replace(/\D/g, '');
    }
    onChange(v);
  };

  const renderInput = () => {
    switch (campo.tipo) {
      case 'numero':
        return (
          <input
            type="number"
            className={inputClass}
            value={valor ?? ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={campo.placeholder || ''}
            min={campo.validacao?.min ?? undefined}
            max={campo.validacao?.max ?? undefined}
            step={campo.validacao?.passo ?? '0.1'}
            required={!!campo.obrigatorio}
          />
        );

      case 'data':
        return (
          <input
            type="date"
            className={inputClass}
            value={valor ?? ''}
            onChange={(e) => onChange(e.target.value)}
            required={!!campo.obrigatorio}
          />
        );

      case 'hora':
        return (
          <input
            type="time"
            className={inputClass}
            value={valor ?? ''}
            onChange={(e) => onChange(e.target.value)}
            required={!!campo.obrigatorio}
          />
        );

      case 'booleano':
        return (
          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              className="w-4 h-4"
              checked={!!valor}
              onChange={(e) => onChange(e.target.checked)}
            />
            {campo.placeholder || 'Sim'}
          </label>
        );

      case 'selecao':
        return (
          <select
            className={`${inputClass} uppercase`}
            value={valor ?? ''}
            onChange={(e) => onChange(e.target.value)}
            required={!!campo.obrigatorio}
          >
            <option value="">{campo.placeholder || 'Selecione...'}</option>
            {(campo.opcoes || []).map((op) => (
              <option key={op.valor} value={op.valor}>
                {op.label}
              </option>
            ))}
          </select>
        );

      case 'multiselecao': {
        const selecionados: string[] = Array.isArray(valor) ? valor : [];
        return (
          <div className="flex flex-wrap gap-2">
            {(campo.opcoes || []).map((op) => {
              const ativo = selecionados.includes(op.valor);
              return (
                <button
                  type="button"
                  key={op.valor}
                  onClick={() => {
                    if (ativo) {
                      onChange(selecionados.filter((v) => v !== op.valor));
                    } else {
                      onChange([...selecionados, op.valor]);
                    }
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                    ativo
                      ? 'bg-[#1b4332] text-white border-[#1b4332]'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
                  }`}
                >
                  {op.label}
                </button>
              );
            })}
          </div>
        );
      }

      case 'texto_longo':
        return (
          <textarea
            className={`${inputClass} min-h-[90px]`}
            value={valor ?? ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={campo.placeholder || ''}
            required={!!campo.obrigatorio}
          />
        );

      case 'email':
        return (
          <input
            type="email"
            className={inputClass}
            value={valor ?? ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={campo.placeholder || ''}
            required={!!campo.obrigatorio}
          />
        );

      case 'telefone':
        return (
          <input
            type="tel"
            className={inputClass}
            value={valor ?? ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={campo.placeholder || ''}
            required={!!campo.obrigatorio}
          />
        );

      case 'url':
        return (
          <input
            type="url"
            className={inputClass}
            value={valor ?? ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={campo.placeholder || ''}
            required={!!campo.obrigatorio}
          />
        );

      case 'texto':
      default:
        return (
          <input
            type="text"
            className={`${inputClass} ${campo.id === 'nome' || campo.id === 'sisbov' ? 'uppercase' : ''}`}
            value={valor ?? ''}
            onChange={handleTextChange}
            placeholder={campo.placeholder || ''}
            required={!!campo.obrigatorio}
          />
        );
    }
  };

  return (
    <div>
      <label className={labelClass}>
        {campo.label}
        {campo.obrigatorio ? ' *' : ''}
      </label>
      {renderInput()}
      {ajuda}
      {erroEl}
    </div>
  );
}