'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Weight, Ruler, Save } from 'lucide-react';
import { useUnidades } from '../../../contexts/UnidadesContext';

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================
export default function ConfiguracoesUnidades() {
  const { unidadePeso, unidadeArea, setUnidadePeso, setUnidadeArea } = useUnidades();

  const [pesoLocal, setPesoLocal] = useState(unidadePeso);
  const [areaLocal, setAreaLocal] = useState(unidadeArea);
  const [salvo, setSalvo] = useState(false);

  const handleSalvar = () => {
    setUnidadePeso(pesoLocal);
    setUnidadeArea(areaLocal);
    setSalvo(true);
    setTimeout(() => setSalvo(false), 3000);
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      
      {/* CABEÇALHO */}
      <div className="flex items-center gap-4">
        <Link href="/configuracoes" className="text-gray-500 hover:text-gray-800">
          <ArrowLeft size={24} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Unidades de Medida</h1>
          <p className="text-sm text-gray-500">Configure como o peso e a área são exibidos no sistema.</p>
        </div>
      </div>

      {salvo && (
        <div className="bg-green-100 text-green-800 p-3 rounded-lg text-sm font-medium border border-green-200">
          ✅ Configurações salvas com sucesso!
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* PAINEL DE PESO */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center gap-2 mb-4 border-b pb-2">
            <Weight className="text-[#1b4332]" size={24} />
            <h2 className="text-lg font-semibold text-gray-800">Peso</h2>
          </div>
          <div className="space-y-3">
            <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input 
                type="radio" 
                name="peso" 
                value="KG" 
                checked={pesoLocal === 'KG'} 
                onChange={() => setPesoLocal('KG')}
                className="w-4 h-4 text-[#1b4332]"
              />
              <div>
                <p className="font-medium text-gray-800">Quilogramas (kg)</p>
                <p className="text-xs text-gray-500">Ex: 450 kg</p>
              </div>
            </label>
            <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input 
                type="radio" 
                name="peso" 
                value="ARROBA" 
                checked={pesoLocal === 'ARROBA'} 
                onChange={() => setPesoLocal('ARROBA')}
                className="w-4 h-4 text-[#1b4332]"
              />
              <div>
                <p className="font-medium text-gray-800">Arrobas (@)</p>
                <p className="text-xs text-gray-500">Ex: 30,00 @ (1@ = 15kg)</p>
              </div>
            </label>
          </div>
        </div>

        {/* PAINEL DE ÁREA */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center gap-2 mb-4 border-b pb-2">
            <Ruler className="text-[#1b4332]" size={24} />
            <h2 className="text-lg font-semibold text-gray-800">Área</h2>
          </div>
          <div className="space-y-3">
            <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input 
                type="radio" 
                name="area" 
                value="HECTARE" 
                checked={areaLocal === 'HECTARE'} 
                onChange={() => setAreaLocal('HECTARE')}
                className="w-4 h-4 text-[#1b4332]"
              />
              <div>
                <p className="font-medium text-gray-800">Hectares (ha)</p>
                <p className="text-xs text-gray-500">Ex: 15.5 ha</p>
              </div>
            </label>
            <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input 
                type="radio" 
                name="area" 
                value="KM2" 
                checked={areaLocal === 'KM2'} 
                onChange={() => setAreaLocal('KM2')}
                className="w-4 h-4 text-[#1b4332]"
              />
              <div>
                <p className="font-medium text-gray-800">Quilômetros quadrados (km²)</p>
                <p className="text-xs text-gray-500">Ex: 0.155 km²</p>
              </div>
            </label>
            <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input 
                type="radio" 
                name="area" 
                value="M2" 
                checked={areaLocal === 'M2'} 
                onChange={() => setAreaLocal('M2')}
                className="w-4 h-4 text-[#1b4332]"
              />
              <div>
                <p className="font-medium text-gray-800">Metros quadrados (m²)</p>
                <p className="text-xs text-gray-500">Ex: 155.000 m²</p>
              </div>
            </label>
          </div>
        </div>

      </div>

      <div className="flex justify-end pt-4">
        <button 
          onClick={handleSalvar}
          className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
        >
          <Save size={16} /> Salvar Configurações
        </button>
      </div>

    </div>
  );
}