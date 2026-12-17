'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useMemo, useState } from 'react';
import { AlertCircle, Save } from 'lucide-react';
import CampoDinamico, { CampoConfig } from './CampoDinamico';
import CamposEspeciais from './CamposEspeciais';
import { camposFixosFallback } from './camposFixos';
import {
  ROTULOS_SEM_PASTO_PADRAO,
  pastoCompativelComSituacao,
  valoresIniciais,
} from './formularioHelpers';
import { useUnidades } from '../../contexts/UnidadesContext';
import {
  pesoParaKg,
  pesoSegundoUnidade,
  labelUnidadePeso,
} from '../../app/rebanho/[especie]/[id]/helpersAnimal';

// ==========================================
// OPÇÕES PADRÃO DE SITUAÇÃO DO ANIMAL
// (usadas quando o formularioConfig não trouxer opcoes para o campo situacao)
// ==========================================
const OPCOES_SITUACAO_PADRAO = [
  { valor: 'SAUDÁVEL', label: 'SAUDÁVEL' },
  { valor: 'EM TRATAMENTO', label: 'EM TRATAMENTO' },
  { valor: 'EM QUARENTENA', label: 'EM QUARENTENA' },
  { valor: 'VENDIDO', label: 'VENDIDO' },
  { valor: 'MORTO', label: 'MORTO' },
  { valor: 'TRANSFERIDO', label: 'TRANSFERIDO' },
];

// ==========================================
// TIPOS
// ==========================================
type FormularioAnimalProps = {
  modo: 'cadastro' | 'edicao';
  especieId: string;
  especieNome: string;
  racas: any[];
  categorias: any[];
  pastos: any[];
  formularioConfig?: any | null;
  animalInicial?: any | null;
  unidadePeso?: string | null;
  unidadeArea?: string | null;
  onSucesso: () => void;
  onCancelar?: () => void;
};

// Campos que têm render especial (selects customizados)
const CAMPOS_ESPECIAIS = new Set(['racaId', 'categoriaId', 'pastoId']);

