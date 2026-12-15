// ==========================================
// IMPORTAÇÕES E CONFIGURAÇÃO
// ==========================================
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

export default function usuariosRoutes(prisma: PrismaClient) {
  const router = Router();

  // ==========================================
  // GET /api/usuarios — lista usuários não deletados
  // ==========================================
  router.get('/', async (req, res) => {
    try {
      const usuarios = await prisma.usuario.findMany({
        where: { deletado: false },
        orderBy: { nome: 'asc' },
      });
      res.json(usuarios);
    } catch {
      res.json([]);
    }
  });

  // ==========================================
  // GET /api/usuarios/:id — busca um usuário
  // ==========================================
  router.get('/:id', async (req, res) => {
    try {
      const usuario = await prisma.usuario.findUnique({ where: { id: req.params.id } });
      if (!usuario || usuario.deletado) {
        return res.status(404).json({ error: 'Usuário não encontrado.' });
      }
      res.json(usuario);
    } catch {
      res.status(500).json({ error: 'Erro ao buscar usuário.' });
    }
  });

  // ==========================================
  // POST /api/usuarios — cria usuário
  // ==========================================
  router.post('/', async (req, res) => {
    try {
      const { nome, cpf, email, telefone, cargo, papel, status, senha } = req.body;

      if (!nome || String(nome).trim().length === 0) {
        return res.status(400).json({ error: 'Informe o nome do usuário.' });
      }
      if (!cargo || String(cargo).trim().length === 0) {
        return res.status(400).json({ error: 'Informe o cargo do usuário.' });
      }

      const emailFormatado =
        email && String(email).trim().length > 0
          ? String(email).trim().toLowerCase()
          : null;
      const cpfFormatado = cpf ? String(cpf).replace(/\D/g, '') : null;

      if (emailFormatado) {
        const existenteEmail = await prisma.usuario.findUnique({
          where: { email: emailFormatado },
        });
        if (existenteEmail && !existenteEmail.deletado) {
          return res.status(400).json({ error: `Já existe um usuário com o e-mail ${emailFormatado}.` });
        }
      }

      if (cpfFormatado) {
        const existenteCpf = await prisma.usuario.findUnique({ where: { cpf: cpfFormatado } });
        if (existenteCpf && !existenteCpf.deletado) {
          return res.status(400).json({ error: 'Já existe um usuário com o CPF informado.' });
        }
      }

      const senhaHash =
        senha && String(senha).trim().length > 0
          ? await bcrypt.hash(String(senha), 10)
          : null;

      const novo = await prisma.usuario.create({
        data: {
          nome: String(nome).trim(),
          cpf: cpfFormatado || null,
          email: emailFormatado,
          telefone: telefone ? String(telefone).trim() : null,
          cargo: String(cargo).trim(),
          papel: papel ? String(papel).trim().toUpperCase() : 'OPERADOR',
          status: status ? String(status).trim().toUpperCase() : 'ATIVO',
          senhaHash,
        },
      });

      res.status(201).json(novo);
    } catch (error) {
      console.error('Erro ao criar usuário:', error);
      res.status(500).json({ error: 'Erro ao criar usuário.' });
    }
  });

  // ==========================================
  // PUT /api/usuarios/:id — atualiza usuário
  // ==========================================
  router.put('/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const { nome, cpf, email, telefone, cargo, papel, status, senha } = req.body;

      const data: any = {};

      if (nome !== undefined) data.nome = String(nome).trim();
      if (cpf !== undefined) data.cpf = cpf ? String(cpf).replace(/\D/g, '') : null;
      if (email !== undefined) {
        data.email =
          email && String(email).trim().length > 0
            ? String(email).trim().toLowerCase()
            : null;
      }
      if (telefone !== undefined) data.telefone = telefone ? String(telefone).trim() : null;
      if (cargo !== undefined) data.cargo = cargo ? String(cargo).trim() : null;
      if (papel !== undefined) data.papel = String(papel).trim().toUpperCase();
      if (status !== undefined) data.status = String(status).trim().toUpperCase();

      // Só atualiza a senha se vier preenchida
      if (senha !== undefined && String(senha).trim().length > 0) {
        data.senhaHash = await bcrypt.hash(String(senha), 10);
      }

      if (Object.keys(data).length === 0) {
        return res.status(400).json({ error: 'Nada para atualizar.' });
      }

      const atualizado = await prisma.usuario.update({
        where: { id },
        data,
      });

      res.json(atualizado);
    } catch (error) {
      console.error('Erro ao atualizar usuário:', error);
      res.status(500).json({ error: 'Erro ao atualizar usuário.' });
    }
  });

  // ==========================================
  // DELETE /api/usuarios/:id — soft delete
  // ==========================================
  router.delete('/:id', async (req, res) => {
    try {
      await prisma.usuario.update({
        where: { id: req.params.id },
        data: { deletado: true, deletadoEm: new Date() },
      });
      res.status(204).send();
    } catch {
      res.status(500).json({ error: 'Erro ao excluir usuário.' });
    }
  });

  return router;
}