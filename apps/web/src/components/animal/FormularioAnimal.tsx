'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useMemo, useState } from 'react';
import { AlertCircle, Save } from 'lucide-react';
import CampoDinamico, { CampoConfig } from './CampoDinamico';
import CamposEspeciais from './CamposEspeciais';
import SecaoManejo from './SecaoManejo';
import SecaoRegistro from './SecaoRegistro';
import { camposFixosFallback } from './camposFixos';
import {
  ROTULOS_SEM_PASTO_PADRAO,
  pastoCompativelComSituacao,
  valoresIniciais,
} from './formularioHelpers';
import { API_URL } from '@/utils/api';
import { pesoParaKg, rotuloPeso } from '@/utils/unidades';
import { useUnidades } from '../../contexts/UnidadesContext';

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
  registroPadrao?: string;
  unidadePeso?: string | null; // da espécie; vazio segue a unidade geral
  unidadeArea?: string | null;
  externoFixo?: boolean; // ancestral externo: só genealogia
  onSucesso: (animal: any) => void;
  onCancelar?: () => void;
};

// Campos que têm render especial (selects customizados)
const CAMPOS_ESPECIAIS = new Set(['racaId', 'categoriaId', 'pastoId']);

// Grupo e colmeia não têm apelido, sexo nem pais
const CAMPOS_SO_DE_ANIMAL = new Set(['nome', 'sexo', 'paiBrinco', 'maeBrinco', 'sisbov']);

// Colmeia também não tem idade própria, e a rainha tem painel na página dela
const CAMPOS_FORA_DA_COLMEIA = new Set(['dataNascimento', 'custom_rainha']);

// Na edição o peso vem do histórico de pesagens, na tela do animal
const CAMPOS_SO_NO_CADASTRO = new Set(['peso', 'dataUltimaPesagem']);

// Externo não tem pasto, lote nem ciclo
const CAMPOS_FORA_DO_EXTERNO = new Set(['pastoId', 'loteId', 'cicloId']);

// Configurações salvas podem trazer um campo fixo de seleção sem as opções
// (ex.: situação). Nesse caso usa as do formulário padrão.
function comOpcoes(campo: CampoConfig): CampoConfig {
  if (campo.tipo !== 'selecao' || campo.opcoes?.length) return campo;
  const padrao = camposFixosFallback.secoes
    .flatMap((s) => s.campos as CampoConfig[])
    .find((c) => c.id === campo.id);
  return padrao?.opcoes?.length ? { ...campo, opcoes: padrao.opcoes } : campo;
}

