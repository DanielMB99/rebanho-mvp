// ==========================================
// LIXEIRA — REGISTROS DELETADOS PARA TESTAR RESTAURAÇÃO
// - Cria registros EXTRAS já com deletado=true e deletadoEm recente,
//   sem mexer nos registros ativos do rebanho/pastos/insumos/funcionários.
// - Models com soft delete usados: Animal, Pasto, Insumo, Funcionario.
// - 2 a 3 registros por model (total ~10).
// - Determinístico (dados fixos; ids/brincos únicos para não colidir).
// - Idempotente: não recria se já existe (por identificacao/nome).
// ==========================================
import { d, money, qtd } from './utils';

// ==========================================
// CONSTANTES
// ==========================================
const DATA_DELECAO = d('2026-11-20');

// ==========================================
// ANIMAIS DELETADOS (3)
// - Brincos 9001..9003 (fora da faixa do rebanho, que usa prefixos por espécie).
// - Espécie BOVINO, categoria qualquer, sem pasto/lote.
// ==========================================
const animaisDeletados = [
  {
    identificacao: '9001',
    nome: 'DELETADO UM',
    sexo: 'MACHO',
    peso: 420,
    especieId: 'BOVINO',
    racaId: 'BOVINO_NELORE',
    categoriaId: 'BOVINO_GARANHÃO',
    dataNascimento: d('2022-03-10'),
  },
  {
    identificacao: '9002',
    nome: 'DELETADO DOIS',
    sexo: 'FEMEA',
    peso: 380,
    especieId: 'BOVINO',
    racaId: 'BOVINO_GIR',
    categoriaId: 'BOVINO_MATRIZ',
    dataNascimento: d('2021-07-22'),
  },
  {
    identificacao: '9003',
    nome: 'DELETADO TRES',
    sexo: 'MACHO',
    peso: 450,
    especieId: 'BOVINO',
    racaId: 'BOVINO_ANGUS',
    categoriaId: 'BOVINO_TOURO',
    dataNascimento: d('2020-11-05'),
  },
];

// ==========================================
// PASTOS DELETADOS (2)
// - Ids/nomes fora dos pastos ativos.
// - Sem animais (para não conflitar com a regra de exclusão).
// ==========================================
const pastosDeletados = [
  {
    id: 'PASTO DELETADO NORTE',
    nome: 'PASTO DELETADO NORTE',
    hectares: 12.5,
    tipo: 'MONOCULTURA',
    finalidade: 'EM PRODUCAO',
    situacao: 'EM DESCANSO',
    status: 'INATIVO',
    especies: ['BOVINO'],
  },
  {
    id: 'PASTO DELETADO SUL',
    nome: 'PASTO DELETADO SUL',
    hectares: 8.0,
    tipo: 'MONOCULTURA',
    finalidade: 'EM PRODUCAO',
    situacao: 'EM REFORMA',
    status: 'INATIVO',
    especies: ['BOVINO'],
  },
];

// ==========================================
// INSUMOS DELETADOS (3)
// - Nomes fora do catálogo ativo.
// ==========================================
const insumosDeletados = [
  {
    nome: 'INSUMO DELETADO A',
    modulo: 'REBANHO',
    categoria: 'RAÇÃO',
    unidade: 'KG',
    quantidade: 100,
    estoqueMinimo: 20,
    custo: 3.0,
    fornecedor: 'FORNECEDOR DELETADO',
  },
  {
    nome: 'INSUMO DELETADO B',
    modulo: 'PLANTACAO',
    categoria: 'ADUBO',
    unidade: 'KG',
    quantidade: 200,
    estoqueMinimo: 50,
    custo: 2.5,
    fornecedor: 'FORNECEDOR DELETADO',
  },
  {
    nome: 'INSUMO DELETADO C',
    modulo: 'MAQUINARIO',
    categoria: 'LUBRIFICANTE',
    unidade: 'L',
    quantidade: 30,
    estoqueMinimo: 10,
    custo: 20,
    fornecedor: 'FORNECEDOR DELETADO',
  },
];

// ==========================================
// FUNCIONÁRIOS DELETADOS (2)
// ==========================================
const funcionariosDeletados = [
  { nome: 'FUNCIONARIO DELETADO UM', cargo: 'TRABALHADOR RURAL', salario: 2400 },
  { nome: 'FUNCIONARIO DELETADO DOIS', cargo: 'AUXILIAR DE LIMPEZA', salario: 1900 },
];

// ==========================================
// CRIAÇÃO DOS REGISTROS NA LIXEIRA
// ==========================================
export async function criarLixeira(prisma: any) {
  // ---------- 1) Animais ----------
  for (const a of animaisDeletados) {
    // Não recria se já existe (por identificacao)
    const existente = await prisma.animal.findUnique({ where: { identificacao: a.identificacao } });
    if (existente) continue;

    await prisma.animal.create({
      data: {
        identificacao: a.identificacao,
        nome: a.nome,
        sexo: a.sexo,
        peso: a.peso,
        dataUltimaPesagem: d('2026-11-01'),
        pesagens: { create: { data: d('2026-11-01'), peso: a.peso } },
        registro: 'INDIVIDUAL',
        especieId: a.especieId,
        racaId: a.racaId,
        categoriaId: a.categoriaId,
        dataNascimento: a.dataNascimento,
        origem: 'NASCIDO NA FAZENDA',
        situacao: 'SAUDÁVEL',
        status: 'ATIVO',
        // Soft delete
        deletado: true,
        deletadoEm: DATA_DELECAO,
      },
    });
  }

  // ---------- 2) Pastos ----------
  for (const p of pastosDeletados) {
    const existente = await prisma.pasto.findUnique({ where: { id: p.id } });
    if (existente) continue;

    await prisma.pasto.create({
      data: {
        id: p.id,
        nome: p.nome,
        hectares: p.hectares,
        tipo: p.tipo,
        finalidade: p.finalidade,
        situacao: p.situacao,
        status: p.status,
        especies: { connect: p.especies.map((e) => ({ id: e })) },
        // Soft delete
        deletado: true,
        deletadoEm: DATA_DELECAO,
      },
    });
  }

  // ---------- 3) Insumos ----------
  for (const i of insumosDeletados) {
    const existente = await prisma.insumo.findFirst({ where: { nome: i.nome } });
    if (existente) continue;

    const valor = money(i.quantidade * i.custo);

    await prisma.insumo.create({
      data: {
        nome: i.nome,
        modulo: i.modulo,
        categoria: i.categoria,
        unidade: i.unidade,
        fornecedor: i.fornecedor,
        estoqueMinimo: qtd(i.estoqueMinimo),
        quantidade: qtd(i.quantidade),
        valorEstoque: valor,
        // Soft delete
        deletado: true,
        deletadoEm: DATA_DELECAO,
      },
    });
  }

  // ---------- 4) Funcionários ----------
  for (const f of funcionariosDeletados) {
    const existente = await prisma.funcionario.findFirst({ where: { nome: f.nome } });
    if (existente) continue;

    await prisma.funcionario.create({
      data: {
        nome: f.nome,
        cargo: f.cargo,
        salario: money(f.salario),
        status: 'ATIVO',
        // Soft delete
        deletado: true,
        deletadoEm: DATA_DELECAO,
      },
    });
  }

  console.log('✅ Registros na lixeira criados.');
}