// ==========================================
// COMPONENTE
// ==========================================
export default function FormularioAnimal({
  modo,
  especieId,
  especieNome,
  racas,
  categorias,
  pastos,
  formularioConfig,
  animalInicial,
  unidadePeso,
  unidadeArea,
  onSucesso,
  onCancelar,
}: FormularioAnimalProps) {
  const { formatarAreaEspecie } = useUnidades();
  const unidadeLabel = labelUnidadePeso(unidadePeso);

  // ==========================================
  // CONFIG (usa o da espécie ou o fallback)
  // ==========================================
  const config = useMemo(() => {
    const temConfigValido =
      formularioConfig &&
      Array.isArray(formularioConfig.secoes) &&
      formularioConfig.secoes.some(
        (s: any) => Array.isArray(s.campos) && s.campos.length > 0
      );

    return temConfigValido ? formularioConfig : camposFixosFallback;
  }, [formularioConfig]);

  // ==========================================
  // SEÇÕES E CAMPOS ORDENADOS
  // + garante opções padrão no campo situacao
  // ==========================================
  const secoesOrdenadas = useMemo(() => {
    const secoes = [...(config.secoes || [])];
    secoes.sort((a: any, b: any) => (a.ordem || 0) - (b.ordem || 0));

    for (const s of secoes) {
      s.campos = (s.campos || []).map((campo: any) => {
        // Se for o campo situação e não vier com opções, injeta as padrão
        if (campo.id === 'situacao') {
          const temOpcoes = Array.isArray(campo.opcoes) && campo.opcoes.length > 0;
          return {
            ...campo,
            opcoes: temOpcoes ? campo.opcoes : OPCOES_SITUACAO_PADRAO,
          };
        }
        return campo;
      });

      (s.campos || []).sort((a: any, b: any) => (a.ordem || 0) - (b.ordem || 0));
    }

    return secoes;
  }, [config]);

  // ==========================================
  // RÓTULO "SEM PASTO" DA ESPÉCIE
  // ==========================================
  const rotuloSemPasto = useMemo(() => {
    const r = formularioConfig?.rotuloSemPasto;
    if (r && String(r).trim().length > 0) return String(r).trim();
    return ROTULOS_SEM_PASTO_PADRAO[especieNome] || 'SEM PASTO';
  }, [formularioConfig, especieNome]);

  // ==========================================
  // VALORES INICIAIS (edição converte peso p/ unidade da espécie)
  // ==========================================
  const [valores, setValores] = useState<Record<string, any>>(() => {
    const base = valoresIniciais(animalInicial, config);
    if (base['peso'] !== undefined && base['peso'] !== null && base['peso'] !== '') {
      base['peso'] = pesoSegundoUnidade(Number(base['peso']), unidadePeso);
    }
    return base;
  });

  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  // ==========================================
  // PASTOS COMPATÍVEIS COM A SITUAÇÃO
  // ==========================================
  const situacaoAtual = valores['situacao'] || 'SAUDÁVEL';
  const pastosCompativeis = useMemo(
    () => pastos.filter((p) => pastoCompativelComSituacao(p, situacaoAtual)),
    [pastos, situacaoAtual]
  );

  const semPasto = !valores['pastoId'];

  // ==========================================
  // ATUALIZA VALOR (ao mudar situação, revalida pasto)
  // ==========================================
  const setValor = (id: string, v: any) => {
    setValores((prev) => {
      const novo = { ...prev, [id]: v };

      if (id === 'situacao') {
        const atualPastoId = prev['pastoId'];
        const aindaCompat = pastosCompativeis.some((p) => p.id === atualPastoId);
        if (!aindaCompat) novo['pastoId'] = '';
      }

      return novo;
    });
  };

  // ==========================================
  // SUBMIT
  // ==========================================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');

    if (semPasto) {
      const ok = confirm(`O animal ficará ${rotuloSemPasto}. Deseja continuar mesmo assim?`);
      if (!ok) return;
    }

    setSalvando(true);

    try {
      // ------------------------------------------
      // Monta dadosExtras com os custom_*
      // ------------------------------------------
      const dadosExtras: Record<string, any> = {};
      for (const chave of Object.keys(valores)) {
        if (chave.startsWith('custom_')) {
          dadosExtras[chave] = valores[chave];
        }
      }

      // ------------------------------------------
      // Peso da unidade da espécie → kg (backend guarda em kg)
      // ------------------------------------------
      const pesoEmKg =
        valores['peso'] !== '' && valores['peso'] !== null && valores['peso'] !== undefined
          ? pesoParaKg(valores['peso'], unidadePeso)
          : null;

      // ------------------------------------------
      // Payload
      // ------------------------------------------
      const payload: Record<string, any> = {
        identificacao: String(valores['identificacao'] || '').replace(/\D/g, ''),
        nome: valores['nome'] || null,
        sisbov: valores['sisbov'] || null,
        dataNascimento: valores['dataNascimento'] || null,
        sexo: valores['sexo'] || null,
        racaId: valores['racaId'] || null,
        categoriaId: valores['categoriaId'] || null,
        situacao: valores['situacao'] || 'SAUDÁVEL',
        peso: pesoEmKg,
        dataUltimaPesagem: valores['dataUltimaPesagem'] || null,
        pastoId: valores['pastoId'] || null,
        origem: valores['origem'] || null,
        origemVendedor: valores['origemVendedor'] || null,
        paiBrinco: valores['paiBrinco'] || null,
        maeBrinco: valores['maeBrinco'] || null,
        especieId,
        dadosExtras: Object.keys(dadosExtras).length > 0 ? dadosExtras : null,
      };

      // ------------------------------------------
      // URL / método
      // ------------------------------------------
      const url =
        modo === 'cadastro'
          ? 'http://127.0.0.1:3333/api/animais'
          : `http://127.0.0.1:3333/api/animais/${animalInicial?.id}`;

      const method = modo === 'cadastro' ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Erro ao salvar.');
      }

      onSucesso();
    } catch (error: any) {
      setErro(error.message || 'Erro ao salvar.');
    } finally {
      setSalvando(false);
    }
  };

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================
  return (
    <div className="max-w-5xl mx-auto bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
      <h1 className="text-2xl font-bold text-[#1b4332] mb-6 border-b pb-2">
        {modo === 'cadastro'
          ? `Cadastro de ${especieNome} — Rebanho`
          : `Editar ${especieNome} — Brinco ${animalInicial?.identificacao || ''}`}
      </h1>

      {/* Mensagem de erro */}
      {erro && (
        <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4 text-sm font-medium border border-red-200 flex items-center gap-2">
          <AlertCircle size={18} /> {erro}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Seções */}
        {secoesOrdenadas.map((secao: any) => {
          const camposVisiveis = (secao.campos || []).filter((c: any) => c.visivel !== false);
          if (camposVisiveis.length === 0) return null;

          return (
            <div key={secao.id} className="pt-4 first:pt-0 border-t first:border-t-0">
              <h2 className="text-sm font-bold text-[#1b4332] mb-3 uppercase tracking-wider">
                {secao.titulo}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {camposVisiveis.map((campo: CampoConfig) => {
                  const ehEspecial = CAMPOS_ESPECIAIS.has(campo.id);

                  // Campo de peso: usa a unidade da espécie no label
                  const campoAjustado =
                    campo.id === 'peso'
                      ? { ...campo, label: `${campo.label || 'Peso'} (${unidadeLabel})` }
                      : campo;

                  if (ehEspecial) {
                    return (
                      <CamposEspeciais
                        key={campo.id}
                        campo={campo}
                        valores={valores}
                        setValor={setValor}
                        racas={racas}
                        categorias={categorias}
                        pastosCompativeis={pastosCompativeis}
                        rotuloSemPasto={rotuloSemPasto}
                      />
                    );
                  }

                  return (
                    <CampoDinamico
                      key={campo.id}
                      campo={campoAjustado}
                      valor={valores[campo.id]}
                      onChange={(v) => setValor(campo.id, v)}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Botões */}
        <div className="flex gap-4 pt-6 border-t mt-6">
          <button
            type="submit"
            disabled={salvando}
            className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-8 py-2 rounded-lg transition-colors disabled:opacity-50 font-medium flex items-center gap-2"
          >
            <Save size={16} />
            {salvando ? 'SALVANDO...' : modo === 'cadastro' ? 'SALVAR CADASTRO' : 'SALVAR ALTERAÇÕES'}
          </button>
          {onCancelar && (
            <button
              type="button"
              onClick={onCancelar}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-2 rounded-lg transition-colors"
            >
              CANCELAR
            </button>
          )}
        </div>
      </form>
    </div>
  );
}