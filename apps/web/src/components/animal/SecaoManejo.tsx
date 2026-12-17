'use client';

// ==========================================
// SEÇÃO FIXA DO FORMULÁRIO: REGISTRO, LOTE, CICLO E COMPRA
// Aparece para toda espécie, sem depender do formularioConfig.
// ==========================================
import { useEffect, useState } from 'react';
import { API_URL } from '@/utils/api';

type SecaoManejoProps = {
  especieId: string;
  valores: Record<string, any>;
  setValor: (id: string, v: any) => void;
  mostrarOrigem: boolean; // quando a configuração da espécie não traz o campo
  animalInicial?: any | null;
};

const inputClass =
  'w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 bg-white focus:ring-2 focus:ring-[#2d6a4f] focus:outline-none';
const labelClass = 'block text-xs font-semibold text-gray-600 uppercase mb-1';

export default function SecaoManejo({
  especieId,
  valores,
  setValor,
  mostrarOrigem,
  animalInicial,
}: SecaoManejoProps) {
  const [lotes, setLotes] = useState<any[]>([]);
  const [ciclos, setCiclos] = useState<any[]>([]);

  useEffect(() => {
    const buscar = async (rota: string, guardar: (itens: any[]) => void) => {
      try {
        const res = await fetch(
          `${API_URL}/api/${rota}?abertos=true&especie=${encodeURIComponent(especieId)}`,
          { cache: 'no-store' }
        );
        if (res.ok) guardar(await res.json());
      } catch (error) {
        console.error(`Erro ao carregar ${rota}:`, error);
      }
    };
    buscar('lotes', setLotes);
    buscar('ciclos', setCiclos);
  }, [especieId]);

  // Mantém na lista o item atual do animal, mesmo que já esteja encerrado
  const opcoes = (itens: any[], atual: any) =>
    atual && !itens.some((i) => i.id === atual.id) ? [...itens, atual] : itens;

  const ehGrupo = valores['registro'] === 'GRUPO';
  const comprado = valores['origem'] === 'COMPRADO';

  return (
    <div className="pt-4 border-t">
      <h2 className="text-sm font-bold text-[#1b4332] mb-3 uppercase tracking-wider">
        Manejo e compra
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {valores['registro'] !== 'COLMEIA' && (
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
        )}

        {ehGrupo && (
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
            <p className="text-[11px] text-gray-400 mt-1">O peso informado é a média por cabeça.</p>
          </div>
        )}

        <div>
          <label htmlFor="loteId" className={labelClass}>Lote</label>
          <select
            id="loteId"
            className={inputClass}
            value={valores['loteId']}
            onChange={(e) => setValor('loteId', e.target.value)}
          >
            <option value="">Sem lote</option>
            {opcoes(lotes, animalInicial?.lote).map((l) => (
              <option key={l.id} value={l.id}>{l.nome}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="cicloId" className={labelClass}>Ciclo</label>
          <select
            id="cicloId"
            className={inputClass}
            value={valores['cicloId']}
            onChange={(e) => setValor('cicloId', e.target.value)}
          >
            <option value="">Sem ciclo</option>
            {opcoes(ciclos, animalInicial?.ciclo).map((c) => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>
        </div>

        {mostrarOrigem && (
          <div>
            <label htmlFor="origem" className={labelClass}>Origem</label>
            <select
              id="origem"
              className={inputClass}
              value={valores['origem']}
              onChange={(e) => setValor('origem', e.target.value)}
            >
              <option value="NASCIDO NA FAZENDA">NASCIDO NA FAZENDA</option>
              <option value="COMPRADO">COMPRADO</option>
            </select>
          </div>
        )}

        {comprado && (
          <>
            <div>
              <label htmlFor="dataCompra" className={labelClass}>Data da compra</label>
              <input
                id="dataCompra"
                type="date"
                required={valores['valorCompra'] !== ''}
                className={inputClass}
                value={valores['dataCompra']}
                onChange={(e) => setValor('dataCompra', e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="valorCompra" className={labelClass}>
                {ehGrupo ? 'Valor total do grupo (R$)' : 'Valor da compra (R$)'}
              </label>
              <input
                id="valorCompra"
                type="number"
                min={0}
                step="0.01"
                className={inputClass}
                value={valores['valorCompra']}
                onChange={(e) => setValor('valorCompra', e.target.value)}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
