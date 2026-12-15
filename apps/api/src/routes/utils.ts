// ==========================================
// FUNÇÕES DE REGRA DE NEGÓCIO COMPARTILHADAS
// ==========================================

export function calcularStatusAnimal(situacao: string): string {
  const sit = situacao.toUpperCase();
  if (sit === 'SAUDÁVEL') return 'ATIVO';
  if (sit === 'EM TRATAMENTO' || sit === 'EM QUARENTENA') return 'BLOQUEADO';
  return 'INATIVO';
}

export function calcularStatusPasto(situacao: string): string {
  const sit = situacao.toUpperCase();
  if (sit === 'EM USO') return 'ATIVO';
  if (sit === 'BLOQUEADO') return 'BLOQUEADO';
  return 'INATIVO';
}

// ==========================================
// REGRA SANITÁRIA: PASTO ACEITA ANIMAL?
// - Pasto BLOQUEADO nunca aceita animal
// - Pasto EM PRODUCAO só aceita animal SAUDÁVEL
// - Pasto QUARENTENA só aceita EM QUARENTENA
// - Pasto TRATAMENTO só aceita EM TRATAMENTO
// - Pasto ISOLAMENTO aceita EM QUARENTENA ou EM TRATAMENTO
// - Verifica também compatibilidade de espécie (se informada)
// ==========================================
export function pastoAceitaAnimal(
  pasto: any,
  situacaoAnimal: string,
  especieId?: string
): { ok: boolean; motivo?: string } {
  if (!pasto) return { ok: true }; // sem pasto é permitido (com aviso no front)

  if (pasto.deletado) {
    return { ok: false, motivo: 'Pasto deletado.' };
  }

  if (pasto.status === 'BLOQUEADO' || pasto.situacao === 'BLOQUEADO') {
    return { ok: false, motivo: 'Pasto BLOQUEADO não pode receber animais.' };
  }

  if (pasto.status !== 'ATIVO') {
    return { ok: false, motivo: 'O pasto selecionado não está ATIVO.' };
  }

  // Compatibilidade de espécie (quando informada)
  if (especieId && pasto.especies && Array.isArray(pasto.especies)) {
    const ids = pasto.especies.map((e: any) => e.id);
    if (!ids.includes(String(especieId).toUpperCase())) {
      return {
        ok: false,
        motivo: `O pasto "${pasto.nome}" não é compatível com a espécie ${especieId}.`,
      };
    }
  }

  // Compatibilidade de finalidade x situação
  const sit = String(situacaoAnimal || '').toUpperCase();
  const fin = String(pasto.finalidade || 'EM PRODUCAO').toUpperCase();

  // Pasto comum (EM PRODUÇÃO) — aceita só animais SAUDÁVEIS.
  // Aceita também o legado 'ATIVO' caso ainda exista algum registro antigo.
  if (fin === 'EM PRODUCAO' || fin === 'EM PRODUÇÃO' || fin === 'ATIVO') {
    if (sit !== 'SAUDÁVEL') {
      return {
        ok: false,
        motivo: `Pasto comum (EM PRODUÇÃO) não aceita animal em "${sit}". Use um pasto de QUARENTENA, TRATAMENTO ou ISOLAMENTO.`,
      };
    }
    return { ok: true };
  }

  if (fin === 'QUARENTENA') {
    if (sit !== 'EM QUARENTENA') {
      return {
        ok: false,
        motivo: 'Pasto de QUARENTENA só aceita animais EM QUARENTENA.',
      };
    }
    return { ok: true };
  }

  if (fin === 'TRATAMENTO') {
    if (sit !== 'EM TRATAMENTO') {
      return {
        ok: false,
        motivo: 'Pasto de TRATAMENTO só aceita animais EM TRATAMENTO.',
      };
    }
    return { ok: true };
  }

  if (fin === 'ISOLAMENTO') {
    if (sit !== 'EM QUARENTENA' && sit !== 'EM TRATAMENTO') {
      return {
        ok: false,
        motivo: 'Pasto de ISOLAMENTO só aceita animais EM QUARENTENA ou EM TRATAMENTO.',
      };
    }
    return { ok: true };
  }

  return { ok: true };
}