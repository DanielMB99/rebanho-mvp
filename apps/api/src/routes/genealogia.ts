// ==========================================
// GENEALOGIA: árvore recursiva (pai/mãe/avós... até 6 gerações),
// filhos, valor agregado e cadastro de ancestral externo.
// A ligação é por brinco (paiBrinco/maeBrinco).
// ==========================================
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const MAX_GERACOES = 6;

const enxuto = (a: any) => a && ({
  id: a.id,
  identificacao: a.identificacao,
  nome: a.nome,
  sexo: a.sexo,
  situacao: a.situacao,
  status: a.status,
  especieId: a.especieId,
  externo: a.externo,
  raca: a.raca?.nome ?? null,
  categoria: a.categoria?.nome ?? null,
  peso: a.peso,
  valorAgregado: a.valorAgregado,
  motivoValorAgregado: a.motivoValorAgregado,
  paiBrinco: a.paiBrinco,
  maeBrinco: a.maeBrinco,
});

export default function genealogiaRoutes(prisma: PrismaClient) {
  const router = Router();

  const responderErro = (res: any, error: unknown) => {
    console.error('Erro em genealogia:', error);
    return res.status(500).json({ error: 'Erro ao processar genealogia.' });
  };

  // ==========================================
  // BUSCA (para a tela escolher o animal)
  // ==========================================
  router.get('/busca', async (req, res) => {
    try {
      const { especie, q } = req.query;
      const texto = String(q || '').trim();
      if (!texto) return res.json([]);

      const where: any = { deletado: false };
      if (especie) where.especieId = String(especie).toUpperCase();
      where.OR = [
        { identificacao: { contains: texto, mode: 'insensitive' } },
        { nome: { contains: texto, mode: 'insensitive' } },
      ];

      const animais = await prisma.animal.findMany({
        where,
        include: { especie: true, raca: true, categoria: true },
        orderBy: { identificacao: 'asc' },
        take: 30,
      });

      res.json(
        animais.map((a) => ({
          id: a.id,
          identificacao: a.identificacao,
          nome: a.nome,
          especie: a.especie?.nome,
          raca: a.raca?.nome ?? null,
          categoria: a.categoria?.nome ?? null,
          status: a.status,
          externo: a.externo,
        }))
      );
    } catch (error) {
      responderErro(res, error);
    }
  });

  // ==========================================
  // GENEALOGIA RECURSIVA (por brinco)
  // Devolve níveis: [{ geracao: 1, animais: [...] }, ...]
  // e a árvore aninhada (para a visão de árvore).
  // ==========================================
  router.get('/:brinco', async (req, res) => {
    try {
      const brinco = String(req.params.brinco || '').trim();

      const animal = await prisma.animal.findFirst({
        where: { identificacao: brinco, deletado: false },
        include: { especie: true, raca: true, categoria: true },
      });
      if (!animal) return res.status(404).json({ error: 'Animal não encontrado.' });

      const porBrinco = async (b?: string | null) => {
        if (!b) return null;
        return prisma.animal.findFirst({
          where: { identificacao: String(b), deletado: false },
          include: { especie: true, raca: true, categoria: true },
        });
      };

      // BFS por níveis, com Set de visitados para evitar ciclo
      const visitados = new Set<string>([animal.identificacao]);
      const niveis: { geracao: number; animais: any[] }[] = [];

      let atualNivel: any[] = [animal];
      for (let g = 1; g <= MAX_GERACOES; g++) {
        const brincos = new Set<string>();
        for (const a of atualNivel) {
          if (a.paiBrinco && !visitados.has(String(a.paiBrinco))) brincos.add(String(a.paiBrinco));
          if (a.maeBrinco && !visitados.has(String(a.maeBrinco))) brincos.add(String(a.maeBrinco));
        }
        if (brincos.size === 0) break;

        const encontrados = await prisma.animal.findMany({
          where: { identificacao: { in: Array.from(brincos) }, deletado: false },
          include: { especie: true, raca: true, categoria: true },
        });

        if (encontrados.length === 0) {
          // Ainda registra os brincos não cadastrados (para a tela mostrar "não cadastrado")
          niveis.push({
            geracao: g,
            animais: Array.from(brincos).map((b) => ({ identificacao: b, naoCadastrado: true })),
          });
          break;
        }

        niveis.push({ geracao: g, animais: encontrados });
        for (const e of encontrados) visitados.add(e.identificacao);
        atualNivel = encontrados;
      }

      // Pai e mãe diretos (para o resumo)
      const pai = await porBrinco(animal.paiBrinco);
      const mae = await porBrinco(animal.maeBrinco);

      // Filhos
      const filhos = await prisma.animal.findMany({
        where: { deletado: false, OR: [{ paiBrinco: brinco }, { maeBrinco: brinco }] },
        include: { especie: true, raca: true, categoria: true },
        orderBy: { identificacao: 'asc' },
      });

      res.json({
        animal: enxuto(animal),
        pai: enxuto(pai),
        mae: enxuto(mae),
        niveis: niveis.map((n) => ({
          geracao: n.geracao,
          animais: n.animais.map((a: any) => (a.naoCadastrado ? a : enxuto(a))),
        })),
        filhos: filhos.map(enxuto),
        avisos: {
          paiNaoEncontrado: !!animal.paiBrinco && !pai,
          maeNaoEncontrada: !!animal.maeBrinco && !mae,
        },
      });
    } catch (error) {
      responderErro(res, error);
    }
  });

  // ==========================================
  // CADASTRAR ANCESTRAL EXTERNO
  // Cria um Animal com externo = true (só genealogia).
  // ==========================================
  router.post('/externo', async (req, res) => {
    try {
      const {
        identificacao, nome, especieId, racaId, sexo,
        paiBrinco, maeBrinco, criador,
      } = req.body;

      if (!identificacao) return res.status(400).json({ error: 'Brinco obrigatório.' });
      const brinco = String(identificacao).replace(/\D/g, '');
      if (!brinco) return res.status(400).json({ error: 'Brinco deve ter apenas números.' });

      const existente = await prisma.animal.findFirst({ where: { identificacao: brinco, deletado: false } });
      if (existente) return res.status(400).json({ error: `Brinco ${brinco} já existe.` });

      const novo = await prisma.animal.create({
        data: {
          identificacao: brinco,
          nome: nome ? String(nome).toUpperCase() : null,
          especieId: String(especieId || '').toUpperCase(),
          racaId: racaId || null,
          sexo: sexo ? String(sexo).toUpperCase() : null,
          paiBrinco: paiBrinco ? String(paiBrinco).replace(/\D/g, '') : null,
          maeBrinco: maeBrinco ? String(maeBrinco).replace(/\D/g, '') : null,
          externo: true,
          situacao: 'SAUDÁVEL',
          status: 'INATIVO',
          origem: 'COMPRADO',
          origemVendedor: criador ? String(criador).toUpperCase() : null,
        },
      });
      res.status(201).json(novo);
    } catch (error) {
      responderErro(res, error);
    }
  });

  // ==========================================
  // LISTAR ANCESTRAIS EXTERNOS (para a tela)
  // ==========================================
  router.get('/externos', async (req, res) => {
    try {
      const { especie, q } = req.query;
      const where: any = { deletado: false, externo: true };
      if (especie) where.especieId = String(especie).toUpperCase();
      if (q) {
        where.OR = [
          { identificacao: { contains: String(q), mode: 'insensitive' } },
          { nome: { contains: String(q), mode: 'insensitive' } },
        ];
      }
      const lista = await prisma.animal.findMany({
        where,
        include: { especie: true, raca: true },
        orderBy: { identificacao: 'asc' },
        take: 50,
      });
      res.json(lista);
    } catch (error) {
      responderErro(res, error);
    }
  });

  return router;
}