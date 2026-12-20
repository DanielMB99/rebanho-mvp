// ==========================================
// DESPESAS AVULSAS + PARCELAS DE CUSTO
// - Cria Despesa com origem='MANUAL' (avulsas).
// - Cada despesa gera ParcelaCusto conforme a regra de rateio:
//   * Sem cadeia e sem animais: gasto geral (1 parcela null).
//   * Sem cadeia e com animais: 1 parcela por animal (IGUAL).
//   * Com cadeia: 1 parcela por item da cadeia, com rateio =
//     item.rateioPadrao (IGUAL/POR_PESO/POR_CONSUMO/MANUAL).
//     - Item com cadeiaOrigemId: parcela vai para a cadeia origem.
//     - Item com rateio por animal e animais do destino: 1 parcela
//       por animal (valor rateado).
// - Idempotente: apaga despesas MANUAL antes de criar.
// - Determinístico (utils.ts com semente fixa).
// ==========================================
import { escolher, randFloat, randInt, d, money, somarDias } from './utils';

// ==========================================
// TIPOS
// ==========================================
type RateioTipo = 'IGUAL' | 'POR_PESO' | 'POR_CONSUMO' | 'MANUAL';

type DespesaSeed = {
  descricao: string;
  data: Date;
  valor: number;
  cadeiaId?: string | null;
  animaisDestino?: string[];
};

// Tipos auxiliares para os selects (evitam unknown nos callbacks)
type ItemCadeiaMin = {
  id: string;
  nome: string;
  classe: string;
  rateioPadrao: string;
  cadeiaOrigemId: string | null;
};

type CadeiaComItens = {
  id: string;
  nome: string;
  especieId: string | null;
  itens: ItemCadeiaMin[];
};

type AnimalMin = {
  id: string;
  identificacao: string;
  especieId: string;
  peso: number | null;
  loteId: string | null;
  pastoId: string | null;
};

type AnimalComPeso = { id: string; peso: number };

// ==========================================
// CONSTANTES
// ==========================================
const DATA_BASE = d('2026-12-01');

// ==========================================
// HELPERS
// ==========================================
function dividirIgual(total: number, n: number): number {
  if (n <= 0) return total;
  return parseFloat((total / n).toFixed(2));
}

function dividirPorPeso(total: number, animais: AnimalComPeso[]): Record<string, number> {
  const somaPeso = animais.reduce((acc: number, a: AnimalComPeso) => acc + (a.peso || 0), 0);
  const out: Record<string, number> = {};
  if (somaPeso <= 0) {
    const v = dividirIgual(total, animais.length);
    for (const a of animais) out[a.id] = v;
    return out;
  }
  let acumulado = 0;
  for (let i = 0; i < animais.length; i++) {
    const a = animais[i];
    let v: number;
    if (i === animais.length - 1) {
      v = parseFloat((total - acumulado).toFixed(2));
    } else {
      v = parseFloat(((total * (a.peso || 0)) / somaPeso).toFixed(2));
      acumulado += v;
    }
    out[a.id] = v;
  }
  return out;
}

function dividirPorConsumo(total: number, animais: AnimalComPeso[]): Record<string, number> {
  return dividirPorPeso(total, animais);
}

