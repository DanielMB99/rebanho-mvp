// ==========================================
// GRUPOS DE DEMONSTRAÇÃO: aves por galpão e peixes por tanque
// O peso é a média por cabeça.
// ==========================================
const d = (texto: string) => new Date(`${texto}T00:00:00.000Z`);

type Grupo = {
  codigo: string;
  especie: 'AVES' | 'PEIXES';
  raca: string;
  categoria: string;
  quantidade: number;
  nascimento: string;
  local: string | null;
  pesagens: [data: string, peso: number][];
  situacao?: string;
  status?: string;
};

const grupos: Grupo[] = [
  { codigo: '6001', especie: 'AVES', raca: 'POEDEIRA', categoria: 'POSTURA', quantidade: 320, nascimento: '2026-02-10', local: 'GALPÃO 1', pesagens: [['2026-11-05', 1.86], ['2026-12-05', 1.9]] },
  { codigo: '6002', especie: 'AVES', raca: 'POEDEIRA', categoria: 'POSTURA', quantidade: 280, nascimento: '2025-08-20', local: 'GALPÃO 1', pesagens: [['2026-11-05', 2.02], ['2026-12-05', 1.97]] },
  { codigo: '6003', especie: 'AVES', raca: 'CORTE', categoria: 'CORTE', quantidade: 500, nascimento: '2026-11-08', local: 'GALPÃO 2', pesagens: [['2026-11-22', 0.46], ['2026-12-06', 1.48]] },
  { codigo: '6004', especie: 'AVES', raca: 'CAIPIRA', categoria: 'CORTE', quantidade: 90, nascimento: '2026-08-30', local: 'GALPÃO 3', pesagens: [['2026-11-05', 1.35], ['2026-12-05', 2.1]] },
  { codigo: '6005', especie: 'AVES', raca: 'CODORNA', categoria: 'POSTURA', quantidade: 200, nascimento: '2026-07-12', local: 'GALPÃO 3', pesagens: [['2026-12-05', 0.17]] },
  { codigo: '6006', especie: 'AVES', raca: 'POEDEIRA', categoria: 'POSTURA', quantidade: 35, nascimento: '2026-02-10', local: 'TRATAMENTO LESTE', pesagens: [['2026-12-05', 1.62]], situacao: 'EM TRATAMENTO', status: 'BLOQUEADO' },
  { codigo: '6007', especie: 'AVES', raca: 'CORTE', categoria: 'CORTE', quantidade: 480, nascimento: '2026-09-01', local: null, pesagens: [['2026-10-14', 2.75]], situacao: 'VENDIDO', status: 'INATIVO' },
  { codigo: '7001', especie: 'PEIXES', raca: 'TILÁPIA', categoria: 'ADULTO', quantidade: 1200, nascimento: '2026-04-15', local: 'TANQUE 1', pesagens: [['2026-11-04', 0.58], ['2026-12-04', 0.74]] },
  { codigo: '7002', especie: 'PEIXES', raca: 'TILÁPIA', categoria: 'JUVENIL', quantidade: 1500, nascimento: '2026-08-20', local: 'TANQUE 2', pesagens: [['2026-11-04', 0.09], ['2026-12-04', 0.19]] },
  { codigo: '7003', especie: 'PEIXES', raca: 'TAMBAQUI', categoria: 'ADULTO', quantidade: 400, nascimento: '2025-12-10', local: 'TANQUE 3', pesagens: [['2026-11-04', 1.42], ['2026-12-04', 1.61]] },
  { codigo: '7004', especie: 'PEIXES', raca: 'PINTADO', categoria: 'ALEVINO', quantidade: 800, nascimento: '2026-11-10', local: 'BERÇÁRIO', pesagens: [['2026-12-04', 0.01]] },
  { codigo: '7005', especie: 'PEIXES', raca: 'TILÁPIA', categoria: 'REPRODUTOR', quantidade: 40, nascimento: '2025-03-05', local: 'QUARENTENA SUL', pesagens: [['2026-12-04', 1.25]], situacao: 'EM QUARENTENA', status: 'BLOQUEADO' },
];

export async function criarGrupos(prisma: any) {
  for (const g of grupos) {
    const ultima = g.pesagens[g.pesagens.length - 1];
    await prisma.animal.upsert({
      where: { identificacao: g.codigo },
      update: {},
      create: {
        identificacao: g.codigo,
        registro: 'GRUPO',
        quantidade: g.quantidade,
        especieId: g.especie,
        racaId: `${g.especie}_${g.raca}`,
        categoriaId: `${g.especie}_${g.categoria}`,
        dataNascimento: d(g.nascimento),
        origem: 'NASCIDO NA FAZENDA',
        pastoId: g.local,
        situacao: g.situacao ?? 'SAUDÁVEL',
        status: g.status ?? 'ATIVO',
        peso: ultima[1],
        dataUltimaPesagem: d(ultima[0]),
        pesagens: { create: g.pesagens.map(([data, peso]) => ({ data: d(data), peso })) },
      },
    });
  }
}
