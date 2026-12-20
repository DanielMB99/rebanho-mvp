'use client';

// ==========================================
// TELA DE GENEALOGIA (Lista | Árvore)
// - Busca um animal por brinco/nome e mostra pai, mãe, avós, filhos e valor agregado.
// - Pílula Lista | Árvore no cabeçalho (padrão do projeto).
// - Lista: por geração (até 6) numa TabelaScroll (API: cabecalho + tbody + alturaMax).
// - Árvore: cartões por geração com linhas de ligação (visual simples).
// - Aceita ?brinco=XXXX na URL para abrir direto.
// - Permite cadastrar ancestral externo (modal de animal travado como externo).
// - Leitura DEFENSIVA de avos/filhos/avisos (backend pode omitir campos).
// ==========================================
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Search,
  Dna,
  ArrowRight,
  DollarSign,
  AlertTriangle,
  Users,
  List as ListIcon,
  GitBranch,
  Plus,
} from 'lucide-react';
import { pedir } from '@/utils/api';
import TabelaScroll from '@/components/TabelaScroll';
import ModalNovoAnimalExterno from './ModalNovoAnimalExterno';

// ==========================================
// TIPOS
// ==========================================
type AnimalEnxuto = {
  id: string;
  identificacao: string;
  nome: string | null;
  sexo: string | null;
  situacao: string | null;
  status: string | null;
  raca: string | null;
  categoria: string | null;
  peso: number | null;
  valorAgregado: number | null;
  motivoValorAgregado: string | null;
};

type NoNivel = {
  grau: number;        // 0 = animal, 1 = pai/mãe, 2 = avós...
  papel: string;       // "ANIMAL", "PAI", "MAE", "AVO_PATERNO"...
  animal: AnimalEnxuto;
};

type Avos = {
  paterno?: AnimalEnxuto | null;
  paterna?: AnimalEnxuto | null;
  materno?: AnimalEnxuto | null;
  materna?: AnimalEnxuto | null;
};

type Genealogia = {
  animal: AnimalEnxuto;
  pai: AnimalEnxuto | null;
  mae: AnimalEnxuto | null;
  avos?: Avos;                 // pode vir omitido pelo backend
  filhos?: AnimalEnxuto[];     // pode vir omitido
  avisos?: {
    paiNaoEncontrado?: boolean;
    maeNaoEncontrada?: boolean;
  };
  niveis?: NoNivel[];
};

type ResultadoBusca = {
  id: string;
  identificacao: string;
  nome: string | null;
  especie: string | null;
  raca: string | null;
  categoria: string | null;
  status: string | null;
};

type Visao = 'lista' | 'arvore';

// ==========================================
// HELPERS
// ==========================================
const moeda = (v: number | null | undefined) =>
  v === null || v === undefined
    ? '-'
    : Number(v).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        maximumFractionDigits: 0,
      });

