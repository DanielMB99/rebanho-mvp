'use client';

// ==========================================
// MODAL DE NOVA APLICAÇÃO SANITÁRIA
// Permite escolher o destino por nome (animal, grupo, lote, ciclo, pasto)
// em vez de digitar o ID. Carrega as listas da espécie ao abrir.
// ==========================================
import { useEffect, useState } from 'react';
import { pedir } from '@/utils/api';
import type { Insumo } from './tipos';

type Props = {
  especie: string;
  insumos: Insumo[];
  onFechar: () => void;
  onSalvar: (dados: any) => Promise<void>;
};

type Opcao = { id: string; label: string };

export default function ModalNovaAplicacao({ especie, insumos, onFechar, onSalvar }: Props) {
  const [insumoId, setInsumoId] = useState('');
  const [data, setData] = useState(new Date().toISOString().slice(0, 10));
  const [quantidade, setQuantidade] = useState('');
  const [destinoTipo, setDestinoTipo] = useState('ANIMAL');
  const [destinoId, setDestinoId] = useState('');
  const [dose, setDose] = useState('');
  const [via, setVia] = useState('');
  const [loteProduto, setLoteProduto] = useState('');
  const [carenciaDias, setCarenciaDias] = useState('');
  const [proximaDose, setProximaDose] = useState('');
  const [observacao, setObservacao] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erroForm, setErroForm] = useState('');

  // Listas de destinos carregadas da API
  const [animais, setAnimais] = useState<Opcao[]>([]);
  const [grupos, setGrupos] = useState<Opcao[]>([]);
  const [lotes, setLotes] = useState<Opcao[]>([]);
  const [ciclos, setCiclos] = useState<Opcao[]>([]);
  const [pastos, setPastos] = useState<Opcao[]>([]);

  useEffect(() => {
    // Animais e grupos da espécie
    pedir(`animais?especie=${encodeURIComponent(especie)}`)
      .then((lista: any[]) => {
        setAnimais(
          lista
            .filter((a) => a.registro !== 'GRUPO' && a.registro !== 'COLMEIA' && a.status !== 'INATIVO')
            .map((a) => ({
              id: a.id,
              label: `${a.identificacao}${a.nome ? ` — ${a.nome}` : ''}`,
            }))
        );
        setGrupos(
          lista
            .filter((a) => a.registro === 'GRUPO' && a.status !== 'INATIVO')
            .map((a) => ({
              id: a.id,
              label: `${a.identificacao} — ${a.quantidade} cabeças`,
            }))
        );
      })
      .catch(() => {});

    // Lotes da espécie (não encerrados)
    pedir(`lotes?especie=${encodeURIComponent(especie)}`)
      .then((lista: any[]) =>
        setLotes(
          lista
            .filter((l) => !l.fim)
            .map((l) => ({ id: l.id, label: l.nome }))
        )
      )
      .catch(() => {});

    // Ciclos da espécie (não encerrados)
    pedir(`ciclos?especie=${encodeURIComponent(especie)}`)
      .then((lista: any[]) =>
        setCiclos(
          lista
            .filter((c) => !c.fim)
            .map((c) => ({ id: c.id, label: c.nome }))
        )
      )
      .catch(() => {});

    // Pastos compatíveis com a espécie
    pedir(`pastos?especie=${encodeURIComponent(especie)}`)
      .then((lista: any[]) =>
        setPastos(lista.map((p) => ({ id: p.id, label: p.nome })))
      )
      .catch(() => {});
  }, [especie]);

  // Opções exibidas conforme o tipo de destino escolhido
  const opcoesDestino: Opcao[] =
    destinoTipo === 'ANIMAL' ? animais :
    destinoTipo === 'GRUPO' ? grupos :
    destinoTipo === 'LOTE' ? lotes :
    destinoTipo === 'CICLO' ? ciclos :
    destinoTipo === 'PASTO' ? pastos :
    [];

  const salvar = async () => {
    setErroForm('');
    if (!insumoId) return setErroForm('Escolha o insumo.');
    if (!quantidade) return setErroForm('Informe a quantidade.');
    if (destinoTipo !== 'TODOS' && !destinoId) {
      return setErroForm('Escolha o destino.');
    }
    setSalvando(true);
    try {
      await onSalvar({
        insumoId,
        data,
        quantidade,
        destinoTipo,
        destinoId: destinoTipo === 'TODOS' ? undefined : destinoId,
        dose: dose || undefined,
        via: via || undefined,
        loteProduto: loteProduto || undefined,
        carenciaDias: carenciaDias ? Number(carenciaDias) : undefined,
        proximaDose: proximaDose || undefined,
        observacao: observacao || undefined,
      });
    } catch (e: any) {
      setErroForm(e.message || 'Erro ao registrar.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    // VISUAL: fundo escurecido com blur, centralizando o modal
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      {/* VISUAL: card do modal (branco, cantos arredondados, sombra forte, largura média, rolagem se necessário) */}
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-bold text-gray-800">Registrar aplicação sanitária</h3>

        {erroForm && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-2">
            {erroForm}
          </p>
        )}

        {/* VISUAL: grade de campos (1 coluna em telas pequenas, 2 em médias) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="text-sm text-gray-700">
            Insumo *
            <select
              value={insumoId}
              onChange={(e) => setInsumoId(e.target.value)}
              className="mt-1 w-full border border-gray-300 rounded-lg p-2 text-sm"
            >
              <option value="">Selecione...</option>
              {insumos.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.nome} ({i.unidade})
                </option>
              ))}
            </select>
          </label>

          <label className="text-sm text-gray-700">
            Data *
            <input
              type="date"
              value={data}
              onChange={(e) => setData(e.target.value)}
              className="mt-1 w-full border border-gray-300 rounded-lg p-2 text-sm"
            />
          </label>

          <label className="text-sm text-gray-700">
            Quantidade *
            <input
              type="number"
              step="0.001"
              value={quantidade}
              onChange={(e) => setQuantidade(e.target.value)}
              className="mt-1 w-full border border-gray-300 rounded-lg p-2 text-sm"
            />
          </label>

          <label className="text-sm text-gray-700">
            Destino *
            <select
              value={destinoTipo}
              onChange={(e) => {
                setDestinoTipo(e.target.value);
                setDestinoId('');
              }}
              className="mt-1 w-full border border-gray-300 rounded-lg p-2 text-sm"
            >
              <option value="ANIMAL">Animal</option>
              <option value="GRUPO">Grupo</option>
              <option value="LOTE">Lote</option>
              <option value="CICLO">Ciclo</option>
              <option value="PASTO">Pasto</option>
              <option value="TODOS">Todos os animais da espécie</option>
            </select>
          </label>

          {destinoTipo !== 'TODOS' && (
            <label className="text-sm text-gray-700 md:col-span-2">
              Selecione o destino *
              <select
                value={destinoId}
                onChange={(e) => setDestinoId(e.target.value)}
                className="mt-1 w-full border border-gray-300 rounded-lg p-2 text-sm"
              >
                <option value="">Selecione...</option>
                {opcoesDestino.map((o) => (
                  <option key={o.id} value={o.id}>{o.label}</option>
                ))}
              </select>
            </label>
          )}

          <label className="text-sm text-gray-700">
            Dose
            <input
              value={dose}
              onChange={(e) => setDose(e.target.value)}
              className="mt-1 w-full border border-gray-300 rounded-lg p-2 text-sm"
              placeholder="ex.: 2 ml"
            />
          </label>

          <label className="text-sm text-gray-700">
            Via
            <select
              value={via}
              onChange={(e) => setVia(e.target.value)}
              className="mt-1 w-full border border-gray-300 rounded-lg p-2 text-sm"
            >
              <option value="">-</option>
              <option value="INTRAMUSCULAR">Intramuscular</option>
              <option value="SUBCUTANEA">Subcutânea</option>
              <option value="INTRADERMICA">Intradérmica</option>
              <option value="ORAL">Oral</option>
              <option value="TOPICA">Tópica</option>
              <option value="INTRANASAL">Intranasal</option>
              <option value="OUTRA">Outra</option>
            </select>
          </label>

          <label className="text-sm text-gray-700">
            Lote do produto
            <input
              value={loteProduto}
              onChange={(e) => setLoteProduto(e.target.value)}
              className="mt-1 w-full border border-gray-300 rounded-lg p-2 text-sm"
            />
          </label>

          <label className="text-sm text-gray-700">
            Carência (dias)
            <input
              type="number"
              value={carenciaDias}
              onChange={(e) => setCarenciaDias(e.target.value)}
              className="mt-1 w-full border border-gray-300 rounded-lg p-2 text-sm"
            />
          </label>

          <label className="text-sm text-gray-700 md:col-span-2">
            Próxima dose (opcional)
            <input
              type="date"
              value={proximaDose}
              onChange={(e) => setProximaDose(e.target.value)}
              className="mt-1 w-full border border-gray-300 rounded-lg p-2 text-sm"
            />
          </label>

          <label className="text-sm text-gray-700 md:col-span-2">
            Observação
            <input
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
              className="mt-1 w-full border border-gray-300 rounded-lg p-2 text-sm"
            />
          </label>
        </div>

        {/* VISUAL: rodapé com botões alinhados à direita */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={onFechar}
            className="px-4 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={salvar}
            disabled={salvando}
            className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50 transition-colors"
          >
            {salvando ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </div>
    </div>
  );
}