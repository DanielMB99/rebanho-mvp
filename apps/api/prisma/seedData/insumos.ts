// ==========================================
// CATÁLOGO DE INSUMOS
// O estoque inicial é registrado como uma compra, para o custo médio existir.
// Energia, água e serviços não têm estoque: são lançados como despesa.
// ==========================================

// nome, setor, categoria, unidade, estoque inicial, estoque mínimo, custo unitário, fornecedor
type InsumoSeed = [string, string, string, string, number, number, number, string];

const insumos: InsumoSeed[] = [
  // REBANHO
  ['RAÇÃO ENGORDA 18%', 'REBANHO', 'RAÇÃO', 'KG', 5000, 1000, 2.8, 'NUTRIBOV'],
  ['RAÇÃO BEZERRO 22%', 'REBANHO', 'RAÇÃO', 'KG', 2000, 500, 3.5, 'NUTRIBOV'],
  ['RAÇÃO SUÍNO CRESCIMENTO', 'REBANHO', 'RAÇÃO', 'KG', 3000, 800, 2.6, 'AGROSUL'],
  ['RAÇÃO AVES POSTURA', 'REBANHO', 'RAÇÃO', 'KG', 1500, 400, 2.4, 'AGROSUL'],
  ['SAL MINERAL BOVINO', 'REBANHO', 'SAL MINERAL', 'KG', 800, 200, 3.2, 'MINERNUTRI'],
  ['SUPLEMENTO PROTEICO', 'REBANHO', 'SUPLEMENTO', 'KG', 600, 150, 4.1, 'MINERNUTRI'],
  ['VACINA FEBRE AFTOSA', 'REBANHO', 'VACINA', 'DOSE', 500, 100, 8.5, 'VACBOV'],
  ['VACINA CLOSTRIDIOSE', 'REBANHO', 'VACINA', 'DOSE', 300, 80, 6, 'VACBOV'],
  ['VACINA RAIVA', 'REBANHO', 'VACINA', 'DOSE', 200, 50, 5.5, 'VACBOV'],
  ['VERMÍFUGO BOVINO', 'REBANHO', 'VERMÍFUGO', 'DOSE', 250, 60, 12, 'VETPLUS'],
  ['ANTIBIÓTICO VETERINÁRIO', 'REBANHO', 'MEDICAMENTO', 'DOSE', 100, 30, 25, 'VETPLUS'],
  ['ANTI-INFLAMATÓRIO', 'REBANHO', 'MEDICAMENTO', 'DOSE', 80, 20, 18, 'VETPLUS'],
  ['DESINFETANTE DE CURRAL', 'REBANHO', 'HIGIENE', 'L', 100, 20, 15, 'CLEANAGRO'],
  ['SÊMEN BOVINO NELORE', 'REBANHO', 'REPRODUÇÃO', 'DOSE', 50, 10, 45, 'GENBOV'],

  // PLANTACAO
  ['SEMENTE MILHO SAFRINHA', 'PLANTACAO', 'SEMENTE', 'KG', 400, 100, 18, 'SEMENTES SUL'],
  ['SEMENTE SOJA', 'PLANTACAO', 'SEMENTE', 'KG', 600, 150, 14, 'SEMENTES SUL'],
  ['ADUBO NPK 20-05-20', 'PLANTACAO', 'ADUBO', 'KG', 3000, 500, 3.8, 'FERTMAIS'],
  ['ADUBO UREIA', 'PLANTACAO', 'ADUBO', 'KG', 2000, 400, 3.2, 'FERTMAIS'],
  ['HERBICIDA GLIFOSATO', 'PLANTACAO', 'DEFENSIVO', 'L', 200, 50, 22, 'AGRODEF'],
  ['INSETICIDA', 'PLANTACAO', 'DEFENSIVO', 'L', 120, 30, 35, 'AGRODEF'],
  ['CALCÁRIO DOLOMÍTICO', 'PLANTACAO', 'CORRETIVO', 'KG', 5000, 1000, 0.6, 'FERTMAIS'],

  // MAQUINARIO
  ['ÓLEO MOTOR 15W40', 'MAQUINARIO', 'LUBRIFICANTE', 'L', 80, 20, 28, 'LUBRAX'],
  ['ÓLEO HIDRÁULICO', 'MAQUINARIO', 'LUBRIFICANTE', 'L', 60, 15, 24, 'LUBRAX'],
  ['DIESEL S10', 'MAQUINARIO', 'COMBUSTÍVEL', 'L', 2000, 500, 6.2, 'POSTO AGRO'],
  ['FILTRO DE ÓLEO', 'MAQUINARIO', 'FILTRO', 'UN', 20, 5, 45, 'FILTROS BR'],
  ['FILTRO DE AR', 'MAQUINARIO', 'FILTRO', 'UN', 15, 4, 60, 'FILTROS BR'],
  ['CORREIA DO ALTERNADOR', 'MAQUINARIO', 'PEÇA', 'UN', 8, 2, 85, 'PEÇAS AGRO'],
  ['PASTILHA DE FREIO', 'MAQUINARIO', 'PEÇA', 'UN', 10, 2, 120, 'PEÇAS AGRO'],

  // FAZENDA
  ['LUVA DE RASPA', 'FAZENDA', 'EPI', 'PAR', 40, 10, 12, 'EPI BRASIL'],
  ['BOTA DE BORRACHA', 'FAZENDA', 'EPI', 'PAR', 25, 5, 45, 'EPI BRASIL'],
  ['CAPACETE', 'FAZENDA', 'EPI', 'UN', 15, 3, 30, 'EPI BRASIL'],
  ['MÁSCARA PFF2', 'FAZENDA', 'EPI', 'UN', 100, 20, 3.5, 'EPI BRASIL'],
  ['CAMISA UNIFORME', 'FAZENDA', 'UNIFORME', 'UN', 30, 10, 35, 'CONFECÇÃO RURAL'],
  ['CALÇA UNIFORME', 'FAZENDA', 'UNIFORME', 'UN', 30, 10, 55, 'CONFECÇÃO RURAL'],
  ['MARMITA', 'FAZENDA', 'ALIMENTAÇÃO', 'UN', 200, 50, 12, 'COZINHA CENTRAL'],
  ['CAFÉ', 'FAZENDA', 'ALIMENTAÇÃO', 'KG', 50, 10, 25, 'COZINHA CENTRAL'],
  ['DETERGENTE', 'FAZENDA', 'LIMPEZA', 'L', 40, 10, 8, 'CLEANAGRO'],
  ['ARAME LISO 500M', 'FAZENDA', 'MANUTENÇÃO PREDIAL', 'UN', 10, 3, 180, 'CERCABEM'],
  ['MOURÃO DE EUCALIPTO', 'FAZENDA', 'MANUTENÇÃO PREDIAL', 'UN', 100, 20, 15, 'CERCABEM'],
  ['TINTA ACRÍLICA', 'FAZENDA', 'MANUTENÇÃO PREDIAL', 'L', 20, 5, 40, 'TINTAS SUL'],
  ['ENXADA', 'FAZENDA', 'FERRAMENTA', 'UN', 8, 2, 45, 'FERRAMENTAS AGRO'],
  ['PÁ DE CORTE', 'FAZENDA', 'FERRAMENTA', 'UN', 6, 2, 55, 'FERRAMENTAS AGRO'],
];

export async function criarInsumos(prisma: any) {
  const data = new Date(`${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`);
  for (const [nome, modulo, categoria, unidade, quantidade, estoqueMinimo, custo, fornecedor] of insumos) {
    if (await prisma.insumo.findFirst({ where: { nome } })) continue; // não desfaz edições
    const valor = (quantidade * custo).toFixed(2);
    await prisma.insumo.create({
      data: {
        nome,
        modulo,
        categoria,
        unidade,
        fornecedor,
        estoqueMinimo,
        quantidade,
        valorEstoque: valor,
        entradas: { create: { data, quantidade, valor, fornecedor } },
      },
    });
  }
}
