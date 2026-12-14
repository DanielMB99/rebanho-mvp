// ==========================================
// IMPORTAÇÕES E CONFIGURAÇÃO
// ==========================================
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { calcularStatusAnimal } from './utils';

export default function animaisRoutes(prisma: PrismaClient) {
  const router = Router();

  // ==========================================
  // ROTAS DE LEITURA (GET)
  // ==========================================
  
  // Lista todos os animais (com filtros opcionais)
  router.get('/', async (req, res) => {
    try {
      const { especie, status } = req.query;
      const where: any = { deletado: false }; 
      if (especie) where.especieId = String(especie).toUpperCase();
      if (status) where.status = String(status).toUpperCase();

      const animais = await prisma.animal.findMany({
        where,
        include: { especie: true, raca: true, categoria: true, pasto: true },
        orderBy: { identificacao: 'asc' }
      });
      res.json(animais);
    } catch (error) { res.json([]); }
  });

  // Busca um animal específico pelo ID (para a tela de edição)
  router.get('/:id', async (req, res) => {
    try {
      const animal = await prisma.animal.findUnique({
        where: { id: req.params.id },
        include: { especie: true, raca: true, categoria: true, pasto: true }
      });
      if (!animal || animal.deletado) return res.status(404).json({ error: 'Animal não encontrado.' });
      res.json(animal);
    } catch (error) { res.status(500).json({ error: 'Erro ao buscar animal.' }); }
  });

  // ==========================================
  // ROTAS DE CADASTRO (POST)
  // ==========================================
  
  // Cadastra um novo animal
  router.post('/', async (req, res) => {
    try {
      const { identificacao, nome, especieId, racaId, categoriaId, sexo, peso, dataUltimaPesagem, dataNascimento, origem, origemVendedor, sisbov, paiBrinco, maeBrinco, pastoId, situacao } = req.body;

      if (!identificacao) return res.status(400).json({ error: 'Brinco obrigatório.' });
      const brincoFormatado = String(identificacao).replace(/\D/g, '');
      if (brincoFormatado.length === 0) return res.status(400).json({ error: 'Brinco deve ter apenas números.' });

      const brincoExistente = await prisma.animal.findFirst({ where: { identificacao: brincoFormatado, deletado: false } });
      if (brincoExistente) return res.status(400).json({ error: `Brinco ${brincoFormatado} já existe.` });

      if (pastoId) {
        const pasto = await prisma.pasto.findUnique({ where: { id: pastoId } });
        if (!pasto || pasto.status !== 'ATIVO' || pasto.deletado) {
          return res.status(400).json({ error: 'O pasto selecionado não está ATIVO.' });
        }
      }

      const novoAnimal = await prisma.animal.create({
        data: {
          identificacao: brincoFormatado,
          nome: nome ? nome.toUpperCase() : null,
          especieId, racaId: racaId || null, categoriaId: categoriaId || null,
          sexo: sexo ? sexo.toUpperCase() : null,
          peso: peso ? parseFloat(peso) : null,
          dataUltimaPesagem: dataUltimaPesagem ? new Date(dataUltimaPesagem) : null,
          dataNascimento: dataNascimento ? new Date(dataNascimento) : null,
          origem: origem ? origem.toUpperCase() : null,
          origemVendedor: origemVendedor ? origemVendedor.toUpperCase() : null,
          sisbov: sisbov ? sisbov.toUpperCase() : null,
          paiBrinco: paiBrinco ? String(paiBrinco).replace(/\D/g, '') : null,
          maeBrinco: maeBrinco ? String(maeBrinco).replace(/\D/g, '') : null,
          pastoId: pastoId || null,
          situacao: situacao.toUpperCase(),
          status: calcularStatusAnimal(situacao)
        }
      });
      res.status(201).json(novoAnimal);
    } catch (error) { res.status(500).json({ error: 'Erro ao cadastrar animal.' }); }
  });

  // ==========================================
  // ROTAS DE EDIÇÃO (PUT)
  // ==========================================
  
  // Edita um animal existente
  router.put('/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const { identificacao, nome, racaId, categoriaId, sexo, peso, dataUltimaPesagem, dataNascimento, origem, origemVendedor, sisbov, paiBrinco, maeBrinco, pastoId, situacao } = req.body;

      if (!identificacao) return res.status(400).json({ error: 'Brinco obrigatório.' });
      const brincoFormatado = String(identificacao).replace(/\D/g, '');

      if (pastoId) {
        const pasto = await prisma.pasto.findUnique({ where: { id: pastoId } });
        if (!pasto || pasto.status !== 'ATIVO' || pasto.deletado) {
          return res.status(400).json({ error: 'O pasto selecionado não está ATIVO.' });
        }
      }

      const animalAtualizado = await prisma.animal.update({
        where: { id },
        data: {
          identificacao: brincoFormatado,
          nome: nome ? nome.toUpperCase() : null,
          racaId: racaId || null, 
          categoriaId: categoriaId || null,
          sexo: sexo ? sexo.toUpperCase() : null,
          peso: peso ? parseFloat(peso) : null,
          dataUltimaPesagem: dataUltimaPesagem ? new Date(dataUltimaPesagem) : null,
          dataNascimento: dataNascimento ? new Date(dataNascimento) : null,
          origem: origem ? origem.toUpperCase() : null,
          origemVendedor: origemVendedor ? origemVendedor.toUpperCase() : null,
          sisbov: sisbov ? sisbov.toUpperCase() : null,
          paiBrinco: paiBrinco ? String(paiBrinco).replace(/\D/g, '') : null,
          maeBrinco: maeBrinco ? String(maeBrinco).replace(/\D/g, '') : null,
          pastoId: pastoId || null,
          situacao: situacao.toUpperCase(),
          status: calcularStatusAnimal(situacao)
        }
      });

      res.json(animalAtualizado);
    } catch (error) {
      console.error("Erro ao editar animal:", error);
      res.status(500).json({ error: 'Erro ao editar animal.' });
    }
  });

  // ==========================================
  // ROTAS DE EXCLUSÃO E MOVIMENTAÇÃO (DELETE E POST)
  // ==========================================
  
  // Move o animal para a lixeira (Soft Delete)
  router.delete('/:id', async (req, res) => {
    try {
      await prisma.animal.update({ where: { id: req.params.id }, data: { deletado: true, deletadoEm: new Date() } });
      res.status(204).send();
    } catch (error) { res.status(500).json({ error: 'Erro ao excluir animal.' }); }
  });

  // Move animais em massa para outro pasto
  router.post('/mover', async (req, res) => {
    try {
      const { animaisIds, pastoDestinoId } = req.body;

      if (!animaisIds || animaisIds.length === 0) {
        return res.status(400).json({ error: 'Nenhum animal selecionado.' });
      }

      const pasto = await prisma.pasto.findUnique({ where: { id: pastoDestinoId } });
      if (!pasto || pasto.status !== 'ATIVO' || pasto.deletado) {
        return res.status(400).json({ error: 'O pasto de destino não está ATIVO.' });
      }

      const resultado = await prisma.animal.updateMany({
        where: { id: { in: animaisIds } },
        data: { pastoId: pastoDestinoId }
      });

      res.json({ 
        message: `${resultado.count} animais movidos com sucesso para ${pasto.nome}.` 
      });
    } catch (error) {
      console.error("Erro ao mover animais:", error);
      res.status(500).json({ error: 'Erro ao mover animais.' });
    }
  });

  // ==========================================
  // ROTAS DA LIXEIRA
  // ==========================================
  
  // Lista animais deletados
  router.get('/lixeira/animais', async (req, res) => {
    try {
      const animais = await prisma.animal.findMany({ where: { deletado: true }, include: { especie: true } });
      res.json(animais);
    } catch (error) { res.json([]); }
  });

  // Restaura um animal da lixeira
  router.put('/lixeira/animais/:id/restaurar', async (req, res) => {
    try {
      await prisma.animal.update({ where: { id: req.params.id }, data: { deletado: false, deletadoEm: null } });
      res.json({ message: 'Animal restaurado.' });
    } catch (error) { res.status(500).json({ error: 'Erro ao restaurar.' }); }
  });

  return router;
}