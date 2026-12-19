'use client';

// ==========================================
// SANIDADE DAS ABELHAS: estado da rainha e da colônia de cada colmeia
// Cards de resumo no padrão visual da tela de Estatísticas do rebanho
// (borda lateral colorida, ícone em círculo suave, rótulo cinza, valor grande).
// ==========================================
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Hexagon, Crown, AlertTriangle, CalendarClock } from 'lucide-react';
import { pedir } from '@/utils/api';
import { formatarData } from '@/utils/datas';
import { ESTADO_RAINHA, FORCA, SAUDE_COLMEIA, corDoEstado, tempoDesde } from '@/utils/colmeias';

// VISUAL: classe base dos selos (pílula, fonte pequena, negrito, sem quebra)
const selo = 'inline-block px-2 py-1 rounded-full text-xs font-bold whitespace-nowrap';

export default function SaudeColmeias({ especie }: { especie: string }) {
  const [colmeias, setColmeias] = useState<any[] | null>(null);
  const [soAlertas, setSoAlertas] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    pedir(`colmeias?especie=${encodeURIComponent(especie)}`)
      .then((lista) => setColmeias(lista.filter((c: any) => c.status !== 'INATIVO')))
      .catch((e) => setErro(e.message));
  }, [especie]);

  if (erro) return <p role="alert" className="p-6 text-sm text-red-700">{erro}</p>;
  if (!colmeias) return <p className="p-6 text-sm text-gray-500">Carregando...</p>;

  const comAlerta = colmeias.filter((c) => c.alertas.length > 0);
  const semRainha = colmeias.filter((c) =>
    ['SEM_RAINHA', 'NAO_ENCONTRADA'].includes(c.estadoRainha)
  );
  const doentes = colmeias.filter((c) => c.ultimaRevisao?.saudeColmeia === 'DOENTE');
  const atrasadas = colmeias.filter(
    (c) => c.alertas.includes('Revisão atrasada') || c.alertas.includes('Nunca revisada')
  );

  // ==========================================
  // CARDS DE RESUMO NO PADRÃO DE ESTATÍSTICAS
  // ==========================================
  const resumo = [
    {
      nome: 'Colmeias ativas',
      valor: colmeias.length,
      descricao: 'Total monitorado',
      icone: Hexagon,
      corBorda: 'border-l-blue-500',
      corIconeBg: 'bg-blue-50',
      corIcone: 'text-blue-600',
    },
    {
      nome: 'Sem rainha ou não encontrada',
      valor: semRainha.length,
      descricao: 'Precisam de rainha',
      icone: Crown,
      corBorda: 'border-l-orange-500',
      corIconeBg: 'bg-orange-50',
      corIcone: 'text-orange-600',
    },
    {
      nome: 'Doentes',
      valor: doentes.length,
      descricao: 'Colônias com doença',
      icone: AlertTriangle,
      corBorda: 'border-l-red-500',
      corIconeBg: 'bg-red-50',
      corIcone: 'text-red-600',
    },
    {
      nome: 'Sem revisão em dia',
      valor: atrasadas.length,
      descricao: 'Revisão atrasada ou ausente',
      icone: CalendarClock,
      corBorda: 'border-l-green-500',
      corIconeBg: 'bg-green-50',
      corIcone: 'text-green-600',
    },
  ];

  const lista = soAlertas ? comAlerta : colmeias;

  return (
    // VISUAL: espaçamento interno e espaço entre blocos (p-6 space-y-6)
    <div className="p-6 space-y-6">

      {/* ==========================================
          CARDS DE RESUMO (padrão Estatísticas)
          ========================================== */}
      {/* VISUAL: grade responsiva (1 col em mobile, 2 em tablet, 4 em desktop) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {resumo.map((r) => {
          const Icone = r.icone;
          return (
            // VISUAL: card branco arredondado, sombra suave, borda lateral colorida à esquerda
            <div
              key={r.nome}
              className={`bg-white p-4 rounded-2xl shadow-sm border border-gray-100 border-l-4 ${r.corBorda} flex items-center gap-3`}
            >
              {/* VISUAL: círculo do ícone (40x40, fundo suave, ícone colorido) */}
              <div className={`w-10 h-10 rounded-full ${r.corIconeBg} flex items-center justify-center shrink-0`}>
                <Icone size={20} className={r.corIcone} />
              </div>

              <div className="min-w-0">
                {/* VISUAL: rótulo (pequeno, cinza médio) */}
                <p className="text-xs text-gray-600 font-medium truncate">{r.nome}</p>
                {/* VISUAL: valor (grande, negrito, cinza escuro) */}
                <p className="text-2xl font-bold text-gray-900 leading-tight">{r.valor}</p>
                {/* VISUAL: descrição (10px, cinza claro) */}
                <p className="text-[10px] text-gray-500 truncate">{r.descricao}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* ==========================================
          TABELA DE SAÚDE DAS COLMEIAS
          ========================================== */}
      {/* VISUAL: card branco arredondado, sombra suave, borda cinza claro */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100">
        {/* VISUAL: cabeçalho da seção (padding, borda inferior, flex entre título e filtro) */}
        <div className="p-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-gray-800">Saúde das colmeias</h2>
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={soAlertas}
              onChange={(e) => setSoAlertas(e.target.checked)}
              className="w-4 h-4"
            />
            Só as que precisam de atenção ({comAlerta.length})
          </label>
        </div>

        {lista.length === 0 ? (
          // VISUAL: estado vazio (padding grande, centralizado, cinza médio)
          <p className="p-8 text-center text-sm text-gray-500">
            {soAlertas ? 'Nenhuma colmeia precisa de atenção.' : 'Nenhuma colmeia cadastrada.'}
          </p>
        ) : (
          // VISUAL: container com rolagem horizontal quando a tabela é larga
          <div className="overflow-x-auto">
            {/* VISUAL: tabela 100% da largura, texto à esquerda, fonte pequena */}
            <table className="w-full text-left text-sm">
              {/* VISUAL: cabeçalho com fundo cinza claro e texto cinza escuro */}
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="p-3 font-semibold">Colmeia</th>
                  <th className="p-3 font-semibold">Espécie de abelha</th>
                  <th className="p-3 font-semibold">Rainha</th>
                  <th className="p-3 font-semibold">Na colmeia há</th>
                  <th className="p-3 font-semibold">Colônia</th>
                  <th className="p-3 font-semibold">Força</th>
                  <th className="p-3 font-semibold">Última revisão</th>
                  <th className="p-3 font-semibold">Próxima</th>
                  <th className="p-3 font-semibold">Atenção</th>
                </tr>
              </thead>
              {/* VISUAL: corpo com linhas separadas por divisórias cinza claro */}
              <tbody className="divide-y divide-gray-200 text-gray-800">
                {lista.map((c) => (
                  <tr key={c.id}>
                    <td className="p-3">
                      {/* VISUAL: link da colmeia em verde da marca, negrito, sublinhado */}
                      <Link
                        href={`/rebanho/${especie.toLowerCase()}/${c.id}`}
                        className="font-bold text-[#1b4332] underline"
                      >
                        {c.identificacao}
                      </Link>
                    </td>
                    <td className="p-3">{c.raca?.nome || '-'}</td>
                    <td className="p-3">
                      {/* VISUAL: selo de estado da rainha (cor conforme o estado) */}
                      <span className={`${selo} ${corDoEstado(c.estadoRainha)}`}>
                        {ESTADO_RAINHA[c.estadoRainha]}
                      </span>
                    </td>
                    <td className="p-3 whitespace-nowrap">{tempoDesde(c.rainha?.inicio)}</td>
                    <td className="p-3">
                      {/* VISUAL: selo de saúde da colônia (cor conforme o estado) */}
                      <span className={`${selo} ${corDoEstado(c.ultimaRevisao?.saudeColmeia)}`}>
                        {c.ultimaRevisao ? SAUDE_COLMEIA[c.ultimaRevisao.saudeColmeia] : 'Não avaliada'}
                      </span>
                    </td>
                    <td className="p-3">{c.ultimaRevisao ? FORCA[c.ultimaRevisao.forca] : '-'}</td>
                    <td className="p-3 whitespace-nowrap">{formatarData(c.ultimaRevisao?.data)}</td>
                    <td className="p-3 whitespace-nowrap">{formatarData(c.ultimaRevisao?.proximaRevisao)}</td>
                    <td className="p-3 min-w-48">{c.alertas.join(', ') || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}