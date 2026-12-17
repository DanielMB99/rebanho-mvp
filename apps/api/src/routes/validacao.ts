// ==========================================
// LEITURA E VALIDAÇÃO DE CAMPOS DO CORPO DA REQUISIÇÃO
// Lançam ErroValidacao, que as rotas devolvem como 400.
// ==========================================
export class ErroValidacao extends Error {}

const UM_DIA = 24 * 60 * 60 * 1000;

// Datas sem hora: guarda só o dia informado, em UTC
export function lerData(valor: unknown, campo: string, permitirFuturo = false): Date {
  const texto = String(valor ?? '').slice(0, 10);
  const data = new Date(`${texto}T00:00:00.000Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(texto) ||
    Number.isNaN(data.getTime()) ||
    data.toISOString().slice(0, 10) !== texto
  ) {
    throw new ErroValidacao(`${campo} inválida.`);
  }
  // Folga de um dia por causa do fuso do navegador
  if (!permitirFuturo && data.getTime() > Date.now() + UM_DIA) {
    throw new ErroValidacao(`${campo} não pode ser no futuro.`);
  }
  return data;
}

export function lerPeso(valor: unknown): number {
  const peso = Number(valor);
  if (valor === '' || valor === null || !Number.isFinite(peso) || peso <= 0) {
    throw new ErroValidacao('Informe um peso maior que zero.');
  }
  return peso;
}

// Texto decimal exato, sem passar por ponto flutuante. Vazio vira null.
export function lerDinheiro(valor: unknown, campo: string): string | null {
  if (valor === undefined || valor === null || valor === '') return null;
  const texto = String(valor).trim();
  if (!/^\d{1,12}(\.\d{1,2})?$/.test(texto)) {
    throw new ErroValidacao(`${campo} inválido: use um número positivo com até duas casas.`);
  }
  return texto;
}

export function lerRegistro(
  corpo: any,
  registroPadrao: string
): { registro: string; quantidade: number } {
  // Espécie de abelha: um registro por colmeia, porque cada uma tem a sua rainha
  if (registroPadrao === 'COLMEIA') {
    if (Number(corpo.quantidade ?? 1) !== 1) {
      throw new ErroValidacao('Cadastre uma colmeia por registro: cada uma tem a sua rainha.');
    }
    if (!corpo.racaId) throw new ErroValidacao('Informe a espécie de abelha da colmeia.');
    return { registro: 'COLMEIA', quantidade: 1 };
  }
  const registro = String(corpo.registro || 'INDIVIDUAL').toUpperCase();
  if (registro === 'INDIVIDUAL') return { registro, quantidade: 1 };
  if (registro !== 'GRUPO') {
    throw new ErroValidacao('Tipo de registro deve ser INDIVIDUAL ou GRUPO.');
  }
  const quantidade = Number(corpo.quantidade);
  if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 10_000_000) {
    throw new ErroValidacao('Informe a quantidade do grupo (número inteiro a partir de 1).');
  }
  return { registro, quantidade };
}

export function lerCompra(corpo: any): { dataCompra: Date | null; valorCompra: string | null } {
  if (String(corpo.origem || '').toUpperCase() !== 'COMPRADO') {
    return { dataCompra: null, valorCompra: null };
  }
  const valorCompra = lerDinheiro(corpo.valorCompra, 'Valor da compra');
  const dataCompra = corpo.dataCompra ? lerData(corpo.dataCompra, 'Data da compra') : null;
  if (valorCompra !== null && !dataCompra) {
    throw new ErroValidacao('Informe a data da compra.');
  }
  return { dataCompra, valorCompra };
}

// O bcrypt ignora o que passa de 72 bytes
export function lerSenha(valor: unknown): string {
  const senha = typeof valor === 'string' ? valor : '';
  if (senha.length < 8) throw new ErroValidacao('A senha precisa ter pelo menos 8 caracteres.');
  if (Buffer.byteLength(senha) > 72) throw new ErroValidacao('A senha é longa demais.');
  return senha;
}
