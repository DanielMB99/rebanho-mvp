import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Iniciando o seed completo do banco de dados...');

  // ==========================================
  // 1. DEFINIR DADOS BASE POR ESPÉCIE
  // ==========================================
  const dadosEspecies = [
    {
      id: 'BOVINO',
      nome: 'BOVINO',
      racas: ['NELORE', 'ANGUS', 'GIR'],
      categorias: ['MATRIZ', 'TOURO', 'BEZERRO'],
      animais: [
        { brinco: '1001', nome: 'MIMOSO', sexo: 'MACHO', peso: 450.5, raca: 'NELORE', categoria: 'TOURO' },
        { brinco: '1002', nome: 'ESTRELA', sexo: 'FEMEA', peso: 380.0, raca: 'ANGUS', categoria: 'MATRIZ' },
        { brinco: '1003', nome: 'BEZERRO 1', sexo: 'MACHO', peso: 120.0, raca: 'GIR', categoria: 'BEZERRO' },
      ]
    },
    {
      id: 'SUINO',
      nome: 'SUINO',
      racas: ['LANDRACE', 'LARGE WHITE', 'DUROC'],
      categorias: ['MATRIZ', 'CACHAÇO', 'LEITÃO'],
      animais: [
        { brinco: '2001', nome: 'PORCO 1', sexo: 'MACHO', peso: 150.0, raca: 'DUROC', categoria: 'CACHAÇO' },
        { brinco: '2002', nome: 'PORCA 1', sexo: 'FEMEA', peso: 180.0, raca: 'LANDRACE', categoria: 'MATRIZ' },
        { brinco: '2003', nome: 'LEITÃO 1', sexo: 'MACHO', peso: 20.0, raca: 'LARGE WHITE', categoria: 'LEITÃO' },
      ]
    },
    {
      id: 'CAPRINO',
      nome: 'CAPRINO',
      racas: ['BOER', 'SAANEN', 'ALPINA'],
      categorias: ['MATRIZ', 'REPRODUTOR', 'CABRITO'],
      animais: [
        { brinco: '3001', nome: 'CABRA 1', sexo: 'FEMEA', peso: 50.0, raca: 'SAANEN', categoria: 'MATRIZ' },
        { brinco: '3002', nome: 'BODE 1', sexo: 'MACHO', peso: 70.0, raca: 'BOER', categoria: 'REPRODUTOR' },
        { brinco: '3003', nome: 'CABRITO 1', sexo: 'MACHO', peso: 15.0, raca: 'ALPINA', categoria: 'CABRITO' },
      ]
    }
  ];

  // ==========================================
  // 2. CRIAR ESPÉCIES PRIMEIRO (PARA PERMITIR OS VÍNCULOS)
  // ==========================================
  for (const esp of dadosEspecies) {
    await prisma.especie.upsert({
      where: { id: esp.id },
      update: {},
      create: { id: esp.id, nome: esp.nome },
    });
  }
  console.log('✅ Espécies criadas.');

  // ==========================================
  // 3. CRIAR RAÇAS E CATEGORIAS
  // ==========================================
  for (const esp of dadosEspecies) {
    for (const raca of esp.racas) {
      await prisma.raca.upsert({
        where: { id: raca },
        update: {},
        create: { id: raca, nome: raca, especieId: esp.id },
      });
    }
    for (const cat of esp.categorias) {
      await prisma.categoria.upsert({
        where: { id: cat },
        update: {},
        create: { id: cat, nome: cat, especieId: esp.id },
      });
    }
  }
  console.log('✅ Raças e Categorias criadas.');

  // ==========================================
  // 4. CRIAR PASTOS (AGORA QUE AS ESPÉCIES JÁ EXISTEM)
  // ==========================================
  const pastosBase = [
    { id: 'BRAQUIARIA DO RETIRO', nome: 'BRAQUIARIA DO RETIRO', hectares: 15.5, situacao: 'EM USO', status: 'ATIVO' },
    { id: 'MOMBACA DO CORREGO', nome: 'MOMBACA DO CORREGO', hectares: 12.0, situacao: 'EM DESCANSO', status: 'INATIVO' },
    { id: 'PIQUETE DAS PALMEIRAS', nome: 'PIQUETE DAS PALMEIRAS', hectares: 8.2, situacao: 'EM USO', status: 'ATIVO' },
    { id: 'PASTO CENTRAL', nome: 'PASTO CENTRAL', hectares: 20.0, situacao: 'EM USO', status: 'ATIVO' },
  ];

  for (const p of pastosBase) {
    await prisma.pasto.upsert({
      where: { id: p.id },
      update: {},
      create: {
        id: p.id,
        nome: p.nome,
        hectares: p.hectares,
        situacao: p.situacao,
        status: p.status,
        tipo: 'MULTICULTURA',
        especies: {
          connect: [{ id: 'BOVINO' }, { id: 'SUINO' }, { id: 'CAPRINO' }]
        }
      },
    });
  }
  console.log('✅ Pastos base criados.');

  // ==========================================
  // 5. CRIAR OS ANIMAIS
  // ==========================================
  for (const esp of dadosEspecies) {
    for (const animal of esp.animais) {
      const pastoId = pastosBase[0].id; 

      await prisma.animal.upsert({
        where: { identificacao: animal.brinco },
        update: {},
        create: {
          identificacao: animal.brinco,
          nome: animal.nome,
          sexo: animal.sexo,
          peso: animal.peso,
          especieId: esp.id,
          racaId: animal.raca,
          categoriaId: animal.categoria,
          pastoId: pastoId,
          situacao: 'SAUDÁVEL',
          status: 'ATIVO',
          dataNascimento: new Date('2024-01-01'),
        },
      });
    }
    console.log(`✅ Animais de ${esp.nome} criados.`);
  }

  console.log('🌱 Seed completo finalizado com sucesso!');
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });