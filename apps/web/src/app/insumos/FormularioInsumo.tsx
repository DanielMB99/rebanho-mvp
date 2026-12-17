'use client';

// ==========================================
// CADASTRO E EDIÇÃO DE UM INSUMO
// O estoque não é digitado aqui: vem das compras e aplicações.
// ==========================================
import { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { pedir } from '@/utils/api';
import { SETORES } from '@/utils/insumos';

const campo = 'w-full border border-gray-300 rounded-lg p-2 text-sm text-gray-900 bg-white';
const rotulo = 'block text-xs font-semibold text-gray-600 uppercase mb-1';

export default function FormularioInsumo({
  insumo,
  onSalvo,
  onCancelar,
}: {
  insumo?: any;
  onSalvo: () => void;
  onCancelar: () => void;
}) {
  const [opcoes, setOpcoes] = useState<{ categorias: Record<string, string[]>; unidades: string[] }>({
    categorias: {},
    unidades: [],
  });
  const [dados, setDados] = useState({
    nome: insumo?.nome ?? '',
    modulo: insumo?.modulo ?? 'REBANHO',
    categoria: insumo?.categoria ?? '',
    unidade: insumo?.unidade ?? 'KG',
    estoqueMinimo: insumo ? String(Number(insumo.estoqueMinimo)) : '',
    fornecedor: insumo?.fornecedor ?? '',
  });
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    pedir('insumos/opcoes').then(setOpcoes).catch((e) => setErro(e.message));
  }, []);

  const mudar = (mudanca: Partial<typeof dados>) => setDados((d) => ({ ...d, ...mudanca }));

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setOcupado(true);
    try {
      await pedir(insumo ? `insumos/${insumo.id}` : 'insumos', insumo ? 'PUT' : 'POST', dados);
      onSalvo();
    } catch (err: any) {
      setErro(err.message);
      setOcupado(false);
    }
  };

  return (
    <form onSubmit={salvar} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 space-y-5">
      <h2 className="text-lg font-bold text-[#1b4332]">{insumo ? `Editar ${insumo.nome}` : 'Novo insumo'}</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="nome" className={rotulo}>Nome *</label>
          <input id="nome" required autoFocus className={campo} value={dados.nome} onChange={(e) => mudar({ nome: e.target.value })} />
        </div>
        <div>
          <label htmlFor="modulo" className={rotulo}>Setor *</label>
          <select id="modulo" className={campo} value={dados.modulo} onChange={(e) => mudar({ modulo: e.target.value, categoria: '' })}>
            {Object.entries(SETORES).map(([valor, nome]) => (
              <option key={valor} value={valor}>{nome}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="categoria" className={rotulo}>Categoria *</label>
          <select id="categoria" required className={campo} value={dados.categoria} onChange={(e) => mudar({ categoria: e.target.value })}>
            <option value="">Selecione...</option>
            {opcoes.categorias[dados.modulo]?.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="unidade" className={rotulo}>Unidade *</label>
          <select id="unidade" className={campo} value={dados.unidade} onChange={(e) => mudar({ unidade: e.target.value })}>
            {opcoes.unidades.map((u) => <option key={u}>{u}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="estoqueMinimo" className={rotulo}>Estoque mínimo</label>
          <input id="estoqueMinimo" type="number" min="0" step="0.001" className={campo} value={dados.estoqueMinimo} onChange={(e) => mudar({ estoqueMinimo: e.target.value })} />
        </div>
        <div>
          <label htmlFor="fornecedor" className={rotulo}>Fornecedor</label>
          <input id="fornecedor" className={campo} value={dados.fornecedor} onChange={(e) => mudar({ fornecedor: e.target.value })} />
        </div>
      </div>

      {erro && (
        <div role="alert" className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-medium border border-red-200 flex items-center gap-2">
          <AlertCircle size={18} className="shrink-0" /> {erro}
        </div>
      )}

      <div className="flex gap-3 border-t pt-4">
        <button type="submit" disabled={ocupado} className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50">
          Salvar insumo
        </button>
        <button type="button" onClick={onCancelar} className="px-4 py-2 text-sm text-gray-700">Cancelar</button>
      </div>
    </form>
  );
}
