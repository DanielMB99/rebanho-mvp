'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useMemo, useState } from 'react';
import { X, MoveRight, MapPin, Scale, AlertCircle, AlertTriangle } from 'lucide-react';
import { useUnidades } from '../../../../contexts/UnidadesContext';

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
export default function CardMovimentacao({
  animal,
  pastos,
  animais,
  unidadePeso,
  unidadeArea,
  onFechar,
  onMover,
}: {
  animal: any;
  pastos: any[];
  animais: any[];
  unidadePeso?: string | null;
  unidadeArea?: string | null;
  onFechar: () => void;
  onMover: (animalId: string, pastoDestinoId: string) => Promise<void>;
}) {
  const [pastoDestino, setPastoDestino] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const { formatarPesoEspecie, formatarAreaEspecie } = useUnidades();

  const pastosCompativeis = useMemo(
    () => pastos.filter((p) => pastoCompativelComSituacao(p, animal.situacao)),
    [pastos, animal.situacao]
  );

  const animaisNoPastoDestino = pastoDestino
    ? animais.filter((a) => a.pastoId === pastoDestino)
    : [];

  const handleMover = async () => {
    setErro('');
    if (!pastoDestino) {
      setErro('Selecione o pasto de destino.');
      return;
    }
    setCarregando(true);
    try {
      await onMover(animal.id, pastoDestino);
      onFechar();
    } catch (error: any) {
      setErro(error.message || 'Erro ao mover animal.');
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
              <span className="text-3xl">🐂</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold">Brinco: {animal.identificacao}</h2>
              <p className="text-green-100 text-sm">{animal.nome || 'SEM NOME'}</p>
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

          {/* Informações Atuais */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
              <p className="text-xs text-gray-500 font-medium uppercase mb-1">Espécie / Raça</p>
              <p className="text-sm font-bold text-gray-900">
                {animal.especie?.nome} / {animal.raca?.nome || '-'}
              </p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
              <p className="text-xs text-gray-500 font-medium uppercase mb-1">Peso</p>
              <p className="text-sm font-bold text-gray-900 flex items-center gap-1">
                <Scale size={14} className="text-[#2d6a4f]" />
                {formatarPesoEspecie(animal.peso, unidadePeso)}
              </p>
            </div>
          </div>

          {/* Localização Atual */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-xs text-gray-500 font-medium uppercase mb-1">Pasto Atual</p>
            <p className="text-lg font-bold text-[#1b4332] flex items-center gap-2">
              <MapPin size={18} /> {animal.pasto?.nome || 'SEM PASTO'}
            </p>
          </div>

          {/* Seleção do Pasto de Destino */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <label className="block text-xs font-medium text-gray-700 mb-2">
              Mover para qual pasto? ({pastosCompativeis.length} compatível(is))
            </label>
            <select
              className="w-full border border-gray-300 rounded-lg p-3 text-sm text-gray-900 bg-white focus:ring-2 focus:ring-[#2d6a4f] focus:outline-none"
              value={pastoDestino}
              onChange={(e) => setPastoDestino(e.target.value)}
            >
              <option value="">Selecione um pasto...</option>
              {pastosCompativeis.map((p: any) => (
                <option key={p.id} value={p.id}>
                  {p.nome} — {p.finalidade} ({formatarAreaEspecie(p.hectares, unidadeArea)})
                </option>
              ))}
            </select>

            {pastosCompativeis.length === 0 && (
              <div className="mt-2 flex items-start gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
                <AlertTriangle size={14} className="mt-0.5" />
                <span>
                  Nenhum pasto compatível com a situação "{animal.situacao}". Crie um pasto de finalidade
                  compatível (QUARENTENA, TRATAMENTO ou ISOLAMENTO) ou use um pasto ATIVO para animais saudáveis.
                </span>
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
            disabled={carregando || pastosCompativeis.length === 0}
            className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-6 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <MoveRight size={16} /> {carregando ? 'Movendo...' : 'Confirmar Movimentação'}
          </button>
        </div>

      </div>
    </div>
  );
}