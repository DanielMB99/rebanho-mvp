'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useMemo, useState } from 'react';
import { X, MoveRight, AlertCircle, AlertTriangle } from 'lucide-react';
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
export default function CardMovimentacaoLote({
  animaisSelecionados,
  pastos,
  animais,
  onFechar,
  onMoverLote,
}: {
  animaisSelecionados: any[];
  pastos: any[];
  animais: any[];
  onFechar: () => void;
  onMoverLote: (animaisIds: string[], pastoDestinoId: string) => Promise<void>;
}) {
  const [pastoDestino, setPastoDestino] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  // Situações únicas dos animais selecionados
  const situacoesUnicas = useMemo(
    () => Array.from(new Set(animaisSelecionados.map((a) => String(a.situacao || '').toUpperCase()))),
    [animaisSelecionados]
  );

  const situacoesMistas = situacoesUnicas.length > 1;

  // Pastos compatíveis com TODAS as situações (só vale se não for misto)
  const pastosCompativeis = useMemo(() => {
    if (situacoesMistas) return [];
    const sit = situacoesUnicas[0] || '';
    return pastos.filter((p) => pastoCompativelComSituacao(p, sit));
  }, [pastos, situacoesUnicas, situacoesMistas]);

  const animaisNoPastoDestino = pastoDestino
    ? animais.filter((a) => a.pastoId === pastoDestino)
    : [];

  const handleMover = async () => {
    setErro('');
    if (situacoesMistas) {
      setErro('Os animais selecionados têm situações diferentes. Mova-os individualmente ou agrupe por situação.');
      return;
    }
    if (!pastoDestino) {
      setErro('Selecione o pasto de destino.');
      return;
    }
    setCarregando(true);
    try {
      const ids = animaisSelecionados.map((a) => a.id);
      await onMoverLote(ids, pastoDestino);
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
              <MoveRight size={32} className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Mover em Lote</h2>
              <p className="text-green-100 text-sm">{animaisSelecionados.length} animal(is) selecionado(s)</p>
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

          {situacoesMistas && (
            <div className="bg-amber-50 text-amber-800 p-3 rounded-lg text-sm font-medium border border-amber-200 flex items-center gap-2">
              <AlertTriangle size={18} />
              Os animais selecionados têm situações diferentes ({situacoesUnicas.join(', ')}). Mova individualmente
              ou agrupe por situação.
            </div>
          )}

          {/* Lista dos animais selecionados */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-xs text-gray-500 font-medium uppercase mb-2">Animais selecionados:</p>
            <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
              {animaisSelecionados.map((animal) => (
                <span key={animal.id} className="bg-gray-100 text-gray-800 text-xs font-bold px-3 py-1 rounded-full border">
                  {animal.identificacao} {animal.nome ? `- ${animal.nome}` : ''} · {animal.situacao}
                </span>
              ))}
            </div>
          </div>

          {/* Seletor de Pasto de Destino */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <label className="block text-xs font-medium text-gray-700 mb-2">
              Mover todos para qual pasto? ({pastosCompativeis.length} compatível(is))
            </label>
            <select
              className="w-full border border-gray-300 rounded-lg p-3 text-sm text-gray-900 bg-white focus:ring-2 focus:ring-[#2d6a4f] focus:outline-none disabled:bg-gray-100"
              value={pastoDestino}
              onChange={(e) => setPastoDestino(e.target.value)}
              disabled={situacoesMistas}
            >
              <option value="">Selecione um pasto...</option>
              {pastosCompativeis.map((p: any) => (
                <option key={p.id} value={p.id}>
                  {p.nome} — {p.finalidade} ({<AreaFormatada areaHa={p.hectares} />})
                </option>
              ))}
            </select>

            {!situacoesMistas && pastosCompativeis.length === 0 && (
              <div className="mt-2 flex items-start gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
                <AlertTriangle size={14} className="mt-0.5" />
                <span>Nenhum pasto compatível com a situação dos animais selecionados.</span>
              </div>
            )}
          </div>

          {/* Animais já no pasto de destino */}
          {pastoDestino && (
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
              <p className="text-xs text-gray-500 font-medium uppercase mb-2">
                Animais já neste pasto ({animaisNoPastoDestino.length}):
              </p>
              {animaisNoPastoDestino.length === 0 ? (
                <p className="text-sm text-gray-400 italic">Nenhum animal neste pasto ainda.</p>
              ) : (
                <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                  {animaisNoPastoDestino.map((a) => (
                    <span key={a.id} className="bg-gray-100 text-gray-800 text-xs font-bold px-3 py-1 rounded-full border">
                      {a.identificacao} {a.nome ? `- ${a.nome}` : ''}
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
            disabled={carregando || situacoesMistas || pastosCompativeis.length === 0}
            className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-6 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <MoveRight size={16} /> {carregando ? 'Movendo...' : 'Confirmar Movimentação em Lote'}
          </button>
        </div>

      </div>
    </div>
  );
}