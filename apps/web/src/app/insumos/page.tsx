'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, AlertTriangle, Pencil, Plus, Trash2 } from 'lucide-react';
import { pedir } from '@/utils/api';
import { formatarReais, somarReais } from '@/utils/custos';
import { formatarCusto, formatarQuantidade, SETORES } from '@/utils/insumos';
import FormularioAplicacao from './FormularioAplicacao';
import FormularioEntrada from './FormularioEntrada';
import FormularioInsumo from './FormularioInsumo';
import HistoricoInsumo from './HistoricoInsumo';
import TabelaScroll from '@/components/TabelaScroll';

type Painel = { tipo: 'cadastro' | 'entrada' | 'aplicacao' | 'historico'; insumo?: any };

const campo = 'border border-gray-300 rounded-lg p-2 text-sm text-gray-900 bg-white';

export default function InsumosPage() {
  const [insumos, setInsumos] = useState<any[]>([]);
  const [cadeias, setCadeias] = useState<any[]>([]);
  const [painel, setPainel] = useState<Painel | null>(null);
  const [busca, setBusca] = useState('');
  const [setor, setSetor] = useState('');
  const [soAbaixo, setSoAbaixo] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    try {
      const [i, c] = await Promise.all([pedir('insumos'), pedir('cadeias')]);
      setInsumos(i);
      setCadeias(c);
      setErro('');
    } catch (e: any) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const abrir = (tipo: Painel['tipo'], insumo?: any) => {
    setPainel({ tipo, insumo });
    document.querySelector('main')?.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const fechar = () => setPainel(null);
  const salvo = () => {
    fechar();
    carregar();
  };

  const excluir = async (i: any) => {
    const sobra = Number(i.quantidade) > 0
      ? ` O estoque de ${formatarQuantidade(i.quantidade, i.unidade)} vai junto e volta se for restaurado.`
      : '';
    if (!confirm(`Enviar ${i.nome} para a lixeira?${sobra}`)) return;
    try {
      await pedir(`insumos/${i.id}`, 'DELETE');
      salvo();
    } catch (e: any) {
      setErro(e.message);
    }
  };

  const texto = busca.trim().toUpperCase();
  const visiveis = insumos.filter(
    (i) =>
      (!setor || i.modulo === setor) &&
      (!soAbaixo || i.abaixoDoMinimo) &&
      (!texto || `${i.nome} ${i.categoria} ${i.fornecedor ?? ''}`.includes(texto))
  );
  const abaixo = insumos.filter((i) => i.abaixoDoMinimo).length;

  // Remonta o formulário ao trocar de insumo
  const chave = `${painel?.tipo}-${painel?.insumo?.id}`;

  // Cabeçalho da tabela (sticky via TabelaScroll)
  const cabecalho = (
    <tr className="border-b border-gray-200">
      <th className="p-3 font-semibold">Insumo</th>
      <th className="p-3 font-semibold">Setor</th>
      <th className="p-3 font-semibold text-right">Estoque</th>
      <th className="p-3 font-semibold text-right">Custo médio</th>
      <th className="p-3 font-semibold text-right">Valor</th>
      <th className="p-3" />
    </tr>
  );

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* CABEÇALHO PADRÃO: título + busca abaixo, botão novo à direita */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-start gap-4">
        <div className="flex flex-col gap-2 w-full md:w-auto">
          <h1 className="text-2xl font-bold text-gray-800">Insumos</h1>
          <p className="text-sm text-gray-500">A compra aumenta o estoque; a aplicação vira custo.</p>
          <input
            type="search"
            aria-label="Buscar insumo"
            placeholder="Buscar por nome, categoria ou fornecedor"
            className={`${campo} w-full md:w-80`}
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>

        <div className="flex flex-col items-end gap-2 w-full md:w-auto">
          <button
            type="button"
            onClick={() => abrir('cadastro')}
            className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
          >
            <Plus size={16} /> Novo insumo
          </button>
        </div>
      </div>

      {erro && (
        <div role="alert" className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-medium border border-red-200 flex items-center gap-2">
          <AlertCircle size={18} /> {erro}
        </div>
      )}

      {painel?.tipo === 'cadastro' && (
        <FormularioInsumo key={chave} insumo={painel.insumo} onSalvo={salvo} onCancelar={fechar} />
      )}
      {painel?.tipo === 'entrada' && (
        <FormularioEntrada key={chave} insumo={painel.insumo} onSalvo={salvo} onCancelar={fechar} />
      )}
      {painel?.tipo === 'aplicacao' && (
        <FormularioAplicacao key={chave} insumo={painel.insumo} cadeias={cadeias} onSalvo={salvo} onCancelar={fechar} />
      )}
      {painel?.tipo === 'historico' && (
        <HistoricoInsumo key={chave} insumoId={painel.insumo.id} onMudou={carregar} onFechar={fechar} />
      )}

      {/* CARDS DE RESUMO */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { nome: 'Valor em estoque', valor: formatarReais(somarReais(insumos.map((i) => i.valorEstoque))) },
          { nome: 'Insumos cadastrados', valor: insumos.length },
          { nome: 'Abaixo do mínimo', valor: abaixo },
        ].map((r) => (
          <div key={r.nome} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
            <p className="text-sm text-gray-600 font-medium">{r.nome}</p>
            <p className="text-2xl font-bold text-gray-900">{r.valor}</p>
          </div>
        ))}
      </div>

      {/* FILTROS */}
      <div className="flex flex-wrap items-center gap-3">
        <select aria-label="Setor" className={campo} value={setor} onChange={(e) => setSetor(e.target.value)}>
          <option value="">Todos os setores</option>
          {Object.entries(SETORES).map(([valor, nome]) => (
            <option key={valor} value={valor}>{nome}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm text-gray-800">
          <input type="checkbox" checked={soAbaixo} onChange={(e) => setSoAbaixo(e.target.checked)} />
          Só abaixo do mínimo
        </label>
      </div>

      {/* TABELA PADRÃO (TabelaScroll: altura fixa, scroll interno, cabeçalho sticky) */}
      <TabelaScroll cabecalho={cabecalho} alturaMax="55vh">
        <tbody className="divide-y divide-gray-200 text-gray-800">
          {visiveis.length === 0 && (
            <tr>
              <td colSpan={6} className="p-8 text-center text-gray-500 italic">
                {carregando ? 'Carregando...' : 'Nenhum insumo encontrado.'}
              </td>
            </tr>
          )}
          {visiveis.map((i) => (
            <tr key={i.id}>
              <td className="p-3">
                <span className="font-medium">{i.nome}</span>
                <span className="block text-xs text-gray-500">{i.categoria}</span>
              </td>
              <td className="p-3">{SETORES[i.modulo]}</td>
              <td className="p-3 text-right">
                {formatarQuantidade(i.quantidade, i.unidade)}
                {i.abaixoDoMinimo && (
                  <span className="flex items-center justify-end gap-1 text-xs text-amber-700 font-medium">
                    <AlertTriangle size={12} /> mínimo: {formatarQuantidade(i.estoqueMinimo)}
                  </span>
                )}
              </td>
              <td className="p-3 text-right">{formatarCusto(i.custoMedio)}</td>
              <td className="p-3 text-right font-bold">{formatarReais(i.valorEstoque)}</td>
              <td className="p-3">
                <div className="flex justify-end gap-3 whitespace-nowrap">
                  <button type="button" onClick={() => abrir('entrada', i)} className="text-[#1b4332] font-medium">Comprar</button>
                  <button type="button" disabled={Number(i.quantidade) === 0} onClick={() => abrir('aplicacao', i)} className="text-[#1b4332] font-medium disabled:text-gray-300">Aplicar</button>
                  <button type="button" onClick={() => abrir('historico', i)} className="text-[#1b4332] font-medium">Movimentos</button>
                  <button type="button" aria-label={`Editar ${i.nome}`} onClick={() => abrir('cadastro', i)} className="text-gray-400 hover:text-[#1b4332]">
                    <Pencil size={16} />
                  </button>
                  <button type="button" aria-label={`Excluir ${i.nome}`} onClick={() => excluir(i)} className="text-gray-400 hover:text-red-600">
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