// ==========================================
// CRIAÇÃO DAS DESPESAS
// ==========================================
export async function criarDespesasAvulsas(prisma: any) {
  // --------------------------------------------------
  // 0) Idempotência
  // --------------------------------------------------
  await prisma.despesa.deleteMany({ where: { origem: 'MANUAL' } });

  // --------------------------------------------------
  // 1) Cadeias + itens
  // --------------------------------------------------
  const cadeias: CadeiaComItens[] = await prisma.cadeia.findMany({
    where: { deletado: false },
    include: {
      itens: { where: { deletado: false } },
    },
    orderBy: { nome: 'asc' },
  });

  const cadeiaPorId = new Map<string, CadeiaComItens>();
  for (const c of cadeias) cadeiaPorId.set(c.id, c);

  // --------------------------------------------------
  // 2) Animais reais
  // --------------------------------------------------
  const animais: AnimalMin[] = await prisma.animal.findMany({
    where: { deletado: false, externo: false, status: { not: 'INATIVO' } },
    select: {
      id: true,
      identificacao: true,
      especieId: true,
      peso: true,
      loteId: true,
      pastoId: true,
    },
  });

  const animaisPorEspecie = new Map<string, AnimalMin[]>();
  for (const a of animais) {
    const arr = animaisPorEspecie.get(a.especieId) ?? [];
    arr.push(a);
    animaisPorEspecie.set(a.especieId, arr);
  }

  // Índice por id (para resolver animaisDestino)
  const animalPorId = new Map<string, AnimalMin>();
  for (const a of animais) animalPorId.set(a.id, a);

  // --------------------------------------------------
  // 3) Lista de despesas
  // --------------------------------------------------
  const despesas: DespesaSeed[] = [];

  // 3.1) Gerais (sem cadeia)
  const gerais: { descricao: string; valor: number }[] = [
    { descricao: 'ENERGIA ELÉTRICA', valor: randFloat(800, 1800, 2) },
    { descricao: 'ÁGUA', valor: randFloat(150, 400, 2) },
    { descricao: 'INTERNET', valor: randFloat(100, 250, 2) },
    { descricao: 'TELEFONE', valor: randFloat(80, 200, 2) },
    { descricao: 'CONTADORIA', valor: randFloat(600, 1200, 2) },
    { descricao: 'MANUTENÇÃO DE CERCA', valor: randFloat(300, 900, 2) },
    { descricao: 'COMBUSTÍVEL (VIAGENS)', valor: randFloat(400, 1000, 2) },
    { descricao: 'MATERIAL DE ESCRITÓRIO', valor: randFloat(50, 200, 2) },
  ];
  for (const g of gerais) {
    despesas.push({
      descricao: g.descricao,
      data: somarDias(DATA_BASE, -randInt(10, 90)),
      valor: g.valor,
      cadeiaId: null,
    });
  }

  // 3.2) Por cadeia
  for (const c of cadeias) {
    const valorTotal = randFloat(500, 3500, 2);
    const animaisDaEspecie = c.especieId ? animaisPorEspecie.get(c.especieId) ?? [] : [];

    despesas.push({
      descricao: `CUSTO DA CADEIA — ${c.nome}`,
      data: somarDias(DATA_BASE, -randInt(10, 90)),
      valor: valorTotal,
      cadeiaId: c.id,
      animaisDestino: animaisDaEspecie.map((a: AnimalMin) => a.id),
    });
  }

  // 3.3) Individuais
  const animaisIndividuais = animais.filter((a: AnimalMin) => !a.loteId && !a.pastoId);
  const qtdIndividuais = Math.min(10, animaisIndividuais.length);
  for (let i = 0; i < qtdIndividuais; i++) {
    const a: AnimalMin = escolher(animaisIndividuais);
    despesas.push({
      descricao: `DESPESA INDIVIDUAL — ${a.identificacao}`,
      data: somarDias(DATA_BASE, -randInt(10, 90)),
      valor: randFloat(50, 400, 2),
      cadeiaId: null,
      animaisDestino: [a.id],
    });
  }

  // --------------------------------------------------
  // 4) Cria cada despesa + parcelas
  // --------------------------------------------------
  let criadas = 0;

  for (const desp of despesas) {
    await prisma.$transaction(async (db: any) => {
      const despesa = await db.despesa.create({
        data: {
          descricao: desp.descricao,
          data: desp.data,
          valor: money(desp.valor),
          origem: 'MANUAL',
        },
      });

      // Caso A: sem cadeia
      if (!desp.cadeiaId) {
        if (desp.animaisDestino && desp.animaisDestino.length > 0) {
          const valorPorAnimal = dividirIgual(desp.valor, desp.animaisDestino.length);
          for (const animalId of desp.animaisDestino) {
            await db.parcelaCusto.create({
              data: {
                despesaId: despesa.id,
                animalId,
                rateio: 'IGUAL',
                valor: money(valorPorAnimal),
              },
            });
          }
        } else {
          await db.parcelaCusto.create({
            data: {
              despesaId: despesa.id,
              cadeiaId: null,
              itemId: null,
              animalId: null,
              rateio: null,
              valor: money(desp.valor),
            },
          });
        }
        return;
      }

      // Caso B: com cadeia
      const cadeia = cadeiaPorId.get(desp.cadeiaId);
      if (!cadeia) {
        await db.parcelaCusto.create({
          data: {
            despesaId: despesa.id,
            cadeiaId: null,
            itemId: null,
            animalId: null,
            rateio: null,
            valor: money(desp.valor),
          },
        });
        return;
      }

      const itens: ItemCadeiaMin[] = cadeia.itens || [];
      if (itens.length === 0) {
        await db.parcelaCusto.create({
          data: {
            despesaId: despesa.id,
            cadeiaId: cadeia.id,
            itemId: null,
            animalId: null,
            rateio: null,
            valor: money(desp.valor),
          },
        });
        return;
      }

      const valorPorItem = dividirIgual(desp.valor, itens.length);

      // Animais do destino (com peso para rateio)
      const animaisDestino: AnimalComPeso[] = (desp.animaisDestino || [])
        .map((id: string) => animalPorId.get(id))
        .filter((a: AnimalMin | undefined): a is AnimalMin => Boolean(a))
        .map((a: AnimalMin) => ({ id: a.id, peso: a.peso || 0 }));

      for (const item of itens) {
        const rateioItem: RateioTipo = (item.rateioPadrao as RateioTipo) || 'IGUAL';

        // Encadeamento: parcela vai para a cadeia origem
        if (item.cadeiaOrigemId) {
          await db.parcelaCusto.create({
            data: {
              despesaId: despesa.id,
              cadeiaId: item.cadeiaOrigemId,
              itemId: null,
              animalId: null,
              rateio: null,
              valor: money(valorPorItem),
            },
          });
          continue;
        }

        if (rateioItem === 'IGUAL' && animaisDestino.length > 0) {
          const valorPorAnimal = dividirIgual(valorPorItem, animaisDestino.length);
          for (const a of animaisDestino) {
            await db.parcelaCusto.create({
              data: {
                despesaId: despesa.id,
                cadeiaId: cadeia.id,
                itemId: item.id,
                animalId: a.id,
                rateio: 'IGUAL',
                valor: money(valorPorAnimal),
              },
            });
          }
          continue;
        }

        if (rateioItem === 'POR_PESO' && animaisDestino.length > 0) {
          const mapa = dividirPorPeso(valorPorItem, animaisDestino);
          for (const [animalId, valor] of Object.entries(mapa)) {
            await db.parcelaCusto.create({
              data: {
                despesaId: despesa.id,
                cadeiaId: cadeia.id,
                itemId: item.id,
                animalId,
                rateio: 'POR_PESO',
                valor: money(valor),
              },
            });
          }
          continue;
        }

        if (rateioItem === 'POR_CONSUMO' && animaisDestino.length > 0) {
          const mapa = dividirPorConsumo(valorPorItem, animaisDestino);
          for (const [animalId, valor] of Object.entries(mapa)) {
            await db.parcelaCusto.create({
              data: {
                despesaId: despesa.id,
                cadeiaId: cadeia.id,
                itemId: item.id,
                animalId,
                rateio: 'POR_CONSUMO',
                valor: money(valor),
              },
            });
          }
          continue;
        }

        // MANUAL ou sem animais: parcela única no item
        await db.parcelaCusto.create({
          data: {
            despesaId: despesa.id,
            cadeiaId: cadeia.id,
            itemId: item.id,
            animalId: null,
            rateio: rateioItem,
            valor: money(valorPorItem),
          },
        });
      }
    });

    criadas++;
  }

  console.log(`✅ Despesas avulsas criadas: ${criadas} (com parcelas de rateio).`);
}