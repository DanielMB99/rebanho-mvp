'use client';

// ==========================================
// PAGAMENTO DO MÊS DE UM FUNCIONÁRIO
// O total vira custo da competência: gasto geral ou dividido entre cadeias.
// ==========================================
import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { pedir } from '@/utils/api';
import { formatarReais, somarReais } from '@/utils/custos';
import EditorDestinos, { Destinos, destinosNovos, destinosParaApi } from '../financeiro/EditorDestinos';
import { TabelaParcelas } from '../financeiro/FormularioDespesa';

const campo = 'w-full border border-gray-300 rounded-lg p-2 text-sm text-gray-900 bg-white';
const rotulo = 'block text-xs font-semibold text-gray-600 uppercase mb-1';

const CAMPOS = [
  { nome: 'salario', label: 'Salário (R$)' },
  { nome: 'encargos', label: 'Encargos (R$)' },
  { nome: 'beneficios', label: 'Benefícios (R$)' },
  { nome: 'outros', label: 'Outros (R$)' },
] as const;

export default function FormularioPagamento({
  funcionario,
  mes,
  cadeias,
  onSalvo,
  onCancelar,
}: {
  funcionario: any;
  mes: string; // AAAA-MM
  cadeias: any[];
  onSalvo: () => void;
  onCancelar: () => void;
}) {
  const [valores, setValores] = useState({
    salario: funcionario.salario ?? '',
    encargos: '',
    beneficios: '',
    outros: '',
  });
  const [destinos, setDestinos] = useState<Destinos>(() => destinosNovos(true));
  const [parcelas, setParcelas] = useState<any[] | null>(null);
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);

  // Qualquer mudança invalida a conferência já feita
  const mudar = (acao: () => void) => {
    acao();
    setParcelas(null);
    setErro('');
  };

  const total = somarReais(Object.values(valores)).toFixed(2);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setOcupado(true);
    const corpo = { competencia: mes, ...valores, destinos: destinosParaApi(destinos, total) };
    try {
      if (parcelas) {
        await pedir(`funcionarios/${funcionario.id}/pagamentos`, 'POST', corpo);
        return onSalvo();
      }
      setParcelas(await pedir(`funcionarios/${funcionario.id}/pagamentos/simular`, 'POST', corpo));
    } catch (err: any) {
      setErro(err.message);
    }
    setOcupado(false);
  };

  return (
    <form onSubmit={enviar} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 space-y-5">
      <h2 className="text-lg font-bold text-[#1b4332]">
        Pagamento de {funcionario.nome} em {mes.split('-').reverse().join('/')}
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {CAMPOS.map((c) => (
          <div key={c.nome}>
            <label htmlFor={c.nome} className={rotulo}>{c.label}</label>
            <input
              id={c.nome}
              type="number"
              min="0"
              step="0.01"
              className={campo}
              value={valores[c.nome]}
              onChange={(e) => mudar(() => setValores({ ...valores, [c.nome]: e.target.value }))}
            />
          </div>
        ))}
        <div>
          <p className={rotulo}>Total</p>
          <p className="p-2 font-bold text-gray-800">{formatarReais(total)}</p>
        </div>
      </div>

      <EditorDestinos
        destinos={destinos}
        cadeias={cadeias}
        total={total}
        onMudar={(d) => mudar(() => setDestinos(d))}
      />

      {erro && (
        <div role="alert" className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-medium border border-red-200 flex items-center gap-2">
          <AlertCircle size={18} className="shrink-0" /> {erro}
        </div>
      )}

      {parcelas && <TabelaParcelas parcelas={parcelas} cadeias={cadeias} />}

      <div className="flex gap-3 border-t pt-4">
        <button type="submit" disabled={ocupado} className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50">
          {parcelas ? 'Confirmar pagamento' : 'Conferir rateio'}
        </button>
        <button type="button" onClick={onCancelar} className="px-4 py-2 text-sm text-gray-700">Cancelar</button>
      </div>
    </form>
  );
}
