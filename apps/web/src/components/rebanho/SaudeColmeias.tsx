'use client';

// ==========================================
// SANIDADE DAS ABELHAS: estado da rainha e da colônia de cada colmeia
// ==========================================
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { pedir } from '@/utils/api';
import { formatarData } from '@/utils/datas';
import { ESTADO_RAINHA, FORCA, SAUDE_COLMEIA, corDoEstado, tempoDesde } from '@/utils/colmeias';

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
  const semRainha = colmeias.filter((c) => ['SEM_RAINHA', 'NAO_ENCONTRADA'].includes(c.estadoRainha));
  const doentes = colmeias.filter((c) => c.ultimaRevisao?.saudeColmeia === 'DOENTE');
  const atrasadas = colmeias.filter(
    (c) => c.alertas.includes('Revisão atrasada') || c.alertas.includes('Nunca revisada')
  );
  const resumo = [
    { nome: 'Colmeias ativas', total: colmeias.length },
    { nome: 'Sem rainha ou não encontrada', total: semRainha.length },
    { nome: 'Doentes', total: doentes.length },
    { nome: 'Sem revisão em dia', total: atrasadas.length },
  ];
  const lista = soAlertas ? comAlerta : colmeias;

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {resumo.map((r) => (
          <div key={r.nome} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <p className="text-sm text-gray-500 font-medium">{r.nome}</p>
            <p className="text-2xl font-bold text-gray-800">{r.total}</p>
          </div>
        ))}
      </div>

      <section className="bg-white rounded-lg shadow-sm border border-gray-200">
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
          <p className="p-8 text-center text-sm text-gray-500">
            {soAlertas ? 'Nenhuma colmeia precisa de atenção.' : 'Nenhuma colmeia cadastrada.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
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
              <tbody className="divide-y divide-gray-200 text-gray-800">
                {lista.map((c) => (
                  <tr key={c.id}>
                    <td className="p-3">
                      <Link
                        href={`/rebanho/${especie.toLowerCase()}/${c.id}`}
                        className="font-bold text-[#1b4332] underline"
                      >
                        {c.identificacao}
                      </Link>
                    </td>
                    <td className="p-3">{c.raca?.nome || '-'}</td>
                    <td className="p-3">
                      <span className={`${selo} ${corDoEstado(c.estadoRainha)}`}>
                        {ESTADO_RAINHA[c.estadoRainha]}
                      </span>
                    </td>
                    <td className="p-3 whitespace-nowrap">{tempoDesde(c.rainha?.inicio)}</td>
                    <td className="p-3">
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