// "Peso (kg)" vira "Peso (@)" quando a unidade é arroba
function comUnidade(campo: CampoConfig, unidade: string): CampoConfig {
  if (unidade !== 'ARROBA') return campo;
  const nome = (campo.label || 'Peso').replace(/\s*\(kg\)/i, '');
  return {
    ...campo,
    label: `${nome} (${rotuloPeso(unidade)})`,
    placeholder: 'EX: 18.5',
    validacao: { min: 0, passo: 0.01 },
  };
}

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
  registroPadrao,
  unidadePeso,
  unidadeArea,
  externoFixo,
  onSucesso,
  onCancelar,
}: FormularioAnimalProps) {
  const { unidadePeso: unidadeGeral } = useUnidades();
  const unidadeDoPeso = unidadePeso || unidadeGeral;

  // Usa o config da espécie se tiver seções/campos; senão, fallback
  const config = useMemo(() => {
    const temConfigValido =
      formularioConfig &&
      Array.isArray(formularioConfig.secoes) &&
      formularioConfig.secoes.some(
        (s: any) => Array.isArray(s.campos) && s.campos.length > 0
      );

    return temConfigValido ? formularioConfig : camposFixosFallback;
  }, [formularioConfig]);

  // Seções e campos ordenados
  const secoesOrdenadas = useMemo(() => {
    const secoes = [...(config.secoes || [])];
    secoes.sort((a: any, b: any) => (a.ordem || 0) - (b.ordem || 0));
    for (const s of secoes) {
      (s.campos || []).sort((a: any, b: any) => (a.ordem || 0) - (b.ordem || 0));
    }
    return secoes;
  }, [config]);

  // Rótulo "sem pasto" da espécie (config ou fallback)
  const rotuloSemPasto = useMemo(() => {
    const r = formularioConfig?.rotuloSemPasto;
    if (r && String(r).trim().length > 0) return String(r).trim();
    return ROTULOS_SEM_PASTO_PADRAO[especieNome] || 'SEM PASTO';
  }, [formularioConfig, especieNome]);

  const [valores, setValores] = useState<Record<string, any>>(() =>
    valoresIniciais(animalInicial, config, registroPadrao)
  );
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const ehColmeia = valores['registro'] === 'COLMEIA';
  const ehGrupo = valores['registro'] === 'GRUPO';
  const ehExterno = externoFixo === true;
  const unidade = ehColmeia ? 'a colmeia' : ehGrupo ? 'o grupo' : 'o animal';

  const campoAparece = (c: any) =>
    c.visivel !== false &&
    !((ehColmeia || ehGrupo) && CAMPOS_SO_DE_ANIMAL.has(c.id)) &&
    !(ehColmeia && CAMPOS_FORA_DA_COLMEIA.has(c.id)) &&
    !(ehExterno && CAMPOS_FORA_DO_EXTERNO.has(c.id)) &&
    !(modo === 'edicao' && CAMPOS_SO_NO_CADASTRO.has(c.id));

  const configTemOrigem = secoesOrdenadas.some((s: any) =>
    (s.campos || []).some((c: any) => c.id === 'origem' && campoAparece(c))
  );

  const situacaoAtual = valores['situacao'] || 'SAUDÁVEL';
  const pastosCompativeis = useMemo(
    () => pastos.filter((p) => pastoCompativelComSituacao(p, situacaoAtual)),
    [pastos, situacaoAtual]
  );

  const semPasto = !valores['pastoId'];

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

    if (semPasto && !ehExterno) {
      const ok = confirm(
        `${unidade.charAt(0).toUpperCase()}${unidade.slice(1)} ficará ${rotuloSemPasto}. Deseja continuar mesmo assim?`
      );
      if (!ok) return;
    }

    setSalvando(true);

    try {
      const dadosExtras: Record<string, any> = {};
      for (const chave of Object.keys(valores)) {
        if (chave.startsWith('custom_')) {
          dadosExtras[chave] = valores[chave];
        }
      }

      const payload: Record<string, any> = {
        identificacao: String(valores['identificacao'] || '').replace(/\D/g, ''),
        nome: valores['nome'] || null,
        sisbov: ehColmeia || ehGrupo ? null : valores['sisbov'] || null,
        dataNascimento: ehColmeia ? null : valores['dataNascimento'] || null,
        sexo: valores['sexo'] || null,
        racaId: valores['racaId'] || null,
        categoriaId: valores['categoriaId'] || null,
        situacao: valores['situacao'] || 'SAUDÁVEL',
        ...(modo === 'cadastro' && {
          peso: valores['peso'] !== '' ? pesoParaKg(valores['peso'], unidadeDoPeso) : null,
          dataUltimaPesagem: valores['dataUltimaPesagem'] || null,
        }),
        registro: valores['registro'],
        quantidade: ehGrupo ? valores['quantidade'] : 1,
        loteId: ehExterno ? null : valores['loteId'] || null,
        cicloId: ehExterno ? null : valores['cicloId'] || null,
        dataCompra: valores['dataCompra'] || null,
        valorCompra: valores['valorCompra'] || null,
        pastoId: ehExterno ? null : valores['pastoId'] || null,
        origem: valores['origem'] || null,
        origemVendedor: valores['origemVendedor'] || null,
        paiBrinco: ehColmeia || ehGrupo ? null : valores['paiBrinco'] || null,
        maeBrinco: ehColmeia || ehGrupo ? null : valores['maeBrinco'] || null,
        especieId,
        externo: externoFixo === true,
        dadosExtras: Object.keys(dadosExtras).length > 0 ? dadosExtras : null,
      };

      const url =
        modo === 'cadastro'
          ? `${API_URL}/api/animais`
          : `${API_URL}/api/animais/${animalInicial?.id}`;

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

      onSucesso(await res.json().catch(() => null));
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
          ? ehExterno
            ? `Cadastro de ancestral externo — ${especieNome}`
            : ehColmeia
              ? 'Cadastro de colmeia'
              : ehGrupo
                ? `Cadastro de grupo — ${especieNome}`
                : `Cadastro de ${especieNome} — Rebanho`
          : `Editar ${especieNome} — ${ehColmeia ? 'Colmeia' : ehGrupo ? 'Grupo' : 'Brinco'} ${animalInicial?.identificacao || ''}`}
      </h1>

      {ehExterno && (
        <div className="bg-amber-50 text-amber-800 p-3 rounded-lg mb-4 text-sm font-medium border border-amber-200">
          Este animal é um ancestral externo: existe apenas para genealogia (não entra em rebanho, pastos, custos ou sanidade).
        </div>
      )}

      {erro && (
        <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4 text-sm font-medium border border-red-200 flex items-center gap-2">
          <AlertCircle size={18} /> {erro}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {!ehColmeia && <SecaoRegistro valores={valores} setValor={setValor} />}

        {secoesOrdenadas.map((secao: any) => {
          const camposVisiveis = (secao.campos || []).filter(campoAparece);
          if (camposVisiveis.length === 0) return null;

          return (
            <div key={secao.id} className="pt-4 first:pt-0 border-t border-gray-200 first:border-t-0">
              <h2 className="text-sm font-bold text-[#1b4332] mb-3 uppercase tracking-wider">
                {secao.titulo}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {camposVisiveis.map((campo: CampoConfig) => {
                  const ehEspecial = CAMPOS_ESPECIAIS.has(campo.id);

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
                        unidadeArea={unidadeArea}
                      />
                    );
                  }

                  return (
                    <CampoDinamico
                      key={campo.id}
                      campo={campo.id === 'peso' ? comUnidade(campo, unidadeDoPeso) : comOpcoes(campo)}
                      valor={valores[campo.id]}
                      onChange={(v) => setValor(campo.id, v)}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}

        <SecaoManejo
          especieId={especieId}
          valores={valores}
          setValor={setValor}
          mostrarOrigem={!configTemOrigem}
          animalInicial={animalInicial}
        />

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