function papelLabel(papel: string): string {
  const p = String(papel || '').toUpperCase();
  if (p === 'ANIMAL') return 'Animal';
  if (p === 'PAI') return 'Pai';
  if (p === 'MAE') return 'Mãe';
  if (p === 'AVO_PATERNO') return 'Avô paterno';
  if (p === 'AVO_PATERNA') return 'Avó paterna';
  if (p === 'AVO_MATERNO') return 'Avô materno';
  if (p === 'AVO_MATERNA') return 'Avó materna';
  // genérico para níveis mais altos (BISAVO, TATARAVO etc.)
  return p.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

// Monta os níveis a partir da estrutura clássica (pai/mãe/avós) quando o backend não manda niveis[]
function montarNiveis(d: Genealogia): NoNivel[] {
  if (Array.isArray(d.niveis) && d.niveis.length > 0) return d.niveis;

  const out: NoNivel[] = [];
  out.push({ grau: 0, papel: 'ANIMAL', animal: d.animal });

  if (d.pai) out.push({ grau: 1, papel: 'PAI', animal: d.pai });
  if (d.mae) out.push({ grau: 1, papel: 'MAE', animal: d.mae });

  const avos = d.avos || {};
  if (avos.paterno) out.push({ grau: 2, papel: 'AVO_PATERNO', animal: avos.paterno });
  if (avos.paterna) out.push({ grau: 2, papel: 'AVO_PATERNA', animal: avos.paterna });
  if (avos.materno) out.push({ grau: 2, papel: 'AVO_MATERNO', animal: avos.materno });
  if (avos.materna) out.push({ grau: 2, papel: 'AVO_MATERNA', animal: avos.materna });

  return out;
}

// ==========================================
// CARD DE ANCESTRAL (usado na Árvore)
// VISUAL: cartão branco arredondado (rounded-xl), borda cinza clara, sombra suave.
// ==========================================
function CardAncestral({
  titulo,
  animal,
  aviso,
}: {
  titulo: string;
  animal: AnimalEnxuto | null | undefined;
  aviso?: string;
}) {
  return (
    <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
      {/* Rótulo pequeno em cinza, maiúsculo, negrito */}
      <p className="text-[10px] text-gray-600 font-bold uppercase mb-1">{titulo}</p>

      {animal ? (
        <>
          {/* Brinco + nome em destaque (gray-900) */}
          <p className="text-sm font-bold text-gray-900">
            {animal.identificacao}
            {animal.nome ? ` — ${animal.nome}` : ''}
          </p>
          {/* Raça · Categoria em cinza médio */}
          <p className="text-xs text-gray-500">
            {[animal.raca, animal.categoria].filter(Boolean).join(' · ') || '-'}
          </p>
          {animal.valorAgregado ? (
            // Valor agregado em verde escuro da marca, com ícone de cifrão
            <p className="text-xs text-[#1b4332] font-semibold mt-1 flex items-center gap-1">
              <DollarSign size={12} />
              {moeda(animal.valorAgregado)}
              {animal.motivoValorAgregado ? ` · ${animal.motivoValorAgregado}` : ''}
            </p>
          ) : null}
        </>
      ) : (
        // Sem animal: texto itálico cinza claro
        <p className="text-xs text-gray-400 italic">{aviso || 'Não informado'}</p>
      )}
    </div>
  );
}

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================
export default function GenealogiaTela({ especie }: { especie: string }) {
  const searchParams = useSearchParams();
  const brincoInicial = searchParams.get('brinco');

  const [busca, setBusca] = useState('');
  const [resultados, setResultados] = useState<ResultadoBusca[]>([]);
  const [buscando, setBuscando] = useState(false);
  const [dados, setDados] = useState<Genealogia | null>(null);
  const [carregandoDados, setCarregandoDados] = useState(false);
  const [erro, setErro] = useState('');
  const [visao, setVisao] = useState<Visao>('arvore');
  const [modalExternoAberto, setModalExternoAberto] = useState(false);
  const [recarregar, setRecarregar] = useState(0);

  // ==========================================
  // BUSCA COM DEBOUNCE
  // ==========================================
  useEffect(() => {
    const texto = busca.trim();
    if (texto.length < 2) {
      setResultados([]);
      return;
    }
    const timer = setTimeout(async () => {
      setBuscando(true);
      try {
        const lista = await pedir(
          `genealogia/busca?especie=${encodeURIComponent(especie)}&q=${encodeURIComponent(texto)}`
        );
        setResultados(lista || []);
      } catch {
        setResultados([]);
      } finally {
        setBuscando(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [busca, especie]);

  // ==========================================
  // CARREGA A GENEALOGIA
  // ==========================================
  const abrir = useCallback(async (brinco: string) => {
    setErro('');
    setResultados([]);
    setBusca('');
    setCarregandoDados(true);
    try {
      const d = await pedir(`genealogia/${encodeURIComponent(brinco)}`);
      setDados(d);
    } catch (e: any) {
      setErro(e.message || 'Erro ao carregar genealogia.');
      setDados(null);
    } finally {
      setCarregandoDados(false);
    }
  }, []);

  useEffect(() => {
    if (brincoInicial) abrir(brincoInicial);
  }, [brincoInicial, abrir]);

  // Recarrega após cadastrar externo
  useEffect(() => {
    if (recarregar > 0 && dados?.animal?.identificacao) {
      abrir(dados.animal.identificacao);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recarregar]);

  // ==========================================
  // NÍVEIS (para a visão em Lista)
  // ==========================================
  const niveis = useMemo(() => (dados ? montarNiveis(dados) : []), [dados]);

  const porGrau = useMemo(() => {
    const mapa = new Map<number, NoNivel[]>();
    for (const n of niveis) {
      const g = n.grau;
      const atual = mapa.get(g);
      if (atual) atual.push(n);
      else mapa.set(g, [n]);
    }
    return [...mapa.entries()].sort((a, b) => a[0] - b[0]);
  }, [niveis]);

  // ==========================================
  // CABEÇALHO DA TABELA (para o TabelaScroll)
  // VISUAL: linha de cabeçalho em cinza, texto cinza-escuro, negrito,
  // separadores verticais entre colunas.
  // ==========================================
  const cabecalhoTabela = (
    <tr className="border-b-2 border-gray-300">
      <th className="p-3 font-semibold border-r border-gray-200">Geração</th>
      <th className="p-3 font-semibold border-r border-gray-200">Papel</th>
      <th className="p-3 font-semibold border-r border-gray-200">Brinco</th>
      <th className="p-3 font-semibold border-r border-gray-200">Nome</th>
      <th className="p-3 font-semibold border-r border-gray-200">Raça / Categoria</th>
      <th className="p-3 font-semibold border-r border-gray-200">Situação</th>
      <th className="p-3 font-semibold">Valor agregado</th>
    </tr>
  );

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================
  const avos = dados?.avos || {};
  const filhos = dados?.filhos || [];
  const avisos = dados?.avisos || {};
  const temAvos = avos.paterno || avos.paterna || avos.materno || avos.materna;

  return (
    // Container geral: padding, largura máxima, espaçamento vertical entre blocos
    <div className="p-6 max-w-6xl mx-auto space-y-6">

      {/* ==========================================
          CABEÇALHO PADRÃO
          Título + busca à esquerda; pílula Lista|Árvore à direita; botão + Novo
          VISUAL: card branco arredondado (rounded-2xl), sombra suave, borda clara.
          ========================================== */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-start gap-4">
        <div className="flex flex-col gap-2 w-full md:w-auto">
          {/* Título em verde escuro da marca, negrito, com ícone de DNA */}
          <h1 className="text-2xl font-bold text-[#1b4332] flex items-center gap-2">
            <Dna size={22} /> Genealogia
          </h1>
          {/* Subtítulo em cinza médio */}
          <p className="text-sm text-gray-500">
            Busque um animal pelo brinco ou nome para ver pai, mãe, avós e filhos.
          </p>

          {/* Campo de busca com ícone de lupa à esquerda */}
          <div className="relative w-full md:w-80">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por brinco ou nome..."
              className="w-full border border-gray-300 rounded p-2 pl-9 text-sm text-gray-700 bg-white"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-col items-end gap-2">
          {/* Pílula Lista | Árvore — fundo verde escuro, botão ativo branco */}
          <div className="flex bg-[#1b4332] rounded-lg p-1">
            <button
              onClick={() => setVisao('lista')}
              className={`px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1 transition-all ${
                visao === 'lista'
                  ? 'bg-white text-[#1b4332] shadow-sm'
                  : 'text-green-100 hover:text-white'
              }`}
            >
              <ListIcon size={14} /> Lista
            </button>
            <button
              onClick={() => setVisao('arvore')}
              className={`px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1 transition-all ${
                visao === 'arvore'
                  ? 'bg-white text-[#1b4332] shadow-sm'
                  : 'text-green-100 hover:text-white'
              }`}
            >
              <GitBranch size={14} /> Árvore
            </button>
          </div>

          {/* Botão + Ancestral externo em verde escuro, texto branco */}
          <button
            onClick={() => setModalExternoAberto(true)}
            className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded text-sm transition-colors font-medium flex items-center gap-2"
          >
            <Plus size={16} /> Ancestral externo
          </button>
        </div>
      </div>

      {/* ==========================================
          RESULTADOS DA BUSCA
          VISUAL: card branco arredondado, linhas separadas por divisória cinza clara.
          ========================================== */}
      {resultados.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-100">
          {resultados.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => abrir(r.identificacao)}
              className="w-full text-left p-3 flex items-center justify-between gap-3 hover:bg-gray-50"
            >
              <div>
                <p className="text-sm font-bold text-gray-900">
                  {r.identificacao}
                  {r.nome ? ` — ${r.nome}` : ''}
                </p>
                <p className="text-xs text-gray-500">
                  {[r.especie, r.raca, r.categoria].filter(Boolean).join(' · ') || '-'}
                </p>
              </div>
              <ArrowRight size={16} className="text-gray-400" />
            </button>
          ))}
        </div>
      )}
      {buscando && <p className="text-sm text-gray-500">Buscando...</p>}

      {erro && (
        <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
          {erro}
        </p>
      )}

      {carregandoDados && <p className="text-sm text-gray-500">Carregando genealogia...</p>}

      {/* ==========================================
          CONTEÚDO: ANIMAL + (LISTA OU ÁRVORE) + FILHOS
          ========================================== */}
      {dados && !carregandoDados && (
        <div className="space-y-6">

          {/* Animal selecionado — card branco arredondado com link para o detalhe */}
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
            <p className="text-[10px] text-gray-600 font-bold uppercase mb-1">Animal</p>
            <Link
              href={`/rebanho/${especie.toLowerCase()}/${dados.animal.id}`}
              className="text-lg font-bold text-[#1b4332] underline"
            >
              {dados.animal.identificacao}
              {dados.animal.nome ? ` — ${dados.animal.nome}` : ''}
            </Link>
            <p className="text-xs text-gray-500">
              {[dados.animal.raca, dados.animal.categoria].filter(Boolean).join(' · ') || '-'}
            </p>

            {dados.animal.valorAgregado ? (
              <p className="text-sm text-[#1b4332] font-semibold mt-1 flex items-center gap-1">
                <DollarSign size={14} />
                Valor agregado: {moeda(dados.animal.valorAgregado)}
                {dados.animal.motivoValorAgregado ? ` · ${dados.animal.motivoValorAgregado}` : ''}
              </p>
            ) : null}
          </div>

          {/* ---------- VISÃO LISTA (por geração) ---------- */}
          {visao === 'lista' && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {/* Cabeçalho da seção com divisória inferior */}
              <div className="p-4 border-b border-gray-200">
                <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider">
                  Linhagem por geração
                </h2>
              </div>

              {/* TabelaScroll no padrão atual: cabecalho + tbody (children) + alturaMax */}
              <TabelaScroll cabecalho={cabecalhoTabela} alturaMax="420px">
                <tbody className="divide-y divide-gray-200 text-gray-800">
                  {niveis.length === 0 ? (
                    <tr>
                      {/* Sem dados: texto cinza itálico centralizado, ocupando todas as colunas */}
                      <td colSpan={7} className="p-6 text-center text-gray-500 italic">
                        Nenhum ancestral encontrado.
                      </td>
                    </tr>
                  ) : (
                    niveis.map((n, i) => (
                      // Linha com hover azul claro
                      <tr key={`${n.papel}-${n.animal.id}-${i}`} className="hover:bg-blue-50 transition-colors">
                        {/* Geração: "Animal" para grau 0; "1ª", "2ª"... para ancestrais */}
                        <td className="p-3 border-r border-gray-100 font-bold text-gray-600">
                          {n.grau === 0 ? 'Animal' : `${n.grau}ª`}
                        </td>
                        <td className="p-3 border-r border-gray-100">{papelLabel(n.papel)}</td>
                        {/* Brinco em negrito e gray-900 */}
                        <td className="p-3 border-r border-gray-100 font-bold text-gray-900">
                          {n.animal.identificacao}
                        </td>
                        <td className="p-3 border-r border-gray-100">{n.animal.nome || '-'}</td>
                        <td className="p-3 border-r border-gray-100 text-xs">
                          {[n.animal.raca, n.animal.categoria].filter(Boolean).join(' · ') || '-'}
                        </td>
                        <td className="p-3 border-r border-gray-100 text-xs">{n.animal.situacao || '-'}</td>
                        {/* Valor agregado em verde escuro, negrito, fonte pequena */}
                        <td className="p-3 text-[#1b4332] font-semibold text-xs">
                          {n.animal.valorAgregado ? moeda(n.animal.valorAgregado) : '-'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </TabelaScroll>
            </div>
          )}

          {/* ---------- VISÃO ÁRVORE ---------- */}
          {visao === 'arvore' && (
            <div className="space-y-6">
              {/* Pai e mãe — grade de 1 coluna no mobile, 2 no desktop */}
              <div>
                <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">
                  Pai e mãe
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <CardAncestral
                    titulo="Pai"
                    animal={dados.pai}
                    aviso={avisos.paiNaoEncontrado ? 'Brinco informado não encontrado' : undefined}
                  />
                  <CardAncestral
                    titulo="Mãe"
                    animal={dados.mae}
                    aviso={avisos.maeNaoEncontrada ? 'Brinco informado não encontrado' : undefined}
                  />
                </div>
              </div>

              {/* Avós — grade de 2 colunas no mobile, 4 no desktop */}
              {temAvos && (
                <div>
                  <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">Avós</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <CardAncestral titulo="Avô paterno" animal={avos.paterno} />
                    <CardAncestral titulo="Avó paterna" animal={avos.paterna} />
                    <CardAncestral titulo="Avô materno" animal={avos.materno} />
                    <CardAncestral titulo="Avó materna" animal={avos.materna} />
                  </div>
                </div>
              )}

              {/* Gerações além das avós (se o backend devolver niveis[]) */}
              {porGrau
                .filter(([g]) => g >= 3)
                .map(([grau, lista]) => (
                  <div key={grau}>
                    <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">
                      {grau}ª geração
                    </h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {lista.map((n, i) => (
                        <CardAncestral
                          key={`${n.papel}-${n.animal.id}-${i}`}
                          titulo={papelLabel(n.papel)}
                          animal={n.animal}
                        />
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* Filhos (sempre visível nas duas visões) */}
          <div>
            <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider mb-2 flex items-center gap-1">
              <Users size={14} /> Filhos ({filhos.length})
            </h2>
            {filhos.length === 0 ? (
              <p className="text-sm text-gray-500 italic">
                Nenhum filho registrado com este brinco como pai/mãe.
              </p>
            ) : (
              // Grade de cards de filhos: 1 col mobile, 2 tablet, 3 desktop
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {filhos.map((f) => (
                  <Link
                    key={f.id}
                    href={`/rebanho/${especie.toLowerCase()}/${f.id}`}
                    className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm hover:border-[#2d6a4f] transition-colors"
                  >
                    <p className="text-sm font-bold text-gray-900">
                      {f.identificacao}
                      {f.nome ? ` — ${f.nome}` : ''}
                    </p>
                    <p className="text-xs text-gray-500">
                      {[f.raca, f.categoria].filter(Boolean).join(' · ') || '-'}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Estado inicial — card branco com ícone de alerta cinza e texto centralizado */}
      {!dados && !carregandoDados && !erro && resultados.length === 0 && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center text-gray-500">
          <AlertTriangle size={28} className="mx-auto text-gray-300 mb-2" />
          Digite o brinco ou nome de um animal para ver a genealogia.
        </div>
      )}

      {/* Modal de ancestral externo */}
      {modalExternoAberto && (
        <ModalNovoAnimalExterno
          especieId={especie}
          especieNome={especie}
          onFechar={() => setModalExternoAberto(false)}
          onSalvo={() => {
            setModalExternoAberto(false);
            setRecarregar((n) => n + 1);
          }}
        />
      )}
    </div>
  );
}