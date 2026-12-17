// ==========================================
// LOGIN, LOGOUT E PRIMEIRO ACESSO (rotas públicas)
// ==========================================
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { ADMIN_VALIDO, abrirSessao, fecharSessao, usuarioDaSessao } from '../auth/sessao';
import { ErroValidacao, lerSenha } from './validacao';

const MAX_FALHAS = 10;
const JANELA_MS = 15 * 60 * 1000;

// Comparado quando o e-mail não existe, para o tempo de resposta não revelar isso
const HASH_FICTICIO = bcrypt.hashSync('senha-que-ninguem-usa', 10);

export default function authRoutes(prisma: PrismaClient) {
  const router = Router();
  const falhas = new Map<string, { total: number; ate: number }>();

  function registrarFalha(email: string) {
    const agora = Date.now();
    if (falhas.size > 1000) {
      for (const [chave, f] of falhas) if (f.ate < agora) falhas.delete(chave);
    }
    const atual = falhas.get(email);
    if (atual && atual.ate > agora) atual.total += 1;
    else falhas.set(email, { total: 1, ate: agora + JANELA_MS });
  }

  // Quem está logado e se ainda falta criar o administrador
  router.get('/sessao', async (req, res) => {
    const usuario = await usuarioDaSessao(prisma, req);
    const primeiroAcesso =
      !usuario && (await prisma.usuario.count({ where: ADMIN_VALIDO })) === 0;
    res.json({ usuario, primeiroAcesso });
  });

  // Cria o primeiro administrador. Só funciona enquanto não houver nenhum.
  router.post('/primeiro-acesso', async (req, res) => {
    try {
      const nome = String(req.body?.nome ?? '').trim();
      const email = String(req.body?.email ?? '').trim().toLowerCase();
      if (!nome) throw new ErroValidacao('Informe o seu nome.');
      if (!/^[^\s@]+@[^\s@]+$/.test(email)) throw new ErroValidacao('Informe um e-mail válido.');
      const senhaHash = await bcrypt.hash(lerSenha(req.body?.senha), 10);

      const usuario = await prisma.$transaction(async (tx) => {
        // Trava para que duas chamadas simultâneas não criem dois administradores
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(733301)`;
        if ((await tx.usuario.count({ where: ADMIN_VALIDO })) > 0) return null;
        const acesso = { nome, senhaHash, papel: 'ADMIN', status: 'ATIVO' };
        return tx.usuario.upsert({
          where: { email },
          update: { ...acesso, deletado: false, deletadoEm: null },
          create: { ...acesso, email, cargo: 'ADMINISTRADOR' },
          select: { id: true },
        });
      });
      if (!usuario) {
        return res.status(403).json({ error: 'O administrador já foi criado. Entre com o seu login.' });
      }

      await abrirSessao(prisma, req, res, usuario.id);
      res.status(201).json({ ok: true });
    } catch (error) {
      if (error instanceof ErroValidacao) return res.status(400).json({ error: error.message });
      console.error('Erro no primeiro acesso:', error);
      res.status(500).json({ error: 'Erro ao criar o administrador.' });
    }
  });

  router.post('/login', async (req, res) => {
    const email = String(req.body?.email ?? '').trim().toLowerCase().slice(0, 254);
    const senha = String(req.body?.senha ?? '');

    const bloqueio = falhas.get(email);
    if (bloqueio && bloqueio.ate > Date.now() && bloqueio.total >= MAX_FALHAS) {
      return res.status(429).json({ error: 'Muitas tentativas. Aguarde 15 minutos.' });
    }
    // Conta antes de conferir: tentativas em paralelo também esbarram no limite
    registrarFalha(email);

    const usuario = email ? await prisma.usuario.findUnique({ where: { email } }) : null;
    const senhaCerta = await bcrypt.compare(senha, usuario?.senhaHash ?? HASH_FICTICIO);
    if (!usuario?.senhaHash || !senhaCerta || usuario.deletado || usuario.status !== 'ATIVO') {
      return res.status(401).json({ error: 'E-mail ou senha incorretos.' });
    }

    falhas.delete(email);
    await abrirSessao(prisma, req, res, usuario.id);
    res.json({ ok: true });
  });

  router.post('/logout', async (req, res) => {
    await fecharSessao(prisma, req, res);
    res.status(204).send();
  });

  return router;
}
