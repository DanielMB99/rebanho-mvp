'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useMemo, useState } from 'react';
import { X, MoveRight, AlertCircle, AlertTriangle, Warehouse } from 'lucide-react';
import AreaFormatada from '../../../../components/AreaFormatada';

// ==========================================
// REGRA DE COMPATIBILIDADE PASTO x SITUAÇÃO
// ==========================================
function pastoCompativelComSituacao(pasto: any, situacao: string): boolean {
  if (!pasto) return false;
  if (pasto.status === 'BLOQUEADO' || pasto.situacao === 'BLOQUEADO') return false;
  if (pasto.status !== 'ATIVO') return false;

  const sit = String(situacao || '').toUpperCase();
  const fin = String(pasto.finalidade || 'ATIVO').toUpperCase();

  if (fin === 'ATIVO') return sit === 'SAUDÁVEL';
  if (fin === 'QUARENTENA') return sit === 'EM QUARENTENA';
  if (fin === 'TRATAMENTO') return sit === 'EM TRATAMENTO';
  if (fin === 'ISOLAMENTO') return sit === 'EM QUARENTENA' || sit === 'EM TRATAMENTO';
  return true;
}

// ==========================================
// COMPONENTE
// ==========================================
export default function CardMovimentacaoPasto({
  pastos,
  animais,
  onFechar,
  onMoverPasto,
}: {
  pastos: any[];
  animais: any[];
  onFechar: () => void;
  onMoverPasto: (pastoOrigemId: string, pastoDestinoId: string) => Promise<void>;
}) {
  const [pastoOrigem, setPastoOrigem] = useState('');
  const [pastoDestino, setPastoDestino] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  const animaisNoPastoOrigem = pastoOrigem
    ? animais.filter((a) => a.pastoId === pastoOrigem)
    : [];

  // Situações únicas no pasto de origem
  const situacoesOrigem = useMemo(
    () => Array.from(new Set(animaisNoPastoOrigem.map((a) => String(a.situacao || '').toUpperCase()))),
    [animaisNoPastoOrigem]
  );

  const situacoesMistas = situacoesOrigem.length > 1;

  // Pastos de destino compatíveis (se origem não for mista)
  const pastosDestinoCompativeis = useMemo(() => {
    if (!pastoOrigem || situacoesMistas) return [];
    const sit = situacoesOrigem[0] || '';
    return pastos.filter((p) => p.id !== pastoOrigem && pastoCompativelComSituacao(p, sit));
  }, [pastos, pastoOrigem, situacoesMistas, situacoesOrigem]);

  const animaisNoPastoDestino = pastoDestino
    ? animais.filter((a) => a.pastoId === pastoDestino)
    : [];

  const handleMover = async () => {
    setErro('');
    if (!pastoOrigem) {
      setErro('Selecione o pasto de origem.');
      return;
    }
    if (situacoesMistas) {
      setErro('O pasto de origem tem animais com situações diferentes. Mova individualmente ou em lote.');
      return;
    }
    if (!pastoDestino) {
      setErro('Selecione o pasto de destino.');
      return;
    }
    if (pastoOrigem === pastoDestino) {
      setErro('O pasto de destino deve ser diferente do pasto de origem.');
      return;
    }
    if (animaisNoPastoOrigem.length === 0) {
      setErro('Não há animais no pasto de origem para mover.');
      return;
    }

    setCarregando(true);
    try {
      await onMoverPasto(pastoOrigem, pastoDestino);
      onFechar();
    } catch (error: any) {
      setErro(error.message || 'Erro ao mover animais.');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-gray-100 animate-fade-in">

        {/* CABEÇALHO */}
        <div className="bg-gradient-to-r from-[#1b4332] to-[#2d6a4f] p-6 text-white relative">
          <button
            onClick={onFechar}
            className="absolute top-4 right-4 text-white/80 hover:text-white hover:bg-white/20 rounded-full p-1 transition-colors"
          >
            <X size={24} />
          </button>

          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Warehouse size={32} className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Mover Pasto Inteiro</h2>
              <p className="text-green-100 text-sm">Transfira todos os animais de um pasto para outro.</p>
            </div>
          </div>
        </div>

        {/* CORPO */}
        <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto bg-gray-50/50">

          {erro && (
            <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-medium border border-red-200 flex items-center gap-2">
              <AlertCircle size={18} /> {erro}
            </div>
          )}

          {/* Seletor de Pasto de Origem */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <label className="block text-xs font-medium text-gray-700 mb-2">Pasto de Origem</label>
            <select
              className="w-full border border-gray-300 rounded-lg p-3 text-sm text-gray-900 bg-white focus:ring-2 focus:ring-[#2d6a4f] focus:outline-none"
              value={pastoOrigem}
              onChange={(e) => {
                setPastoOrigem(e.target.value);
                setPastoDestino('');
              }}
            >
              <option value="">Selecione o pasto de origem...</option>
              {pastos.map((p: any) => (
                <option key={p.id} value={p.id}>
                  {p.nome} — {p.finalidade} ({<AreaFormatada areaHa={p.hectares} />})
                </option>
              ))}
            </select>
          </div>

          {/* Lista de Animais no Pasto de Origem */}
          {pastoOrigem && (
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
              <p className="text-xs text-gray-500 font-medium uppercase mb-2">
                Animais no pasto de origem ({animaisNoPastoOrigem.length}):
              </p>
              {animaisNoPastoOrigem.length === 0 ? (
                <p className="text-sm text-gray-400 italic">Nenhum animal neste pasto.</p>
              ) : (
                <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                  {animaisNoPastoOrigem.map((animal) => (
                    <span key={animal.id} className="bg-gray-100 text-gray-800 text-xs font-bold px-3 py-1 rounded-full border">
                      {animal.identificacao} {animal.nome ? `- ${animal.nome}` : ''} · {animal.situacao}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {situacoesMistas && (
            <div className="bg-amber-50 text-amber-800 p-3 rounded-lg text-sm font-medium border border-amber-200 flex items-center gap-2">
              <AlertTriangle size={18} />
              O pasto de origem tem animais com situações diferentes ({situacoesOrigem.join(', ')}). Mova individualmente
              ou em lote.
            </div>
          )}

          {/* Seletor de Pasto de Destino */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <label className="block text-xs font-medium text-gray-700 mb-2">
              Pasto de Destino ({pastosDestinoCompativeis.length} compatível(is))
            </label>
            <select
              className="w-full border border-gray-300 rounded-lg p-3 text-sm text-gray-900 bg-white focus:ring-2 focus:ring-[#2d6a4f] focus:outline-none disabled:bg-gray-100"
              value={pastoDestino}
              onChange={(e) => setPastoDestino(e.target.value)}
              disabled={!pastoOrigem || situacoesMistas}
            >
              <option value="">Selecione o pasto de destino...</option>
              {pastosDestinoCompativeis.map((p: any) => (
                <option key={p.id} value={p.id}>
                  {p.nome} — {p.finalidade} ({<AreaFormatada areaHa={p.hectares} />})
                </option>
              ))}
            </select>

            {pastoOrigem && !situacoesMistas && pastosDestinoCompativeis.length === 0 && (
              <div className="mt-2 flex items-start gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
                <AlertTriangle size={14} className="mt-0.5" />
                <span>Nenhum pasto compatível com a situação dos animais deste pasto.</span>
              </div>
            )}
          </div>

          {/* Animais que já estão no pasto de destino */}
          {pastoDestino && (
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
              <p className="text-xs text-gray-500 font-medium uppercase mb-2">
                Animais já neste pasto de destino ({animaisNoPastoDestino.length}):
              </p>
              {animaisNoPastoDestino.length === 0 ? (
                <p className="text-sm text-gray-400 italic">Nenhum animal neste pasto ainda.</p>
              ) : (
                <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                  {animaisNoPastoDestino.map((animal) => (
                    <span key={animal.id} className="bg-gray-100 text-gray-800 text-xs font-bold px-3 py-1 rounded-full border">
                      {animal.identificacao} {animal.nome ? `- ${animal.nome}` : ''}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

        {/* RODAPÉ */}
        <div className="p-4 border-t border-gray-200 flex justify-end gap-3 bg-white">
          <button
            onClick={onFechar}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleMover}
            disabled={carregando || situacoesMistas || animaisNoPastoOrigem.length === 0 || pastosDestinoCompativeis.length === 0}
            className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-6 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <MoveRight size={16} /> {carregando ? 'Movendo...' : `Mover ${animaisNoPastoOrigem.length} Animal(is)`}
          </button>
        </div>

      </div>
    </div>
  );
}