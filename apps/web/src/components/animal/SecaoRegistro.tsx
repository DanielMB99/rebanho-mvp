'use client';

// ==========================================
// PRIMEIRA SEÇÃO DO FORMULÁRIO: animal identificado ou grupo com quantidade
// Vem antes porque decide quais campos aparecem depois.
// ==========================================
type SecaoRegistroProps = {
  valores: Record<string, any>;
  setValor: (id: string, v: any) => void;
};

const inputClass =
  'w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 bg-white focus:ring-2 focus:ring-[#2d6a4f] focus:outline-none';
const labelClass = 'block text-xs font-semibold text-gray-600 uppercase mb-1';

export default function SecaoRegistro({ valores, setValor }: SecaoRegistroProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div>
        <label htmlFor="registro" className={labelClass}>Tipo de registro</label>
        <select
          id="registro"
          className={inputClass}
          value={valores['registro']}
          onChange={(e) => setValor('registro', e.target.value)}
        >
          <option value="INDIVIDUAL">Animal identificado</option>
          <option value="GRUPO">Grupo (galpão, tanque)</option>
        </select>
      </div>

      {valores['registro'] === 'GRUPO' && (
        <div>
          <label htmlFor="quantidade" className={labelClass}>Quantidade no grupo *</label>
          <input
            id="quantidade"
            type="number"
            min={1}
            step={1}
            required
            className={inputClass}
            value={valores['quantidade']}
            onChange={(e) => setValor('quantidade', e.target.value)}
          />
          <p className="text-[11px] text-gray-500 mt-1">O peso informado é a média por cabeça.</p>
        </div>
      )}
    </div>
  );
}
