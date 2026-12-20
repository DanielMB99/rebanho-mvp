// ==========================================
// LANÇAMENTO DE DESPESA
// Transforma o pedido em parcelas. Cada parcela é de um animal, de uma cadeia
// sem animal (lavoura) ou da fazenda (gasto geral, sem cadeia). A soma das
// parcelas é sempre o valor da despesa, então nada conta duas vezes.
// Animais externos (externo = true) ficam de fora: existem só para genealogia.
// ==========================================
import type { Prisma } from '@prisma/client';
import { ErroValidacao, lerDinheiro } from '../routes/validacao';
import { paraCentavos, paraDecimal, Rateio, ratear, RATEIOS } from './rateio';

export const ALVOS = ['TODOS', 'LOTE', 'CICLO', 'PASTO', 'ANIMAL'] as const;
type Alvo = (typeof ALVOS)[number];

export type Parcela = {
  cadeiaId: string | null;
  itemId: string | null;
  animalId: string | null;
  rateio: Rateio | null;
  centavos: bigint;
};

export function lerValorPositivo(valor: unknown, campo: string): bigint {
  const texto = lerDinheiro(valor, campo);
  const centavos = texto === null ? 0n : paraCentavos(texto);
  if (centavos <= 0n) throw new ErroValidacao(`${campo} deve ser maior que zero.`);
  return centavos;
}

// Animais que recebem o custo. Vendidos, mortos e transferidos não entram.
// Externos também não (usados apenas na genealogia).
async function buscarAnimais(
  prisma: Prisma.TransactionClient,
  especieId: string,
  alvo: Alvo,
  alvoId: string
) {
  const buscar = (filtro: object) =>
    prisma.animal.findMany({
      where: { especieId, deletado: false, externo: false, status: { not: 'INATIVO' }, ...filtro },
      select: { id: true, identificacao: true, quantidade: true, peso: true },
      orderBy: { id: 'asc' },
    });

  if (alvo === 'TODOS') return buscar({});
  if (!alvoId) throw new ErroValidacao('Escolha o destino da despesa.');

  if (alvo === 'ANIMAL') return buscar({ id: alvoId });
  if (alvo === 'LOTE' || alvo === 'CICLO') {
    const where = { id: alvoId, especieId, deletado: false };
    const existe =
      alvo === 'LOTE'
        ? await prisma.lote.count({ where })
        : await prisma.ciclo.count({ where });
    if (!existe) throw new ErroValidacao('Lote ou ciclo não encontrado nesta espécie.');
    return buscar(alvo === 'LOTE' ? { loteId: alvoId } : { cicloId: alvoId });
  }

  const pasto = await prisma.pasto.count({
    where: { id: alvoId, deletado: false, especies: { some: { id: especieId } } },
  });
  if (!pasto) throw new ErroValidacao('Pasto não encontrado para esta espécie.');
  // Pasto vazio: o custo vai para todos os animais compatíveis
  const noPasto = await buscar({ pastoId: alvoId });
  return noPasto.length > 0 ? noPasto : buscar({});
}

export async function montarParcelas(
  prisma: Prisma.TransactionClient,
  total: bigint,
  destinos: unknown
): Promise<Parcela[]> {
  const lista = destinos === undefined || destinos === null ? [] : destinos;
  if (!Array.isArray(lista)) throw new ErroValidacao('Destinos inválidos.');

  // Sem cadeia: gasto geral, que entra uma vez só no fechamento da fazenda
  if (lista.length === 0) {
    return [{ cadeiaId: null, itemId: null, animalId: null, rateio: null, centavos: total }];
  }

  const valores = lista.map((d) => lerValorPositivo(d?.valor, 'Valor do destino'));
  const soma = valores.reduce((acc, v) => acc + v, 0n);
  if (soma !== total) {
    throw new ErroValidacao(
      `A soma dos destinos (${paraDecimal(soma)}) é diferente do valor da despesa (${paraDecimal(total)}).`
    );
  }

  const parcelas: Parcela[] = [];
  for (const [i, destino] of lista.entries()) {
    const item = await prisma.itemCadeia.findUnique({
      where: { id: String(destino.itemId || '') },
      include: { cadeia: true },
    });
    if (!item || item.deletado || item.cadeia.deletado) {
      throw new ErroValidacao('Escolha um item da cadeia.');
    }
    if (item.classe === 'PRODUCAO_PROPRIA') {
      throw new ErroValidacao(
        `${item.nome} é produzido na fazenda: o custo vem da cadeia de origem, não de uma despesa nova.`
      );
    }

    const base = { cadeiaId: item.cadeiaId, itemId: item.id };
    if (!item.cadeia.especieId) {
      parcelas.push({ ...base, animalId: null, rateio: null, centavos: valores[i] });
      continue;
    }

    const rateio = (destino.rateio || item.rateioPadrao) as Rateio;
    const alvo = (destino.alvo || 'TODOS') as Alvo;
    if (!RATEIOS.includes(rateio)) throw new ErroValidacao('Tipo de rateio inválido.');
    if (!ALVOS.includes(alvo)) throw new ErroValidacao('Tipo de destino inválido.');

    const animais = await buscarAnimais(
      prisma,
      item.cadeia.especieId,
      alvo,
      String(destino.alvoId || '')
    );
    if (animais.length === 0) {
      if (alvo !== 'PASTO') throw new ErroValidacao('Não há animais ativos no destino escolhido.');
      // Pasto sem nenhum animal compatível na fazenda: vira gasto geral
      parcelas.push({ cadeiaId: null, itemId: null, animalId: null, rateio: null, centavos: valores[i] });
      continue;
    }

    for (const parte of ratear(valores[i], rateio, animais, destino.informado ?? {})) {
      if (parte.centavos > 0n) {
        parcelas.push({ ...base, animalId: parte.id, rateio, centavos: parte.centavos });
      }
    }
  }
  return parcelas;
}

export function gravarDespesa(
  prisma: Prisma.TransactionClient,
  dados: { descricao: string; data: Date; total: bigint; origem: 'MANUAL' | 'INSUMO' | 'PAGAMENTO' },
  parcelas: Parcela[]
) {
  const { total, ...campos } = dados;
  return prisma.despesa.create({
    data: {
      ...campos,
      valor: paraDecimal(total),
      parcelas: {
        createMany: {
          data: parcelas.map(({ centavos, ...p }) => ({ ...p, valor: paraDecimal(centavos) })),
        },
      },
    },
  });
}

// Resposta da conferência do rateio: parcelas com o animal de cada uma
export async function detalharParcelas(prisma: Prisma.TransactionClient, parcelas: Parcela[]) {
  const animais = await prisma.animal.findMany({
    where: { id: { in: parcelas.flatMap((p) => p.animalId ?? []) }, externo: false },
    select: { id: true, identificacao: true, nome: true, quantidade: true },
  });
  const porId = new Map(animais.map((a) => [a.id, a]));
  return parcelas.map(({ centavos, ...p }) => ({
    ...p,
    valor: paraDecimal(centavos),
    animal: p.animalId ? porId.get(p.animalId) : null,
  }));
}