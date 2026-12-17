// ==========================================
// SESSÕES DE LOGIN
// O navegador guarda um token aleatório em cookie httpOnly; o banco guarda
// só o hash dele. Apagar a linha encerra a sessão na hora.
// ==========================================
import { createHash, randomBytes } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import type { PrismaClient } from '@prisma/client';

export const COOKIE_SESSAO = 'agrologix_sessao';
const DURACAO_MS = 7 * 24 * 60 * 60 * 1000;

const hashDoToken = (token: string) => createHash('sha256').update(token).digest('hex');

// Um administrador só conta se consegue entrar
export const ADMIN_VALIDO = {
  papel: 'ADMIN',
  status: 'ATIVO',
  deletado: false,
  senhaHash: { not: null },
};

function opcoesDoCookie(req: Request) {
  const protocolo = String(req.headers['x-forwarded-proto'] ?? '').split(',')[0].trim();
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: protocolo === 'https',
    path: '/',
  };
}

function lerToken(req: Request): string | null {
  for (const parte of String(req.headers.cookie ?? '').split(';')) {
    const [nome, valor] = parte.trim().split('=');
    if (nome === COOKIE_SESSAO && valor) return valor;
  }
  return null;
}

export function hashDaSessaoAtual(req: Request): string | null {
  const token = lerToken(req);
  return token ? hashDoToken(token) : null;
}

export async function abrirSessao(
  prisma: PrismaClient,
  req: Request,
  res: Response,
  usuarioId: string
) {
  const token = randomBytes(32).toString('hex');
  await prisma.sessao.deleteMany({ where: { expiraEm: { lt: new Date() } } });
  await prisma.sessao.create({
    data: {
      tokenHash: hashDoToken(token),
      usuarioId,
      expiraEm: new Date(Date.now() + DURACAO_MS),
    },
  });
  res.cookie(COOKIE_SESSAO, token, { ...opcoesDoCookie(req), maxAge: DURACAO_MS });
}

export async function fecharSessao(prisma: PrismaClient, req: Request, res: Response) {
  const tokenHash = hashDaSessaoAtual(req);
  if (tokenHash) await prisma.sessao.deleteMany({ where: { tokenHash } });
  res.clearCookie(COOKIE_SESSAO, opcoesDoCookie(req));
}

// Usuário da sessão, ou null. Papel e status são lidos do banco a cada chamada.
export async function usuarioDaSessao(prisma: PrismaClient, req: Request) {
  const tokenHash = hashDaSessaoAtual(req);
  if (!tokenHash) return null;
  const sessao = await prisma.sessao.findUnique({
    where: { tokenHash },
    select: {
      expiraEm: true,
      usuario: {
        select: { id: true, nome: true, email: true, papel: true, status: true, deletado: true },
      },
    },
  });
  if (!sessao || sessao.expiraEm < new Date()) return null;
  const { status, deletado, ...usuario } = sessao.usuario;
  return status === 'ATIVO' && !deletado ? usuario : null;
}

// ==========================================
// MIDDLEWARES
// ==========================================
export function exigirSessao(prisma: PrismaClient) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const usuario = await usuarioDaSessao(prisma, req);
    if (!usuario) {
      return res.status(401).json({ error: 'Sessão expirada. Entre novamente.' });
    }
    res.locals.usuario = usuario;
    next();
  };
}

// Salários e pagamentos
export const ehGestor = (res: Response) => ['ADMIN', 'GERENTE'].includes(res.locals.usuario?.papel);

export function exigirGestor(req: Request, res: Response, next: NextFunction) {
  if (!ehGestor(res)) {
    return res.status(403).json({ error: 'Só administradores e gerentes veem funcionários e pagamentos.' });
  }
  next();
}

export function exigirAdmin(req: Request, res: Response, next: NextFunction) {
  if (res.locals.usuario?.papel !== 'ADMIN') {
    return res.status(403).json({ error: 'Só administradores gerenciam usuários.' });
  }
  next();
}
