'use client';

// ==========================================
// MODAL DE NOVA APLICAÇÃO SANITÁRIA
// - Escolhe insumo e auto-preenche carência/próxima dose/dose/via a partir
//   do dadosExtras do insumo (editável).
// - Destino por nome (animal/grupo/lote/ciclo/pasto).
// - Aceita animalIdsIniciais (aplicação em massa a partir da lista).
// - Aceita destinoInicial (pasto/lote) para abrir já com o destino escolhido
//   (botão "Aplicar sanidade" no detalhe do pasto e do lote).
// ==========================================
import { useEffect, useState } from 'react';
import { pedir } from '@/utils/api';
import type { Insumo } from './tipos';

// ==========================================
// TIPOS
// ==========================================
type DestinoTipo = 'ANIMAL' | 'GRUPO' | 'LOTE' | 'CICLO' | 'PASTO' | 'TODOS';

type DestinoInicial = {
  tipo: DestinoTipo;
  id?: string;
};

type Props = {
  especie: string;
  insumos: Insumo[];
  animalIdsIniciais?: string[];
  destinoInicial?: DestinoInicial;
  onFechar: () => void;
  onSalvar: (dados: any) => Promise<void>;
};

type Opcao = { id: string; label: string };

// ==========================================
// COMPONENTE
// ==========================================
export default function ModalNovaAplicacao({
  especie,
  insumos,
  animalIdsIniciais,
  destinoInicial,
  onFechar,
  onSalvar,
}: Props) {
  // Estado do formulário
  const [insumoId, setInsumoId] = useState('');
  const [data, setData] = useState(new Date().toISOString().slice(0, 10));
  const [quantidade, setQuantidade] = useState('');

  // Destino: se veio destinoInicial, já começa com o tipo e o id
  const [destinoTipo, setDestinoTipo] = useState<DestinoTipo>(
    destinoInicial?.tipo || (animalIdsIniciais?.length ? 'ANIMAL' : 'ANIMAL')
  );
  const [destinoId, setDestinoId] = useState(
    destinoInicial?.id || (animalIdsIniciais?.length === 1 ? animalIdsIniciais[0] : '')
  );

  const [dose, setDose] = useState('');
  const [via, setVia] = useState('');
  const [loteProduto, setLoteProduto] = useState('');
  const [carenciaDias, setCarenciaDias] = useState('');
  const [proximaDose, setProximaDose] = useState('');
  const [observacao, setObservacao] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erroForm, setErroForm] = useState('');

  // Listas de opções de destino
  const [animais, setAnimais] = useState<Opcao[]>([]);
  const [grupos, setGrupos] = useState<Opcao[]>([]);
  const [lotes, setLotes] = useState<Opcao[]>([]);
  const [ciclos, setCiclos] = useState<Opcao[]>([]);
  const [pastos, setPastos] = useState<Opcao[]>([]);

  // ==========================================
  // CARREGA AS OPÇÕES DE DESTINO
  // ==========================================
  useEffect(() => {
    pedir(`animais?especie=${encodeURIComponent(especie)}`)
      .then((lista: any[]) => {
        setAnimais(
          lista
            .filter((a) => a.registro !== 'GRUPO' && a.registro !== 'COLMEIA' && a.status !== 'INATIVO')
            .map((a) => ({ id: a.id, label: `${a.identificacao}${a.nome ? ` — ${a.nome}` : ''}` }))
        );
        setGrupos(
          lista
            .filter((a) => a.registro === 'GRUPO' && a.status !== 'INATIVO')
            .map((a) => ({ id: a.id, label: `${a.identificacao} — ${a.quantidade} cabeças` }))
        );
      })
      .catch(() => {});

    pedir(`lotes?especie=${encodeURIComponent(especie)}`)
      .then((lista: any[]) => setLotes(lista.filter((l) => !l.fim).map((l) => ({ id: l.id, label: l.nome }))))
      .catch(() => {});

    pedir(`ciclos?especie=${encodeURIComponent(especie)}`)
      .then((lista: any[]) => setCiclos(lista.filter((c) => !c.fim).map((c) => ({ id: c.id, label: c.nome }))))
      .catch(() => {});

    pedir(`pastos?especie=${encodeURIComponent(especie)}`)
      .then((lista: any[]) => setPastos(lista.map((p) => ({ id: p.id, label: p.nome }))))
      .catch(() => {});
  }, [especie]);

  // ==========================================
  // AUTO-PREENCHIMENTO AO ESCOLHER INSUMO
  // Usa dadosExtras do insumo (carência, dose, via, periodicidade).
  // ==========================================
  useEffect(() => {
    const escolhido: any = insumos.find((i) => i.id === insumoId);
    const extras = escolhido?.dadosExtras || {};
    if (extras.periodoDeCarenciaDias != null) setCarenciaDias(String(extras.periodoDeCarenciaDias));
    if (extras.dosePadrao) setDose(String(extras.dosePadrao));
    if (extras.viaPadrao) setVia(String(extras.viaPadrao));
    if (extras.periodicidadeDias) {
      const d = new Date(data + 'T00:00:00');
      d.setDate(d.getDate() + Number(extras.periodicidadeDias));
      setProximaDose(d.toISOString().slice(0, 10));
    }
  }, [insumoId]);

  // Opções exibidas no select de destino, conforme o tipo escolhido
  const opcoesDestino: Opcao[] =
    destinoTipo === 'ANIMAL' ? animais :
    destinoTipo === 'GRUPO' ? grupos :
    destinoTipo === 'LOTE' ? lotes :
    destinoTipo === 'CICLO' ? ciclos :
    destinoTipo === 'PASTO' ? pastos :
    [];

  // ==========================================
  // SALVAR
  // ==========================================
  const salvar = async () => {
    setErroForm('');
    if (!insumoId) return setErroForm('Escolha o insumo.');
    if (!quantidade) return setErroForm('Informe a quantidade.');
    if (destinoTipo !== 'TODOS' && !destinoId) return setErroForm('Escolha o destino.');
    setSalvando(true);
    try {
      // Em massa: dispara uma aplicação por animal selecionado
      if (animalIdsIniciais && animalIdsIniciais.length > 0) {
        for (const animalId of animalIdsIniciais) {
          await onSalvar({
            insumoId,
            data,
            quantidade,
            destinoTipo: 'ANIMAL',
            destinoId: animalId,
            dose: dose || undefined,
            via: via || undefined,
            loteProduto: loteProduto || undefined,
            carenciaDias: carenciaDias ? Number(carenciaDias) : undefined,
            proximaDose: proximaDose || undefined,
            observacao: observacao || undefined,
          });
        }
        return;
      }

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

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================
  return (
    // Fundo escuro translúcido com blur; centraliza o modal; z-50 acima do restante
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      {/* Card do modal: branco, cantos arredondados (rounded-2xl), sombra forte,
          largura máxima, padding, espaçamento vertical e scroll interno */}
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        {/* Título em cinza-escuro, negrito */}
        <h3 className="text-lg font-bold text-gray-800">Registrar aplicação sanitária</h3>

        {/* Aviso de aplicação em massa (quando veio animalIdsIniciais) */}
        {animalIdsIniciais && animalIdsIniciais.length > 0 && (
          <p className="text-xs text-[#1b4332] bg-green-50 border border-green-200 rounded-lg p-2">
            Aplicação em massa para {animalIdsIniciais.length} animal(is) selecionado(s).
          </p>
        )}

        {/* Mensagem de erro do formulário */}
        {erroForm && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-2">
            {erroForm}
          </p>
        )}

        {/* Grade de campos: 1 coluna no mobile, 2 no desktop */}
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
                setDestinoTipo(e.target.value as DestinoTipo);
                setDestinoId('');
              }}
              className="mt-1 w-full border border-gray-300 rounded-lg p-2 text-sm"
              disabled={!!animalIdsIniciais?.length}
            >
              <option value="ANIMAL">Animal</option>
              <option value="GRUPO">Grupo</option>
              <option value="LOTE">Lote</option>
              <option value="CICLO">Ciclo</option>
              <option value="PASTO">Pasto</option>
              <option value="TODOS">Todos os animais da espécie</option>
            </select>
          </label>

          {destinoTipo !== 'TODOS' && !animalIdsIniciais?.length && (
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

        {/* Rodapé: botões alinhados à direita */}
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