'use client';

// ==========================================
// FUNCIONÁRIOS E PAGAMENTOS DO MÊS (só ADMIN e GERENTE)
// Tabela no padrão TabelaScroll (altura fixa, scroll interno, cabeçalho sticky).
// ==========================================
import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Pencil, Plus, Trash2, Undo2 } from 'lucide-react';
import { pedir } from '@/utils/api';
import { formatarReais, somarReais } from '@/utils/custos';
import { hojeLocal } from '@/utils/datas';
import TabelaScroll from '@/components/TabelaScroll';
import FormularioFuncionario, { STATUS } from './FormularioFuncionario';
import FormularioPagamento from './FormularioPagamento';

type Painel = { tipo: 'cadastro' | 'pagamento'; funcionario?: any };

export default function FuncionariosPage() {
  const [mes, setMes] = useState(() => hojeLocal().slice(0, 7));
  const [funcionarios, setFuncionarios] = useState<any[]>([]);
  const [cadeias, setCadeias] = useState<any[]>([]);
  const [painel, setPainel] = useState<Painel | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async (qualMes: string) => {
    try {
      const [f, c] = await Promise.all([pedir(`funcionarios?mes=${qualMes}`), pedir('cadeias')]);
      setFuncionarios(f);
      setCadeias(c);
      setErro('');
    } catch (e: any) {
      setFuncionarios([]);
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => { carregar(mes); }, [carregar, mes]);

  const abrir = (tipo: Painel['tipo'], funcionario?: any) => {
    setPainel({ tipo, funcionario });
    document.querySelector('main')?.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const salvo = () => { setPainel(null); carregar(mes); };

  const apagar = async (aviso: string, caminho: string) => {
    if (!confirm(aviso)) return;
    try {
      await pedir(caminho, 'DELETE');
      salvo();
    } catch (e: any) {
      setErro(e.message);
    }
  };

  const pagos = funcionarios.filter((f) => f.pagamento);
  const chave = `${painel?.tipo}-${painel?.funcionario?.id}-${mes}`;

  const cabecalho = (
    <tr className="border-b border-gray-200">
      <th className="p-3 font-semibold">Nome</th>
      <th className="p-3 font-semibold">Cargo</th>
      <th className="p-3 font-semibold">Situação</th>
      <th className="p-3 font-semibold text-right">Salário</th>
      <th className="p-3 font-semibold text-right">Pagamento do mês</th>
      <th className="p-3" />
    </tr>
  );

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* CABEÇALHO PADRÃO */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-start gap-4">
        <div className="flex flex-col gap-1 w-full md:w-auto">
          <h1 className="text-2xl font-bold text-gray-800">Funcionários</h1>
          <p className="text-sm text-gray-500">O pagamento entra como custo do mês escolhido.</p>
        </div>

        <div className="flex flex-col items-end gap-2 w-full md:w-auto">
          <div className="flex flex-wrap items-center justify-end gap-3 w-full">
            <input
              type="month"
              aria-label="Mês do pagamento"
              max={hojeLocal().slice(0, 7)}
              className="border border-gray-300 rounded-lg p-2 text-sm text-gray-900"
              value={mes}
              onChange={(e) => {
                if (!e.target.value) return;
                setPainel(null);
                setMes(e.target.value);
              }}
            />
          </div>
          <button
            type="button"
            onClick={() => abrir('cadastro')}
            className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
          >
            <Plus size={16} /> Novo funcionário
          </button>
        </div>
      </div>

      {erro && (
        <div role="alert" className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-medium border border-red-200 flex items-center gap-2">
          <AlertCircle size={18} /> {erro}
        </div>
      )}

      {painel?.tipo === 'cadastro' && (
        <FormularioFuncionario key={chave} funcionario={painel.funcionario} onSalvo={salvo} onCancelar={() => setPainel(null)} />
      )}
      {painel?.tipo === 'pagamento' && (
        <FormularioPagamento key={chave} funcionario={painel.funcionario} mes={mes} cadeias={cadeias} onSalvo={salvo} onCancelar={() => setPainel(null)} />
      )}

      {/* CARDS DE RESUMO */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { nome: 'Funcionários', valor: funcionarios.length },
          { nome: 'Pagos no mês', valor: pagos.length },
          { nome: 'Total pago no mês', valor: formatarReais(somarReais(pagos.map((f) => f.pagamento.total))) },
        ].map((r) => (
          <div key={r.nome} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
            <p className="text-sm text-gray-600 font-medium">{r.nome}</p>
            <p className="text-2xl font-bold text-gray-900">{r.valor}</p>
          </div>
        ))}
      </div>

      {/* TABELA PADRÃO */}
      <TabelaScroll cabecalho={cabecalho} alturaMax="55vh">
        <tbody className="divide-y divide-gray-200 text-gray-800">
          {funcionarios.length === 0 && (
            <tr>
              <td colSpan={6} className="p-8 text-center text-gray-500 italic">
                {carregando ? 'Carregando...' : 'Nenhum funcionário cadastrado.'}
              </td>
            </tr>
          )}
          {funcionarios.map((f) => (
            <tr key={f.id}>
              <td className="p-3 font-medium">{f.nome}</td>
              <td className="p-3">{f.cargo || '-'}</td>
              <td className="p-3">{STATUS[f.status] ?? f.status}</td>
              <td className="p-3 text-right">{f.salario ? formatarReais(f.salario) : '-'}</td>
              <td className="p-3 text-right font-bold">{f.pagamento ? formatarReais(f.pagamento.total) : '-'}</td>
              <td className="p-3">
                <div className="flex justify-end gap-3 whitespace-nowrap">
                  {f.pagamento ? (
                    <button
                      type="button"
                      onClick={() =>
                        apagar(
                          `Desfazer o pagamento de ${f.nome}? O custo sai de quem o recebeu.`,
                          `funcionarios/${f.id}/pagamentos/${f.pagamento.id}`
                        )
                      }
                      className="text-[#1b4332] font-medium flex items-center gap-1"
                    >
                      <Undo2 size={14} /> Desfazer pagamento
                    </button>
                  ) : (
                    <button type="button" onClick={() => abrir('pagamento', f)} className="text-[#1b4332] font-medium">
                      Lançar pagamento
                    </button>
                  )}
                  <button type="button" aria-label={`Editar ${f.nome}`} onClick={() => abrir('cadastro', f)} className="text-gray-400 hover:text-[#1b4332]">
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Excluir ${f.nome}`}
                    onClick={() =>
                      apagar(`Enviar ${f.nome} para a lixeira? Os pagamentos já lançados continuam nos custos.`, `funcionarios/${f.id}`)
                    }
                    className="text-gray-400 hover:text-red-600"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TabelaScroll>
    </div>
  );
}