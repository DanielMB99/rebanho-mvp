// ==========================================
// REDEFINE A SENHA DE UM USUÁRIO PELO TERMINAL
// Uso: docker compose run --rm api node_modules/.bin/tsx src/auth/redefinirSenha.ts email
// ==========================================
import { randomBytes } from 'node:crypto';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

async function main() {
  const email = String(process.argv[2] ?? '').trim().toLowerCase();
  const usuario = email ? await prisma.usuario.findUnique({ where: { email } }) : null;
  if (!usuario || usuario.deletado) {
    console.error('Informe o e-mail de um usuário cadastrado.');
    process.exitCode = 1;
    return;
  }
  const senha = randomBytes(9).toString('base64url');
  await prisma.$transaction([
    prisma.usuario.update({
      where: { id: usuario.id },
      data: { senhaHash: await bcrypt.hash(senha, 10) },
    }),
    prisma.sessao.deleteMany({ where: { usuarioId: usuario.id } }),
  ]);
  console.log(`Nova senha de ${usuario.nome}: ${senha}`);
  console.log('Troque-a em Configurações > Usuários.');
}

main().finally(() => prisma.$disconnect());
