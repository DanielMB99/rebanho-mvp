'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Pencil,
  Trash2,
  MapPin,
  Scale,
  Calendar,
  Tag,
  Layers,
  Dna,
  Home,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import AreaFormatada from '../../../../components/AreaFormatada';
import PesoFormatado from '../../../../components/PesoFormatado';
import ModalEdicaoAnimal from './ModalEdicaoAnimal';
import PainelPesagens from './PainelPesagens';
import PainelColmeia from './PainelColmeia';
import IconeEspecie from '../../../../components/IconeEspecie';
import { API_URL } from '@/utils/api';
import { formatarData } from '@/utils/datas';

// ==========================================
// COMPONENTE
// ==========================================
export default function DetalhesAnimal({
  animal,
  especieNome,
  racas,
  categorias,
  pastos,
  formularioConfig,
}: {
  animal: any;
  especieNome: string;
  racas: any[];
  categorias: any[];
  pastos: any[];
  formularioConfig?: any | null;
}) {
  const router = useRouter();
  const [modalEdicaoAberta, setModalEdicaoAberta] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState('');
  const ehColmeia = animal.registro === 'COLMEIA';
  const ehGrupo = animal.registro === 'GRUPO';
  const cabecas = `${Number(animal.quantidade).toLocaleString('pt-BR')} cabeças`;
  const titulo = ehColmeia ? 'Colmeia' : ehGrupo ? 'Grupo' : 'Animal';

  // Nome do campo no formulário da espécie (ex.: pasto vira "Galpão" nas aves)
  const rotuloDoCampo = (id: string, padrao: string): string =>
    (formularioConfig?.secoes || [])
      .flatMap((secao: any) => secao.campos || [])
      .find((c: any) => c.id === id)?.label || padrao;

  // ==========================================
  // CAMPOS PERSONALIZADOS (dadosExtras)
  // ==========================================
  const camposCustomizados: { id: string; label: string; valor: any }[] = [];

  const config = formularioConfig;
  if (config && Array.isArray(config.secoes) && animal?.dadosExtras) {
    for (const secao of config.secoes) {
      for (const campo of secao.campos || []) {
        if (!campo.id?.startsWith('custom_')) continue;
        const valor = animal.dadosExtras[campo.id];
        if (valor === undefined || valor === null || valor === '') continue;
        camposCustomizados.push({
          id: campo.id,
          label: campo.label || campo.id,
          valor,
        });
      }
    }
  }

  // ==========================================
  // EXCLUIR (soft delete → lixeira)
  // ==========================================
  const handleExcluir = async () => {
    if (!confirm(`Deseja enviar ${ehColmeia ? 'a colmeia' : ehGrupo ? 'o grupo' : 'o animal'} ${animal.identificacao} para a lixeira?`)) return;

    setErro('');
    setExcluindo(true);
    try {
      const res = await fetch(`${API_URL}/api/animais/${animal.id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Erro ao excluir animal.');
      }

      router.push(`/rebanho/${especieNome.toLowerCase()}/lista`);
      router.refresh();
    } catch (error: any) {
      setErro(error.message || 'Erro ao excluir animal.');
    } finally {
      setExcluindo(false);
    }
  };

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================
  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">

      {/* CABEÇALHO */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.push(`/rebanho/${especieNome.toLowerCase()}/lista`)}
          className="text-gray-400 hover:text-gray-800 transition-colors"
          title="Voltar para a lista"
        >
          <ArrowLeft size={26} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-[#1b4332]">
            {titulo} {animal.identificacao}
          </h1>
          <p className="text-sm text-gray-500">
            {ehColmeia ? 'Detalhes da colmeia' : ehGrupo ? 'Detalhes do grupo' : 'Detalhes do animal'} — {especieNome}
          </p>
        </div>
      </div>

      {erro && (
        <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-medium border border-red-200 flex items-center gap-2">
          <AlertCircle size={18} /> {erro}
        </div>
      )}

      {ehColmeia && <PainelColmeia colmeiaId={animal.id} />}

      {/* CARD DE DETALHES */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">

        <div className="bg-gradient-to-r from-[#1b4332] to-[#2d6a4f] p-6 text-white flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
            <IconeEspecie icone={animal.especie?.icone} nomeEspecie={animal.especie?.nome} tamanho={40} />
          </div>
          <div>
            <h2 className="text-2xl font-bold">{ehColmeia || ehGrupo ? titulo : 'Brinco:'} {animal.identificacao}</h2>
            <p className="text-green-100 text-sm">{ehColmeia
                ? animal.raca?.nome || 'ESPÉCIE NÃO INFORMADA'
                : ehGrupo
                  ? [animal.raca?.nome, cabecas].filter(Boolean).join(' · ')
                  : animal.nome || 'SEM NOME'}</p>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">

          {!ehColmeia && (
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
              <p className="text-xs text-gray-500 font-medium uppercase mb-1 flex items-center gap-1">
                <Layers size={14} /> Espécie
              </p>
              <p className="text-sm font-bold text-gray-900">{animal.especie?.nome || '-'}</p>
            </div>
          )}

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
            <p className="text-xs text-gray-500 font-medium uppercase mb-1 flex items-center gap-1">
              <Tag size={14} /> {rotuloDoCampo('racaId', 'Raça')}
            </p>
            <p className="text-sm font-bold text-gray-900">{animal.raca?.nome || '-'}</p>
          </div>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
            <p className="text-xs text-gray-500 font-medium uppercase mb-1">Categoria</p>
            <p className="text-sm font-bold text-gray-900">{animal.categoria?.nome || '-'}</p>
          </div>

          {!ehColmeia && !ehGrupo && (
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
              <p className="text-xs text-gray-500 font-medium uppercase mb-1">Sexo</p>
              <p className="text-sm font-bold text-gray-900">{animal.sexo || '-'}</p>
            </div>
          )}

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
            <p className="text-xs text-gray-500 font-medium uppercase mb-1 flex items-center gap-1">
              <Scale size={14} /> {ehGrupo ? 'Peso médio por cabeça' : 'Peso'}
            </p>
            <p className="text-sm font-bold text-gray-900">
              <PesoFormatado pesoKg={animal.peso} />
            </p>
          </div>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
            <p className="text-xs text-gray-500 font-medium uppercase mb-1 flex items-center gap-1">
              <MapPin size={14} /> {rotuloDoCampo('pastoId', 'Pasto Atual')}
            </p>
            <p className="text-sm font-bold text-[#1b4332]">
              {animal.pasto?.nome || formularioConfig?.rotuloSemPasto || 'SEM PASTO'}
              {animal.pasto?.hectares ? (
                <span className="text-gray-500 font-normal">
                  {' '}(<AreaFormatada areaHa={animal.pasto.hectares} />)
                </span>
              ) : null}
            </p>
          </div>

          {!ehColmeia && (
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
              <p className="text-xs text-gray-500 font-medium uppercase mb-1 flex items-center gap-1">
                <Calendar size={14} /> Nascimento
              </p>
              <p className="text-sm font-bold text-gray-900">{formatarData(animal.dataNascimento)}</p>
            </div>
          )}

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
            <p className="text-xs text-gray-500 font-medium uppercase mb-1">Situação</p>
            <span
              className={`inline-block px-2 py-1 rounded-full text-xs font-bold ${
                animal.situacao === 'SAUDÁVEL'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-yellow-100 text-yellow-800'
              }`}
            >
              {animal.situacao || '-'}
            </span>
          </div>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
            <p className="text-xs text-gray-500 font-medium uppercase mb-1 flex items-center gap-1">
              <Home size={14} /> Origem
            </p>
            <p className="text-sm font-bold text-gray-900">
              {animal.origem || '-'}
              {animal.origemVendedor ? ` — ${animal.origemVendedor}` : ''}
            </p>
          </div>

          {!ehColmeia && !ehGrupo && (
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
              <p className="text-xs text-gray-500 font-medium uppercase mb-1 flex items-center gap-1">
                <Dna size={14} /> Genealogia
              </p>
              <p className="text-sm font-bold text-gray-900">
                Pai: {animal.paiBrinco || '-'} · Mãe: {animal.maeBrinco || '-'}
              </p>
            </div>
          )}

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
            <p className="text-xs text-gray-500 font-medium uppercase mb-1">Registro</p>
            <p className="text-sm font-bold text-gray-900">
              {ehColmeia ? 'Colmeia' : animal.registro === 'GRUPO' ? `Grupo de ${cabecas}` : 'Animal identificado'}
            </p>
          </div>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
            <p className="text-xs text-gray-500 font-medium uppercase mb-1">Lote / Ciclo</p>
            <p className="text-sm font-bold text-gray-900">
              {animal.lote?.nome || 'Sem lote'} · {animal.ciclo?.nome || 'Sem ciclo'}
            </p>
          </div>

          {animal.valorCompra !== null && (
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
              <p className="text-xs text-gray-500 font-medium uppercase mb-1">Compra</p>
              <p className="text-sm font-bold text-gray-900">
                {Number(animal.valorCompra).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                {' em '}{formatarData(animal.dataCompra)}
              </p>
            </div>
          )}

          {/* CAMPOS PERSONALIZADOS (dadosExtras) */}
          {camposCustomizados.length > 0 && (
            <>
              <div className="col-span-1 md:col-span-2 mt-2 pt-4 border-t">
                <p className="text-xs font-bold text-[#1b4332] uppercase tracking-wider mb-2">
                  Campos Personalizados
                </p>
              </div>
              {camposCustomizados.map((c) => (
                <div
                  key={c.id}
                  className="bg-gray-50 p-4 rounded-xl border border-gray-200"
                >
                  <p className="text-xs text-gray-500 font-medium uppercase mb-1">
                    {c.label}
                  </p>
                  <p className="text-sm font-bold text-gray-900">
                    {typeof c.valor === 'boolean'
                      ? c.valor
                        ? 'SIM'
                        : 'NÃO'
                      : Array.isArray(c.valor)
                        ? c.valor.join(', ')
                        : String(c.valor)}
                  </p>
                </div>
              ))}
            </>
          )}

        </div>

        <div className="p-4 border-t border-gray-200 flex justify-end gap-3 bg-gray-50">
          <button
            onClick={handleExcluir}
            disabled={excluindo}
            className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <Trash2 size={16} /> {excluindo ? 'Excluindo...' : 'Excluir'}
          </button>
          <button
            onClick={() => setModalEdicaoAberta(true)}
            className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-6 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
          >
            <Pencil size={16} /> Editar
          </button>
        </div>

      </div>

      <PainelPesagens animal={animal} />

      {modalEdicaoAberta && (
        <ModalEdicaoAnimal
          animal={animal}
          especieNome={especieNome}
          especieId={especieNome}
          racas={racas}
          categorias={categorias}
          pastos={pastos}
          formularioConfig={formularioConfig}
          onFechar={() => setModalEdicaoAberta(false)}
          onSalvo={() => {
            setModalEdicaoAberta(false);
            router.refresh();
          }}
        />
      )}

    </div>
  );
}