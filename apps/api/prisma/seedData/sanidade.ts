// ==========================================
// SANIDADE — APLICAÇÕES
// - ~80 SanidadeAplicacao em ANIMAL, GRUPO, LOTE, CICLO, PASTO, TODOS.
// - Cada aplicação consome estoque (AplicacaoInsumo) e gera
//   Despesa (origem='SANIDADE') + ParcelaCusto (rateio).
// - Carência, próxima dose, dose e via vêm do dadosExtras do insumo.
// - Respeita saldo; pula aplicação se o insumo não tem estoque.
// - Não aplica em animais externos (externo=true).
// - Determinístico (utils.ts com semente fixa).
// ==========================================
import { escolher, randFloat, randInt, d, money, qtd, somarDias } from './utils';

// ==========================================
// TIPOS
// ==========================================
type DestinoTipo = 'ANIMAL' | 'GRUPO' | 'LOTE' | 'CICLO' | 'PASTO' | 'TODOS';

type AplicacaoSeed = {
  insumoNome: string;
  data: Date;
  quantidade: number;
  destinoTipo: DestinoTipo;
  destinoId?: string | null;
  rateio?: string | null;
  observacao?: string | null;
};

// Tipos auxiliares para os selects (evitam unknown nos callbacks)
type InsumoMin = {
  id: string;
  nome: string;
  categoria: string;
  quantidade: any; // Decimal
  valorEstoque: any; // Decimal
  dadosExtras: any;
};

type AnimalMin = {
  id: string;
  identificacao: string;
  especieId: string;
  loteId: string | null;
  pastoId: string | null;
  registro: string;
  situacao: string;
};

type LoteMin = { id: string; nome: string; especieId: string; cicloId: string | null };
type CicloMin = { id: string; nome: string; especieId: string };
type PastoMin = { id: string; nome: string };

type EstoqueInfo = {
  quantidade: number;
  valorEstoque: number;
  custoMedio: number;
  insumo: InsumoMin;
};

// ==========================================
// CONSTANTES
// ==========================================
const DATA_BASE = d('2026-12-01');
const CATEGORIAS_SANIDADE = ['VACINA', 'VERMÍFUGO', 'MEDICAMENTO'];

const FALLBACK_EXTRAS: Record<string, Record<string, any>> = {
  VACINA: { periodoDeCarenciaDias: 0, periodicidadeDias: 365, dosePadrao: '2 ml', viaPadrao: 'INTRAMUSCULAR' },
  VERMÍFUGO: { periodoDeCarenciaDias: 14, periodicidadeDias: 180, dosePadrao: '1 ml/10 kg', viaPadrao: 'ORAL' },
  MEDICAMENTO: { periodoDeCarenciaDias: 7, periodicidadeDias: 0, dosePadrao: '1 ml/10 kg', viaPadrao: 'INTRAMUSCULAR' },
};

// ==========================================
// HELPERS
// ==========================================
function extrasDoInsumo(insumo: InsumoMin): Record<string, any> {
  const extras =
    insumo?.dadosExtras && typeof insumo.dadosExtras === 'object'
      ? (insumo.dadosExtras as Record<string, any>)
      : {};
  const fallback = FALLBACK_EXTRAS[String(insumo?.categoria || '').toUpperCase()] || {};
  return { ...fallback, ...extras };
}

function animaisDoDestino(
  destinoTipo: DestinoTipo,
  destinoId: string | null | undefined,
  animais: AnimalMin[],
  lotes: LoteMin[],
  ciclos: CicloMin[]
): string[] {
  if (destinoTipo === 'ANIMAL') return destinoId ? [destinoId] : [];
  if (destinoTipo === 'GRUPO') return destinoId ? [destinoId] : [];
  if (destinoTipo === 'LOTE') {
    return animais.filter((a: AnimalMin) => a.loteId === destinoId).map((a: AnimalMin) => a.id);
  }
  if (destinoTipo === 'CICLO') {
    const lotesDoCiclo = lotes
      .filter((l: LoteMin) => l.cicloId === destinoId)
      .map((l: LoteMin) => l.id);
    return animais
      .filter((a: AnimalMin) => a.loteId && lotesDoCiclo.includes(a.loteId))
      .map((a: AnimalMin) => a.id);
  }
  if (destinoTipo === 'PASTO') {
    return animais.filter((a: AnimalMin) => a.pastoId === destinoId).map((a: AnimalMin) => a.id);
  }
  return animais.map((a: AnimalMin) => a.id);
}

