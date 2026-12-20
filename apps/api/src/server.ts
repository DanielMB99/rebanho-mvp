// ==========================================
// IMPORTAÇÕES
// ==========================================
import express from 'express';
import dotenv from 'dotenv';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

// Importação das rotas modulares
import authRoutes from './routes/auth';
import { exigirAdmin, exigirGestor, exigirSessao } from './auth/sessao';
import especiesRoutes from './routes/especies';
import racasRoutes from './routes/racas';
import pastosRoutes from './routes/pastos';
import animaisRoutes from './routes/animais';
import dashboardRoutes from './routes/dashboard';
import fazendaRoutes from './routes/fazenda';
import usuariosRoutes from './routes/usuarios';
import lixeiraRoutes from './routes/lixeira';
import agrupamentosRoutes from './routes/agrupamentos';
import cadeiasRoutes from './routes/cadeias';
import despesasRoutes from './routes/despesas';
import colmeiasRoutes from './routes/colmeias';
import insumosRoutes from './routes/insumos';
import funcionariosRoutes from './routes/funcionarios';
import sanidadeRoutes from './routes/sanidade';
import lotesMovimentacaoRoutes from './routes/lotesMovimentacao';
import movimentacoesRoutes from './routes/movimentacoes';
import genealogiaRoutes from './routes/genealogia';

dotenv.config();

const app = express();
const port = process.env.PORT || 3333;

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

// Middlewares
app.use(express.json());

// ==========================================
// ROTAS PÚBLICAS
// ==========================================
app.get('/api/saude', async (req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ ok: true });
});
app.use('/api/auth', authRoutes(prisma));

// ==========================================
// CONECTANDO AS ROTAS MODULARES
// Daqui para baixo, tudo exige login
// ==========================================
app.use('/api', exigirSessao(prisma));
app.use('/api/especies', especiesRoutes(prisma));
app.use('/api', racasRoutes(prisma)); // Raças e Categorias compartilham o mesmo arquivo
app.use('/api/pastos', pastosRoutes(prisma));
app.use('/api/animais', animaisRoutes(prisma));
app.use('/api/dashboard', dashboardRoutes(prisma));
app.use('/api/fazenda', fazendaRoutes(prisma));
app.use('/api/usuarios', exigirAdmin, usuariosRoutes(prisma));
app.use('/api/lixeira', lixeiraRoutes(prisma));

// LOTES: CRUD e animais pelo agrupamentosRoutes
app.use('/api/lotes', agrupamentosRoutes(prisma, 'lote'));
// LOTES: rotas extras de movimentação entre pastos e histórico
app.use('/api/lotes', lotesMovimentacaoRoutes(prisma));

// CICLOS: mesmo agrupamento genérico
app.use('/api/ciclos', agrupamentosRoutes(prisma, 'ciclo'));

// MOVIMENTAÇÕES: histórico por animal, pasto, lote e geral
app.use('/api', movimentacoesRoutes(prisma));

app.use('/api/cadeias', cadeiasRoutes(prisma));
app.use('/api/despesas', despesasRoutes(prisma));
app.use('/api/colmeias', colmeiasRoutes(prisma));
app.use('/api/insumos', insumosRoutes(prisma));
app.use('/api/funcionarios', exigirGestor, funcionariosRoutes(prisma));
app.use('/api/sanidade', sanidadeRoutes(prisma));
app.use('/api/genealogia', genealogiaRoutes(prisma));

// ==========================================
// INICIALIZAÇÃO DO SERVIDOR
// ==========================================
app.listen(port, async () => {
  const temBovino = await prisma.especie.findUnique({ where: { id: 'BOVINO' } });
  if (!temBovino || temBovino.deletado) {
    if (temBovino) {
      await prisma.especie.update({ where: { id: 'BOVINO' }, data: { deletado: false, deletadoEm: null } });
    } else {
      await prisma.especie.create({ data: { id: 'BOVINO', nome: 'BOVINO' } });
    }
  }
  console.log(`🚀 Backend rodando em http://localhost:${port}`);
});