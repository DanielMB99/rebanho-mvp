// ==========================================
// IMPORTAÇÕES E CONFIGURAÇÃO
// ==========================================
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { calcularStatusAnimal, pastoAceitaAnimal } from './utils';
import { ErroValidacao, lerData, lerPeso, lerRegistro, lerCompra } from './validacao';
import { registrarPesagem, sincronizarPeso } from './pesagem';

// ==========================================
// HELPER: normaliza dadosExtras (custom_*)
// ==========================================
function normalizarDadosExtras(dadosExtras: any): any {
  if (!dadosExtras || typeof dadosExtras !== 'object' || Array.isArray(dadosExtras)) {
    return null;
  }

  const resultado: Record<string, any> = {};
  let temAlgo = false;

  for (const [chave, valor] of Object.entries(dadosExtras)) {
    // Só persiste chaves custom_*
    if (!chave.startsWith('custom_')) continue;

    if (valor === undefined || valor === null || valor === '') continue;

    resultado[chave] = valor;
    temAlgo = true;
  }

  return temAlgo ? resultado : null;
}

// ==========================================
// HELPER: lote e ciclo precisam ser da espécie e estar abertos
// ==========================================
async function validarAgrupamentos(
  prisma: PrismaClient,
  especieId: string,
  novo: { loteId?: string | null; cicloId?: string | null },
  atual?: { loteId: string | null; cicloId: string | null }
) {
  if (novo.loteId && novo.loteId !== atual?.loteId) {
    const lote = await prisma.lote.findUnique({ where: { id: novo.loteId } });
    if (!lote || lote.deletado || lote.fim || lote.especieId !== especieId) {
      throw new ErroValidacao('Lote inválido: escolha um lote aberto da mesma espécie.');
    }
  }
  if (novo.cicloId && novo.cicloId !== atual?.cicloId) {
    const ciclo = await prisma.ciclo.findUnique({ where: { id: novo.cicloId } });
    if (!ciclo || ciclo.deletado || ciclo.fim || ciclo.especieId !== especieId) {
      throw new ErroValidacao('Ciclo inválido: escolha um ciclo aberto da mesma espécie.');
    }
  }
}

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
        include: { especie: true, raca: true, categoria: true, pasto: true, lote: true, ciclo: true },
        orderBy: { identificacao: 'asc' },
      });
      res.json(animais);
    } catch {
      res.json([]);
    }
  });

  // Busca um animal específico pelo ID
  router.get('/:id', async (req, res) => {
    try {
      const animal = await prisma.animal.findUnique({
        where: { id: req.params.id },
        include: {
          especie: true,
          raca: true,
          categoria: true,
          pasto: true,
          lote: true,
          ciclo: true,
          pesagens: { orderBy: { data: 'desc' } },
        },
      });
      if (!animal || animal.deletado) {
        return res.status(404).json({ error: 'Animal não encontrado.' });
      }
      res.json(animal);
    } catch {
      res.status(500).json({ error: 'Erro ao buscar animal.' });
    }
  });

  // ==========================================
  // ROTAS DE CADASTRO (POST)
  // ==========================================
  router.post('/', async (req, res) => {
    try {
      const {
        identificacao,
        nome,
        especieId,
        racaId,
        categoriaId,
        sexo,
        peso,
        dataUltimaPesagem,
        dataNascimento,
        origem,
        origemVendedor,
        sisbov,
        paiBrinco,
        maeBrinco,
        pastoId,
        situacao,
        dadosExtras,
        loteId,
        cicloId,
      } = req.body;

      if (!identificacao) return res.status(400).json({ error: 'Brinco obrigatório.' });
      const brincoFormatado = String(identificacao).replace(/\D/g, '');
      if (brincoFormatado.length === 0) {
        return res.status(400).json({ error: 'Brinco deve ter apenas números.' });
      }

      const brincoExistente = await prisma.animal.findFirst({
        where: { identificacao: brincoFormatado, deletado: false },
      });
      if (brincoExistente) {
        return res.status(400).json({ error: `Brinco ${brincoFormatado} já existe.` });
      }

      // Validação do pasto (regra sanitária centralizada)
      if (pastoId) {
        const pasto = await prisma.pasto.findUnique({
          where: { id: pastoId },
          include: { especies: true },
        });
        const check = pastoAceitaAnimal(pasto, situacao, especieId);
        if (!check.ok) {
          return res.status(400).json({ error: check.motivo });
        }
      }

      await validarAgrupamentos(prisma, especieId, { loteId, cicloId });
      const especie = await prisma.especie.findUnique({ where: { id: String(especieId) } });
      if (!especie || especie.deletado) {
        return res.status(400).json({ error: 'Espécie não encontrada.' });
      }
      const registro = lerRegistro(req.body, especie.registroPadrao);
      // Apelido e sexo são de um animal, não de um grupo ou colmeia
      const ehIndividual = registro.registro === 'INDIVIDUAL';
      const compra = lerCompra(req.body);
      const pesoInicial = peso ? lerPeso(peso) : null;
      const dataPesagem = dataUltimaPesagem
        ? lerData(dataUltimaPesagem, 'Data da pesagem')
        : lerData(new Date().toISOString(), 'Data da pesagem');

      const novoAnimal = await prisma.animal.create({
        data: {
          ...registro,
          ...compra,
          loteId: loteId || null,
          cicloId: cicloId || null,
          identificacao: brincoFormatado,
          nome: nome && ehIndividual ? nome.toUpperCase() : null,
          especieId,
          racaId: racaId || null,
          categoriaId: categoriaId || null,
          sexo: sexo && ehIndividual ? sexo.toUpperCase() : null,
          peso: pesoInicial,
          dataUltimaPesagem: pesoInicial ? dataPesagem : null,
          pesagens: pesoInicial
            ? { create: { data: dataPesagem, peso: pesoInicial } }
            : undefined,
          dataNascimento: dataNascimento ? new Date(dataNascimento) : null,
          origem: origem ? origem.toUpperCase() : null,
          origemVendedor: origemVendedor ? origemVendedor.toUpperCase() : null,
          sisbov: sisbov ? sisbov.toUpperCase() : null,
          paiBrinco: paiBrinco ? String(paiBrinco).replace(/\D/g, '') : null,
          maeBrinco: maeBrinco ? String(maeBrinco).replace(/\D/g, '') : null,
          pastoId: pastoId || null,
          situacao: situacao.toUpperCase(),
          status: calcularStatusAnimal(situacao),
          dadosExtras: normalizarDadosExtras(dadosExtras),
        },
      });
      res.status(201).json(novoAnimal);
    } catch (error) {
      if (error instanceof ErroValidacao) return res.status(400).json({ error: error.message });
      console.error('Erro ao cadastrar animal:', error);
      res.status(500).json({ error: 'Erro ao cadastrar animal.' });
    }
  });

  // ==========================================
  // ROTAS DE EDIÇÃO (PUT)
  // ==========================================
  router.put('/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const {
        identificacao,
        nome,
        racaId,
        categoriaId,
        sexo,
        dataNascimento,
        origem,
        origemVendedor,
        sisbov,
        paiBrinco,
        maeBrinco,
        pastoId,
        situacao,
        especieId,
        dadosExtras,
        loteId,
        cicloId,
      } = req.body;

      if (!identificacao) return res.status(400).json({ error: 'Brinco obrigatório.' });
      const brincoFormatado = String(identificacao).replace(/\D/g, '');

      const atual = await prisma.animal.findUnique({ where: { id }, include: { especie: true } });
      if (!atual) return res.status(404).json({ error: 'Animal não encontrado.' });

      const especieFinal = especieId || atual.especieId;

      // Validação do pasto (regra sanitária centralizada)
      if (pastoId) {
        const pasto = await prisma.pasto.findUnique({
          where: { id: pastoId },
          include: { especies: true },
        });
        const check = pastoAceitaAnimal(pasto, situacao, especieFinal);
        if (!check.ok) {
          return res.status(400).json({ error: check.motivo });
        }
      }

      await validarAgrupamentos(prisma, atual.especieId, { loteId, cicloId }, atual);

      const registro =
        req.body.registro !== undefined ? lerRegistro(req.body, atual.especie.registroPadrao) : null;
      const ehIndividual = (registro ?? atual).registro === 'INDIVIDUAL';

      // O peso não é alterado aqui: ele vem do histórico de pesagens.
      // Campos ausentes no corpo mantêm o valor atual.
      const animalAtualizado = await prisma.animal.update({
        where: { id },
        data: {
          ...(registro ?? {}),
          ...(req.body.valorCompra !== undefined || req.body.dataCompra !== undefined
            ? lerCompra(req.body)
            : {}),
          loteId: loteId === undefined ? undefined : loteId || null,
          cicloId: cicloId === undefined ? undefined : cicloId || null,
          identificacao: brincoFormatado,
          nome: nome && ehIndividual ? nome.toUpperCase() : null,
          racaId: racaId || null,
          categoriaId: categoriaId || null,
          sexo: sexo && ehIndividual ? sexo.toUpperCase() : null,
          dataNascimento: dataNascimento ? new Date(dataNascimento) : null,
          origem: origem ? origem.toUpperCase() : null,
          origemVendedor: origemVendedor ? origemVendedor.toUpperCase() : null,
          sisbov: sisbov ? sisbov.toUpperCase() : null,
          paiBrinco: paiBrinco ? String(paiBrinco).replace(/\D/g, '') : null,
          maeBrinco: maeBrinco ? String(maeBrinco).replace(/\D/g, '') : null,
          pastoId: pastoId || null,
          situacao: situacao.toUpperCase(),
          status: calcularStatusAnimal(situacao),
          dadosExtras: normalizarDadosExtras(dadosExtras),
        },
      });

      res.json(animalAtualizado);
    } catch (error) {
      if (error instanceof ErroValidacao) return res.status(400).json({ error: error.message });
      console.error('Erro ao editar animal:', error);
      res.status(500).json({ error: 'Erro ao editar animal.' });
    }
  });

  // ==========================================
  // PESAGENS
  // Uma por dia: repetir a data corrige a pesagem daquele dia.
  // ==========================================
  router.post('/:id/pesagens', async (req, res) => {
    try {
      const animal = await prisma.animal.findUnique({ where: { id: req.params.id } });
      if (!animal || animal.deletado) {
        return res.status(404).json({ error: 'Animal não encontrado.' });
      }
      const pesagem = await registrarPesagem(prisma, {
        animalId: animal.id,
        data: lerData(req.body.data, 'Data da pesagem'),
        peso: lerPeso(req.body.peso),
        observacao: req.body.observacao ? String(req.body.observacao).trim() : null,
      });
      res.status(201).json(pesagem);
    } catch (error) {
      if (error instanceof ErroValidacao) return res.status(400).json({ error: error.message });
      console.error('Erro ao registrar pesagem:', error);
      res.status(500).json({ error: 'Erro ao registrar pesagem.' });
    }
  });

  router.delete('/:id/pesagens/:pesagemId', async (req, res) => {
    try {
      const { id, pesagemId } = req.params;
      const removidas = await prisma.$transaction(async (tx) => {
        const { count } = await tx.pesagem.deleteMany({ where: { id: pesagemId, animalId: id } });
        if (count > 0) await sincronizarPeso(tx, id);
        return count;
      });
      if (removidas === 0) return res.status(404).json({ error: 'Pesagem não encontrada.' });
      res.status(204).send();
    } catch (error) {
      console.error('Erro ao excluir pesagem:', error);
      res.status(500).json({ error: 'Erro ao excluir pesagem.' });
    }
  });

  // ==========================================
  // ROTAS DE EXCLUSÃO E MOVIMENTAÇÃO (DELETE E POST)
  // ==========================================

  // Move o animal para a lixeira (Soft Delete)
  router.delete('/:id', async (req, res) => {
    try {
      await prisma.animal.update({
        where: { id: req.params.id },
        data: { deletado: true, deletadoEm: new Date() },
      });
      res.status(204).send();
    } catch {
      res.status(500).json({ error: 'Erro ao excluir animal.' });
    }
  });

  // ==========================================
  // MOVE ANIMAIS EM MASSA PARA OUTRO PASTO
  // ==========================================
  router.post('/mover', async (req, res) => {
    try {
      const { animaisIds, pastoDestinoId } = req.body;

      if (!animaisIds || animaisIds.length === 0) {
        return res.status(400).json({ error: 'Nenhum animal selecionado.' });
      }

      const pasto = await prisma.pasto.findUnique({
        where: { id: pastoDestinoId },
        include: { especies: true },
      });

      const animais = await prisma.animal.findMany({
        where: { id: { in: animaisIds }, deletado: false },
        select: { id: true, especieId: true, identificacao: true, situacao: true },
      });

      if (animais.length === 0) {
        return res.status(400).json({ error: 'Nenhum animal válido encontrado.' });
      }

      for (const a of animais) {
        const check = pastoAceitaAnimal(pasto, a.situacao, a.especieId);
        if (!check.ok) {
          return res.status(400).json({
            error: `Animal ${a.identificacao}: ${check.motivo}`,
          });
        }
      }

      const resultado = await prisma.animal.updateMany({
        where: { id: { in: animaisIds }, deletado: false },
        data: { pastoId: pastoDestinoId },
      });

      res.json({
        message: `${resultado.count} animais movidos com sucesso para ${pasto?.nome ?? pastoDestinoId}.`,
      });
    } catch (error) {
      console.error('Erro ao mover animais:', error);
      res.status(500).json({ error: 'Erro ao mover animais.' });
    }
  });

  return router;
}