// ==========================================
// CRIAÇÃO DAS APLICAÇÕES
// ==========================================
export async function criarSanidade(prisma: any) {
  // --------------------------------------------------
  // 1) Insumos de sanidade
  // --------------------------------------------------
  const insumos: InsumoMin[] = await prisma.insumo.findMany({
    where: { deletado: false, categoria: { in: CATEGORIAS_SANIDADE } },
    orderBy: { nome: 'asc' },
    select: {
      id: true,
      nome: true,
      categoria: true,
      quantidade: true,
      valorEstoque: true,
      dadosExtras: true,
    },
  });

  if (insumos.length === 0) {
    console.log('⚠️  Nenhum insumo de sanidade encontrado; pulando sanidade.');
    return;
  }

  // Estoque em memória
  const estoque = new Map<string, EstoqueInfo>();
  for (const i of insumos) {
    const q = Number(i.quantidade);
    const v = Number(i.valorEstoque);
    estoque.set(i.id, {
      quantidade: q,
      valorEstoque: v,
      custoMedio: q > 0 ? v / q : 0,
      insumo: i,
    });
  }

  // --------------------------------------------------
  // 2) Animais, lotes, ciclos, pastos
  // --------------------------------------------------
  const animais: AnimalMin[] = await prisma.animal.findMany({
    where: { deletado: false, externo: false, status: { not: 'INATIVO' } },
    select: {
      id: true,
      identificacao: true,
      especieId: true,
      loteId: true,
      pastoId: true,
      registro: true,
      situacao: true,
    },
  });

  const lotes: LoteMin[] = await prisma.lote.findMany({
    where: { deletado: false },
    select: { id: true, nome: true, especieId: true, cicloId: true },
  });

  const ciclos: CicloMin[] = await prisma.ciclo.findMany({
    where: { deletado: false },
    select: { id: true, nome: true, especieId: true },
  });

  const pastos: PastoMin[] = await prisma.pasto.findMany({
    where: { deletado: false },
    select: { id: true, nome: true },
  });

  // --------------------------------------------------
  // 3) Monta a lista de aplicações (~80)
  // --------------------------------------------------
  const aplicacoes: AplicacaoSeed[] = [];

  // 3.1) ANIMAL — ~20
  const individuais = animais.filter((a: AnimalMin) => a.registro === 'INDIVIDUAL');
  const qtdAnimal = Math.min(20, individuais.length);
  for (let i = 0; i < qtdAnimal; i++) {
    const a: AnimalMin = escolher(individuais);
    const insumo: InsumoMin = escolher(
      insumos.filter((x: InsumoMin) =>
        ['VACINA', 'VERMÍFUGO', 'MEDICAMENTO'].includes(x.categoria)
      )
    );
    aplicacoes.push({
      insumoNome: insumo.nome,
      data: somarDias(DATA_BASE, -randInt(10, 120)),
      quantidade: randFloat(1, 3, 0),
      destinoTipo: 'ANIMAL',
      destinoId: a.id,
      observacao: 'Aplicação individual',
    });
  }

  // 3.2) GRUPO — ~8
  const grupos = animais.filter((a: AnimalMin) => a.registro === 'GRUPO');
  const qtdGrupo = Math.min(8, grupos.length);
  for (let i = 0; i < qtdGrupo; i++) {
    const g: AnimalMin = escolher(grupos);
    const insumo: InsumoMin = escolher(
      insumos.filter((x: InsumoMin) => ['VACINA', 'VERMÍFUGO'].includes(x.categoria))
    );
    aplicacoes.push({
      insumoNome: insumo.nome,
      data: somarDias(DATA_BASE, -randInt(10, 120)),
      quantidade: randFloat(2, 6, 0),
      destinoTipo: 'GRUPO',
      destinoId: g.id,
      rateio: 'IGUAL',
      observacao: 'Aplicação em grupo',
    });
  }

  // 3.3) LOTE — ~15
  const qtdLote = Math.min(15, lotes.length);
  for (let i = 0; i < qtdLote; i++) {
    const l: LoteMin = escolher(lotes);
    const insumo: InsumoMin = escolher(
      insumos.filter((x: InsumoMin) =>
        ['VACINA', 'VERMÍFUGO', 'MEDICAMENTO'].includes(x.categoria)
      )
    );
    aplicacoes.push({
      insumoNome: insumo.nome,
      data: somarDias(DATA_BASE, -randInt(10, 120)),
      quantidade: randFloat(3, 10, 0),
      destinoTipo: 'LOTE',
      destinoId: l.id,
      rateio: 'IGUAL',
      observacao: `Aplicação no lote ${l.nome}`,
    });
  }

  // 3.4) CICLO — ~10
  const qtdCiclo = Math.min(10, ciclos.length);
  for (let i = 0; i < qtdCiclo; i++) {
    const c: CicloMin = escolher(ciclos);
    const insumo: InsumoMin = escolher(
      insumos.filter((x: InsumoMin) => ['VACINA', 'VERMÍFUGO'].includes(x.categoria))
    );
    aplicacoes.push({
      insumoNome: insumo.nome,
      data: somarDias(DATA_BASE, -randInt(10, 120)),
      quantidade: randFloat(4, 12, 0),
      destinoTipo: 'CICLO',
      destinoId: c.id,
      rateio: 'IGUAL',
      observacao: `Aplicação no ciclo ${c.nome}`,
    });
  }

  // 3.5) PASTO — ~15
  const qtdPasto = Math.min(15, pastos.length);
  for (let i = 0; i < qtdPasto; i++) {
    const p: PastoMin = escolher(pastos);
    const insumo: InsumoMin = escolher(
      insumos.filter((x: InsumoMin) => ['VACINA', 'VERMÍFUGO'].includes(x.categoria))
    );
    aplicacoes.push({
      insumoNome: insumo.nome,
      data: somarDias(DATA_BASE, -randInt(10, 120)),
      quantidade: randFloat(3, 10, 0),
      destinoTipo: 'PASTO',
      destinoId: p.id,
      rateio: 'IGUAL',
      observacao: `Aplicação no pasto ${p.nome}`,
    });
  }

  // 3.6) TODOS — ~12
  const especiesComAnimais: string[] = [
    ...new Set(animais.map((a: AnimalMin) => a.especieId)),
  ];
  for (let i = 0; i < 12; i++) {
    const esp: string = escolher(especiesComAnimais);
    const insumo: InsumoMin = escolher(
      insumos.filter((x: InsumoMin) => ['VACINA', 'VERMÍFUGO'].includes(x.categoria))
    );
    aplicacoes.push({
      insumoNome: insumo.nome,
      data: somarDias(DATA_BASE, -randInt(10, 120)),
      quantidade: randFloat(5, 15, 0),
      destinoTipo: 'TODOS',
      destinoId: esp,
      rateio: 'IGUAL',
      observacao: `Aplicação em todos os animais de ${esp}`,
    });
  }

  // --------------------------------------------------
  // 4) Cria cada aplicação (respeitando saldo)
  // --------------------------------------------------
  let criadas = 0;
  let puladas = 0;

  for (const ap of aplicacoes) {
    const insumo = insumos.find((x: InsumoMin) => x.nome === ap.insumoNome);
    if (!insumo) { puladas++; continue; }

    const est = estoque.get(insumo.id);
    if (!est) { puladas++; continue; }

    if (est.quantidade < ap.quantidade) { puladas++; continue; }

    const extras = extrasDoInsumo(insumo);
    const carenciaDias =
      extras.periodoDeCarenciaDias != null ? Number(extras.periodoDeCarenciaDias) : null;
    const periodicidade =
      extras.periodicidadeDias != null ? Number(extras.periodicidadeDias) : 0;
    const dose = extras.dosePadrao ? String(extras.dosePadrao) : null;
    const via = extras.viaPadrao ? String(extras.viaPadrao) : null;
    const proximaDose = periodicidade > 0 ? somarDias(ap.data, periodicidade) : null;

    const custo = parseFloat((est.custoMedio * ap.quantidade).toFixed(2));

    const animaisDestino = animaisDoDestino(
      ap.destinoTipo,
      ap.destinoId ?? null,
      animais,
      lotes,
      ciclos
    );

    if (ap.destinoTipo !== 'TODOS' && animaisDestino.length === 0) { puladas++; continue; }

    const qtdAnimais = animaisDestino.length || 1;
    const valorPorAnimal = parseFloat((custo / qtdAnimais).toFixed(2));

    await prisma.$transaction(async (db: any) => {
      const despesa = await db.despesa.create({
        data: {
          descricao: `Sanidade — ${insumo.nome} (${ap.destinoTipo})`,
          data: ap.data,
          valor: money(custo),
          origem: 'SANIDADE',
        },
      });

      const aplicacaoInsumo = await db.aplicacaoInsumo.create({
        data: {
          insumoId: insumo.id,
          data: ap.data,
          quantidade: qtd(ap.quantidade),
          custo: money(custo),
          despesaId: despesa.id,
        },
      });

      await db.sanidadeAplicacao.create({
        data: {
          insumoId: insumo.id,
          data: ap.data,
          quantidade: qtd(ap.quantidade),
          dose,
          via,
          carenciaDias,
          proximaDose,
          observacao: ap.observacao ?? null,
          destinoTipo: ap.destinoTipo,
          destinoId: ap.destinoId ?? null,
          rateio: ap.rateio ?? 'IGUAL',
          aplicacaoInsumoId: aplicacaoInsumo.id,
          despesaId: despesa.id,
        },
      });

      for (const animalId of animaisDestino) {
        await db.parcelaCusto.create({
          data: {
            despesaId: despesa.id,
            animalId,
            rateio: 'IGUAL',
            valor: money(valorPorAnimal),
          },
        });
      }

      const novaQtd = parseFloat((est.quantidade - ap.quantidade).toFixed(3));
      const novoValor = parseFloat((est.valorEstoque - custo).toFixed(2));
      await db.insumo.update({
        where: { id: insumo.id },
        data: {
          quantidade: qtd(novaQtd),
          valorEstoque: money(Math.max(0, novoValor)),
        },
      });

      est.quantidade = novaQtd;
      est.valorEstoque = Math.max(0, novoValor);
      est.custoMedio = novaQtd > 0 ? est.valorEstoque / novaQtd : 0;
    });

    criadas++;
  }

  console.log(`✅ Sanidade criada: ${criadas} aplicações (${puladas} puladas por saldo/destino).`);
}