'use client';

// ==========================================
// RESUMO DE GENEALOGIA DO ANIMAL
// Mostra pai e mãe (buscados por brinco) e um link para a árvore completa
// na aba Genealogia. Reutilizável: aparece na página e no modal.
// ==========================================
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Dna, ArrowRight } from 'lucide-react';
import { pedir } from '@/utils/api';

type Ancestral = {
  id: string;
  identificacao: string;
  nome: string | null;
  raca: string | null;
  categoria: string | null;
} | null;

export default function GenealogiaResumo({
  animalId,
  brinco,
  especie,
  onFechar,
}: {
  animalId: string;
  brinco: string;
  especie: string;
  onFechar?: () => void;
}) {
  const [pai, setPai] = useState<Ancestral>(null);
  const [mae, setMae] = useState<Ancestral>(null);
  const [avisos, setAvisos] = useState<{ paiNaoEncontrado: boolean; maeNaoEncontrada: boolean } | null>(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    pedir(`genealogia/${encodeURIComponent(brinco)}`)
      .then((d) => {
        setPai(d.pai ?? null);
        setMae(d.mae ?? null);
        setAvisos(d.avisos ?? null);
      })
      .catch((e) => setErro(e.message));
  }, [brinco]);

  const urlArvore = `/rebanho/${especie.toLowerCase()}/genealogia?brinco=${encodeURIComponent(brinco)}`;

  return (
    <section className="bg-white rounded-2xl shadow-sm border border-gray-100">
      <div className="p-4 border-b border-gray-200 flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
          <Dna size={16} /> Genealogia
        </h2>
        <Link
          href={urlArvore}
          onClick={onFechar}
          className="text-xs font-bold text-[#1b4332] hover:text-[#2d6a4f] flex items-center gap-1"
        >
          Ver árvore <ArrowRight size={12} />
        </Link>
      </div>

      {erro ? (
        <p className="p-4 text-sm text-red-700">{erro}</p>
      ) : (
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm">
            <p className="text-[10px] text-gray-600 font-bold uppercase mb-1">Pai</p>
            {pai ? (
              <>
                <p className="text-sm font-bold text-gray-900">
                  {pai.identificacao}{pai.nome ? ` — ${pai.nome}` : ''}
                </p>
                <p className="text-xs text-gray-500">
                  {[pai.raca, pai.categoria].filter(Boolean).join(' · ') || '-'}
                </p>
              </>
            ) : (
              <p className="text-xs text-gray-400 italic">
                {avisos?.paiNaoEncontrado ? 'Brinco informado não encontrado' : 'Não informado'}
              </p>
            )}
          </div>

          <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm">
            <p className="text-[10px] text-gray-600 font-bold uppercase mb-1">Mãe</p>
            {mae ? (
              <>
                <p className="text-sm font-bold text-gray-900">
                  {mae.identificacao}{mae.nome ? ` — ${mae.nome}` : ''}
                </p>
                <p className="text-xs text-gray-500">
                  {[mae.raca, mae.categoria].filter(Boolean).join(' · ') || '-'}
                </p>
              </>
            ) : (
              <p className="text-xs text-gray-400 italic">
                {avisos?.maeNaoEncontrada ? 'Brinco informado não encontrado' : 'Não informado'}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}