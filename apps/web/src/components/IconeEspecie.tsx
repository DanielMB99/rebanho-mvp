'use client';

// ==========================================
// MAPEAMENTO DE ÍCONES DISPONÍVEIS (EXPANDIDO)
// ==========================================
export const ICONES_DISPONIVEIS = [
  // === ANIMAIS DE FAZENDA TRADICIONAIS ===
  { id: 'boi', label: 'Boi / Vaca', emoji: '🐂' },
  { id: 'porco', label: 'Porco', emoji: '🐖' },
  { id: 'cabra', label: 'Cabra', emoji: '🐐' },
  { id: 'cavalo', label: 'Cavalo', emoji: '🐎' },
  { id: 'ovelha', label: 'Ovelha', emoji: '🐑' },
  { id: 'galinha', label: 'Galinha', emoji: '🐔' },
  { id: 'pato', label: 'Pato', emoji: '🦆' },
  { id: 'coelho', label: 'Coelho', emoji: '🐇' },
  
  // === OUTRAS CRIAÇÕES ===
  { id: 'abelha', label: 'Abelha', emoji: '🐝' },
  { id: 'peixe', label: 'Peixe', emoji: '🐟' },
  { id: 'camarao', label: 'Camarão', emoji: '🦐' },
  { id: 'bicho_seda', label: 'Bicho da Seda', emoji: '🐛' },
  { id: 'avestruz', label: 'Avestruz', emoji: '🦤' },
  { id: 'codorna', label: 'Codorna', emoji: '🐦' },
  
  // === ÍCONES GENÉRICOS ===
  { id: 'pata', label: 'Pata (Genérico)', emoji: '🐾' },
  { id: 'animal', label: 'Animal (Genérico)', emoji: '🐾' },
  { id: 'planta', label: 'Planta (Genérico)', emoji: '🌱' },
  { id: 'fazenda', label: 'Fazenda (Genérico)', emoji: '🏡' },
  
  // === PLANTAS E CULTURAS ===
  { id: 'milho', label: 'Milho', emoji: '🌽' },
  { id: 'soja', label: 'Soja', emoji: '🫘' },
  { id: 'trigo', label: 'Trigo', emoji: '🌾' },
  { id: 'cafe', label: 'Café', emoji: '☕' },
  { id: 'cana', label: 'Cana-de-açúcar', emoji: '🎋' },
  { id: 'algodao', label: 'Algodão', emoji: '☁️' },
];

// ==========================================
// COMPONENTE QUE RENDERIZA O ÍCONE
// ==========================================
export default function IconeEspecie({ 
  icone, 
  nomeEspecie, 
  tamanho = 32 
}: { 
  icone?: string | null;
  nomeEspecie?: string;
  tamanho?: number;
}) {
  // 1. Se veio um ícone do banco, usa ele
  if (icone) {
    const iconeObj = ICONES_DISPONIVEIS.find(i => i.id === icone);
    if (iconeObj) {
      return <span style={{ fontSize: tamanho * 0.8 }}>{iconeObj.emoji}</span>;
    }
  }

  // 2. Fallback: mapeamento automático por nome
  const nome = (nomeEspecie || '').toUpperCase();
  if (nome.includes('BOVINO') || nome.includes('BOI')) return <span style={{ fontSize: tamanho * 0.8 }}>🐂</span>;
  if (nome.includes('SUINO') || nome.includes('PORCO')) return <span style={{ fontSize: tamanho * 0.8 }}>🐖</span>;
  if (nome.includes('CAPRINO') || nome.includes('CABRA')) return <span style={{ fontSize: tamanho * 0.8 }}>🐐</span>;
  if (nome.includes('EQUINO') || nome.includes('CAVALO')) return <span style={{ fontSize: tamanho * 0.8 }}>🐎</span>;
  if (nome.includes('OVINO') || nome.includes('OVELHA')) return <span style={{ fontSize: tamanho * 0.8 }}>🐑</span>;
  if (nome.includes('AVE') || nome.includes('GALINHA')) return <span style={{ fontSize: tamanho * 0.8 }}>🐔</span>;
  if (nome.includes('PEIXE') || nome.includes('PISCICULTURA')) return <span style={{ fontSize: tamanho * 0.8 }}>🐟</span>;
  if (nome.includes('ABELHA') || nome.includes('APICULTURA')) return <span style={{ fontSize: tamanho * 0.8 }}>🐝</span>;

  // 3. Se não encontrou nada, usa a pata genérica
  return <span style={{ fontSize: tamanho * 0.8 }}>🐾</span>;
}