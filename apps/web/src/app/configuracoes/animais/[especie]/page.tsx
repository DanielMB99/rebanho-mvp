'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, CheckCircle } from 'lucide-react';

import AbaRacas from './AbaRacas';
import AbaCategorias from './AbaCategorias';
import AbaFormulario from './AbaFormulario';
import AbaUnidades from './AbaUnidades';
import {
  ROTULOS_SEM_PASTO_PADRAO,
  extrairCamposVisiveis,
  getEspecieIcon,
} from './formularioHelpers';
import { API_URL } from '@/utils/api';


// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================
export default function ConfiguracoesEspecie() {
  const params = useParams();
  const especie = (params.especie as string).toUpperCase();

  const [abaAtiva, setAbaAtiva] = useState<'racas' | 'categorias' | 'formulario' | 'unidades'>('racas');
  const [racas, setRacas] = useState<any[]>([]);
  const [categorias, setCategorias] = useState<any[]>([]);
  const [camposSelecionados, setCamposSelecionados] = useState<string[]>([]);
  const [formularioConfig, setFormularioConfig] = useState<any | null>(null);
  const [rotuloSemPasto, setRotuloSemPasto] = useState<string>(
    ROTULOS_SEM_PASTO_PADRAO[especie] || 'SEM PASTO'
  );
  const [mensagem, setMensagem] = useState({ texto: '', tipo: '' });

  // ==========================================
  // CARREGAMENTO DE DADOS
  // ==========================================
  const carregarDados = async () => {
    // Raças
    const resRacas = await fetch(`${API_URL}/api/racas`);
    if (resRacas.ok) {
      setRacas((await resRacas.json()).filter((r: any) => r.especieId === especie));
    }

    // Categorias
    const resCats = await fetch(`${API_URL}/api/categorias`);
    if (resCats.ok) {
      setCategorias((await resCats.json()).filter((c: any) => c.especieId === especie));
    }

    // Espécie (config do formulário)
    const resEspecies = await fetch(`${API_URL}/api/especies`);
    if (resEspecies.ok) {
      const todas = await resEspecies.json();
      const obj = todas.find((e: any) => e.id === especie);
      const config = obj?.formularioConfig || null;

      setFormularioConfig(config);

      // Campos visíveis
      setCamposSelecionados(extrairCamposVisiveis(config));

      // Rótulo de "sem pasto"
      const rotuloSalvo = config?.rotuloSemPasto;
      setRotuloSemPasto(
        rotuloSalvo && String(rotuloSalvo).trim().length > 0
          ? String(rotuloSalvo)
          : ROTULOS_SEM_PASTO_PADRAO[especie] || 'SEM PASTO'
      );
    }
  };

  useEffect(() => {
    carregarDados();
  }, [especie]);

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================
  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">

      {/* CABEÇALHO */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-center gap-4">
        <Link href="/configuracoes/animais" className="text-gray-400 hover:text-gray-800 transition-colors">
          <ArrowLeft size={28} />
        </Link>
        <div className="text-5xl">{getEspecieIcon(especie)}</div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Configurações de {especie}S</h1>
          <p className="text-sm text-gray-500">
            Gerencie as Raças, Categorias e o Formulário de cadastro.
          </p>
        </div>
      </div>

      {/* MENSAGEM */}
      {mensagem.texto && (
        <div
          className={`p-4 rounded-lg text-sm font-medium flex items-center gap-2 ${
            mensagem.tipo === 'sucesso'
              ? 'bg-green-50 text-green-800 border border-green-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          <CheckCircle size={18} /> {mensagem.texto}
        </div>
      )}

      {/* ABAS */}
      <div className="flex space-x-2 bg-gray-100 p-1 rounded-lg w-fit">
        {['racas', 'categorias', 'formulario', 'unidades'].map((aba) => (
          <button
            key={aba}
            onClick={() => {
              setAbaAtiva(aba as any);
              setMensagem({ texto: '', tipo: '' });
            }}
            className={`px-6 py-2 text-sm font-bold rounded-md transition-all ${
              abaAtiva === aba
                ? 'bg-white text-[#1b4332] shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {aba === 'racas' ? 'Raças' : aba === 'categorias' ? 'Categorias' : aba === 'formulario' ? 'Formulário' : 'Unidades'}
          </button>
        ))}
      </div>

      {/* CONTEÚDO */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 min-h-[400px]">

        {abaAtiva === 'racas' && (
          <AbaRacas
            especie={especie}
            racas={racas}
            recarregar={carregarDados}
            onMensagem={(texto, tipo) => setMensagem({ texto, tipo })}
          />
        )}


        {abaAtiva === 'categorias' && (
          <AbaCategorias
            especie={especie}
            categorias={categorias}
            recarregar={carregarDados}
            onMensagem={(texto, tipo) => setMensagem({ texto, tipo })}
          />
        )}

        {abaAtiva === 'formulario' && (
          <AbaFormulario
            especie={especie}
            camposSelecionados={camposSelecionados}
            setCamposSelecionados={setCamposSelecionados}
            rotuloSemPasto={rotuloSemPasto}
            setRotuloSemPasto={setRotuloSemPasto}
            formularioConfigAtual={formularioConfig}
            onSalvarConfig={(cfg) => setFormularioConfig(cfg)}
            onMensagem={(texto, tipo) => setMensagem({ texto, tipo })}
          />
        )}

        {abaAtiva === 'unidades' && (
          <AbaUnidades
            especie={especie}
             onMensagem={(texto, tipo) => setMensagem({ texto, tipo })}
          />
        )}

      </div>
    </div>
  );
}