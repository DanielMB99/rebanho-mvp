'use client';

import { useRouter } from 'next/navigation';
import { API_URL } from '@/utils/api';

export default function BotaoExcluir({ id, tipo, nome }: { id: string, tipo: string, nome: string }) {
  const router = useRouter();

  const handleExcluir = async () => {
    // Confirmação para evitar exclusões acidentais
    if (!confirm(`Tem certeza que deseja mover "${nome}" para a lixeira?`)) return;
    
    // Chama a rota DELETE da API
    const res = await fetch(`${API_URL}/api/${tipo}/${id}`, { 
      method: 'DELETE' 
    });

    if (res.ok) {
      // Atualiza a página para o item sumir da lista
      router.refresh();
    } else {
      const data = await res.json();
      alert(data.error || 'Erro ao excluir.');
    }
  };

  return (
    <button onClick={handleExcluir} className="text-red-600 hover:text-red-800 font-bold text-xs transition-colors">
      Excluir
    </button>
  );
}