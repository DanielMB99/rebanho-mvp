'use client';

// ==========================================
// HISTÓRICO DE SANIDADE DO ANIMAL
// Busca as aplicações sanitárias vinculadas ao animal (diretas ou rateadas).
// - modo resumo (modal): mostra as últimas `limite` aplicações e um link
//   para abrir a página completa do animal.
// - modo completo (página): mostra todas as aplicações.
// Permite desfazer uma aplicação (devolve ao estoque e cancela a despesa).
// ==========================================
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { pedir } from '@/utils/api';
import { formatarData } from '@/utils/datas';
import { emCarencia, hojeISO, proximaAtrasada } from './helpers';
import type { Aplicacao } from './tipos';

// VISUAL: classe base dos selos (pílula, fonte pequena, negrito, sem quebra)
const selo = 'inline-block px-2 py-1 rounded-full text-xs font-bold whitespace-nowrap';

type Props = {
  animalId: string;
  // Quando informado, exibe o link "Ver histórico completo" apontando para esta URL
  linkCompleto?: string;
  // Limite de itens exibidos (modo resumo do modal). Sem limite = tudo.
  limite?: number;
  // Callback opcional quando o usuário desfaz uma aplicação
  onDesfeito?: () => void;
};

export default function HistoricoSanidadeAnimal({
  animalId,
  linkCompleto,
  limite,
  onDesfeito,
}: Props) {
  const [aplicacoes, setAplicacoes] = useState<Aplicacao[] | null>(null);
  const [erro, setErro] = useState('');

  const carregar = () => {
    pedir(`sanidade?animalId=${encodeURIComponent(animalId)}`)
      .then(setAplicacoes)
      .catch((e) => setErro(e.message));
  };

  useEffect(() => {
    carregar();
  }, [animalId]);

  if (erro) return <p role="alert" className="text-sm text-red-700">{erro}</p>;
  if (!aplicacoes) return <p className="text-sm text-gray-500">Carregando histórico...</p>;

  const hoje = hojeISO();
  const total = aplicacoes.length;
  const exibidas = limite && limite > 0 ? aplicacoes.slice(0, limite) : aplicacoes;
  const ocultas = total - exibidas.length;

  // Desfaz a aplicação (confirma, chama DELETE e recarrega)
  const desfazer = async (id: string) => {
    if (!confirm('Desfazer esta aplicação? O estoque será devolvido e a despesa cancelada.')) return;
    try {
      await pedir(`sanidade/${id}`, 'DELETE');
      carregar();
      onDesfeito?.();
    } catch (e: any) {
      alert(e.message || 'Erro ao desfazer.');
    }
  };

  return (
    // VISUAL: card branco arredondado, sombra suave, borda cinza claro
    <section className="bg-white rounded-2xl shadow-sm border border-gray-100">
      {/* VISUAL: cabeçalho da seção (padding, borda inferior, título + contagem) */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-gray-800">Histórico sanitário</h2>
        <span className="text-xs text-gray-500">{total} aplicação(ões)</span>
      </div>

      {total === 0 ? (
        // VISUAL: estado vazio (padding grande, centralizado, cinza médio)
        <p className="p-8 text-center text-sm text-gray-500">
          Nenhuma aplicação sanitária registrada para este animal.
        </p>
      ) : (
        // VISUAL: container com rolagem horizontal quando a tabela é larga
        <div className="overflow-x-auto">
          {/* VISUAL: tabela 100% da largura, texto à esquerda, fonte pequena */}
          <table className="w-full text-left text-sm">
            {/* VISUAL: cabeçalho com fundo cinza claro e texto cinza escuro */}
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="p-3 font-semibold">Data</th>
                <th className="p-3 font-semibold">Insumo</th>
                <th className="p-3 font-semibold">Origem</th>
                <th className="p-3 font-semibold">Dose / via</th>
                <th className="p-3 font-semibold">Lote</th>
                <th className="p-3 font-semibold">Carência</th>
                <th className="p-3 font-semibold">Próxima dose</th>
                <th className="p-3 font-semibold">Observação</th>
                <th className="p-3 font-semibold">Ações</th>
              </tr>
            </thead>
            {/* VISUAL: corpo com linhas separadas por divisórias cinza claro */}
            <tbody className="divide-y divide-gray-200 text-gray-800">
              {exibidas.map((a) => (
                <tr key={a.id}>
                  <td className="p-3 whitespace-nowrap">{formatarData(a.data)}</td>
                  <td className="p-3">{a.insumo?.nome || '-'}</td>
                  {/* VISUAL: origem da aplicação (animal direto ou lote/pasto/etc.) */}
                  <td className="p-3">{a.destinoLabel || a.destinoTipo}</td>
                  <td className="p-3">
                    {[a.dose, a.via].filter(Boolean).join(' · ') || '-'}
                  </td>
                  <td className="p-3">{a.loteProduto || '-'}</td>
                  <td className="p-3">
                    {a.carenciaDias ? (
                      // VISUAL: selo amarelo se em carência, verde se liberado
                      <span
                        className={`${selo} ${
                          emCarencia(a, hoje)
                            ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                            : 'bg-green-100 text-green-800 border border-green-200'
                        }`}
                      >
                        {emCarencia(a, hoje)
                          ? `Em carência (${a.carenciaDias}d)`
                          : 'Liberado'}
                      </span>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    {a.proximaDose ? (
                      // VISUAL: data em vermelho e negrito se atrasada
                      <span
                        className={
                          proximaAtrasada(a, hoje)
                            ? 'text-red-700 font-semibold'
                            : ''
                        }
                      >
                        {formatarData(a.proximaDose)}
                      </span>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td className="p-3">{a.observacao || '-'}</td>
                  <td className="p-3">
                    {/* VISUAL: botão desfazer (texto vermelho, fonte pequena, negrito) */}
                    <button
                      onClick={() => desfazer(a.id)}
                      className="text-red-600 hover:text-red-800 text-xs font-bold transition-colors"
                      title="Desfazer e devolver ao estoque"
                    >
                      Desfazer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* RODAPÉ DO RESUMO (apenas no modal, quando há link e itens ocultos) */}
      {linkCompleto && (ocultas > 0 || total > 0) && (
        <div className="p-3 border-t border-gray-200 flex items-center justify-between gap-3 bg-gray-50 rounded-b-2xl">
          <span className="text-xs text-gray-500">
            {ocultas > 0
              ? `Mostrando ${exibidas.length} de ${total}.`
              : `Total de ${total} aplicação(ões).`}
          </span>
          {/* VISUAL: link verde da marca, negrito, hover verde médio */}
          <Link
            href={linkCompleto}
            className="text-sm font-bold text-[#1b4332] hover:text-[#2d6a4f] transition-colors"
          >
            Ver histórico completo →
          </Link>
        </div>
      )}
    </section>
  );
}