'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { API_URL } from '@/utils/api';

// ==========================================
// TIPOS
// ==========================================
type FormularioEdicaoProps = {
  animal: any;
  especieNome: string;
  especieId: string;
  racas: any[];
  categorias: any[];
  pastos: any[];
};

// ==========================================
// HELPERS
// ==========================================
// Converte "2024-01-01T00:00:00.000Z" -> "2024-01-01" (input type="date")
function paraDataInput(valor: string | null | undefined): string {
  if (!valor) return '';
  try {
    return new Date(valor).toISOString().split('T')[0];
  } catch {
    return '';
  }
}

// ==========================================
// COMPONENTE
// ==========================================
export default function FormularioEdicao({
  animal,
  especieNome,
  especieId,
  racas,
  categorias,
  pastos,
}: FormularioEdicaoProps) {
  const router = useRouter();

  const [formData, setFormData] = useState({
    identificacao: animal.identificacao || '',
    nome: animal.nome || '',
    racaId: animal.racaId || '',
    categoriaId: animal.categoriaId || '',
    sexo: animal.sexo || 'MACHO',
    peso: animal.peso ?? '',
    dataUltimaPesagem: paraDataInput(animal.dataUltimaPesagem),
    dataNascimento: paraDataInput(animal.dataNascimento),
    origem: animal.origem || 'NASCIDO NA FAZENDA',
    origemVendedor: animal.origemVendedor || '',
    sisbov: animal.sisbov || '',
    paiBrinco: animal.paiBrinco || '',
    maeBrinco: animal.maeBrinco || '',
    pastoId: animal.pastoId || '',
    situacao: animal.situacao || 'SAUDÁVEL',
  });

  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setSalvando(true);

    try {
      const payload = {
        ...formData,
        racaId: formData.racaId || null,
        categoriaId: formData.categoriaId || null,
        pastoId: formData.pastoId || null,
        especieId,
      };

      const res = await fetch(`${API_URL}/api/animais/${animal.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        router.push(`/rebanho/${especieNome.toLowerCase()}/lista`);
        router.refresh();
      } else {
        const data = await res.json();
        setErro(data.error || 'Erro ao salvar alterações.');
      }
    } catch {
      setErro('Erro de conexão com o servidor.');
    } finally {
      setSalvando(false);
    }
  };

  const handleBrincoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const apenasNumeros = e.target.value.replace(/\D/g, '');
    setFormData({ ...formData, identificacao: apenasNumeros });
  };

  return (
    <div className="max-w-5xl mx-auto bg-white p-8 rounded-lg shadow-sm border border-gray-200">
      <h1 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-2">
        Editar {especieNome} — Brinco {animal.identificacao}
      </h1>

      {erro && (
        <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm font-medium">
          {erro}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* SEÇÃO 1: IDENTIFICAÇÃO BÁSICA */}
        <div>
          <h2 className="text-sm font-bold text-[#1b4332] mb-2 uppercase tracking-wider">
            1. Identificação
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Brinco (Números) *
              </label>
              <input
                type="text"
                required
                className="w-full border border-gray-300 rounded-md p-2 text-sm text-gray-900 focus:ring-2 focus:ring-[#2d6a4f]"
                value={formData.identificacao}
                onChange={handleBrincoChange}
                placeholder="EX: 1001"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Nome / Apelido
              </label>
              <input
                type="text"
                className="w-full border border-gray-300 rounded-md p-2 text-sm text-gray-900 uppercase"
                value={formData.nome}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                placeholder="EX: MIMOSO"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">SISBOV</label>
              <input
                type="text"
                className="w-full border border-gray-300 rounded-md p-2 text-sm text-gray-900 uppercase"
                value={formData.sisbov}
                onChange={(e) => setFormData({ ...formData, sisbov: e.target.value })}
                placeholder="Nº SISBOV"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Data Nascimento
              </label>
              <input
                type="date"
                className="w-full border border-gray-300 rounded-md p-2 text-sm text-gray-900"
                value={formData.dataNascimento}
                onChange={(e) => setFormData({ ...formData, dataNascimento: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* SEÇÃO 2: CARACTERÍSTICAS */}
        <div className="pt-4 border-t">
          <h2 className="text-sm font-bold text-[#1b4332] mb-2 uppercase tracking-wider">
            2. Características
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Sexo</label>
              <select
                className="w-full border border-gray-300 rounded-md p-2 text-sm text-gray-900 uppercase"
                value={formData.sexo}
                onChange={(e) => setFormData({ ...formData, sexo: e.target.value })}
              >
                <option value="MACHO">MACHO</option>
                <option value="FEMEA">FÊMEA</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Raça</label>
              <select
                className="w-full border border-gray-300 rounded-md p-2 text-sm text-gray-900 uppercase"
                value={formData.racaId}
                onChange={(e) => setFormData({ ...formData, racaId: e.target.value })}
              >
                <option value="">Selecione...</option>
                {racas.map((r: any) => (
                  <option key={r.id} value={r.id}>
                    {r.nome}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Categoria</label>
              <select
                className="w-full border border-gray-300 rounded-md p-2 text-sm text-gray-900 uppercase"
                value={formData.categoriaId}
                onChange={(e) => setFormData({ ...formData, categoriaId: e.target.value })}
              >
                <option value="">Selecione...</option>
                {categorias.map((c: any) => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Situação</label>
              <select
                className="w-full border border-gray-300 rounded-md p-2 text-sm text-gray-900 uppercase font-medium"
                value={formData.situacao}
                onChange={(e) => setFormData({ ...formData, situacao: e.target.value })}
              >
                <option value="SAUDÁVEL">SAUDÁVEL</option>
                <option value="EM TRATAMENTO">EM TRATAMENTO</option>
                <option value="EM QUARENTENA">EM QUARENTENA</option>
                <option value="VENDIDO">VENDIDO</option>
                <option value="MORTO">MORTO</option>
                <option value="TRANSFERIDO">TRANSFERIDO</option>
              </select>
            </div>
          </div>
        </div>

        {/* SEÇÃO 3: PESO E LOCALIZAÇÃO */}
        <div className="pt-4 border-t">
          <h2 className="text-sm font-bold text-[#1b4332] mb-2 uppercase tracking-wider">
            3. Peso e Localização
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Peso Atual (kg)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                className="w-full border border-gray-300 rounded-md p-2 text-sm text-gray-900"
                value={formData.peso}
                onChange={(e) => setFormData({ ...formData, peso: e.target.value })}
                placeholder="EX: 450.5"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Data da Pesagem
              </label>
              <input
                type="date"
                className="w-full border border-gray-300 rounded-md p-2 text-sm text-gray-900"
                value={formData.dataUltimaPesagem}
                onChange={(e) => setFormData({ ...formData, dataUltimaPesagem: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Pasto / Lote (Apenas ativos e compatíveis)
              </label>
              <select
                className="w-full border border-gray-300 rounded-md p-2 text-sm text-gray-900 uppercase"
                value={formData.pastoId}
                onChange={(e) => setFormData({ ...formData, pastoId: e.target.value })}
              >
                <option value="">Sem pasto / Não alocado</option>
                {pastos.map((p: any) => (
                  <option key={p.id} value={p.id}>
                    {p.nome} ({p.hectares} ha)
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* SEÇÃO 4: ORIGEM E GENEALOGIA */}
        <div className="pt-4 border-t">
          <h2 className="text-sm font-bold text-[#1b4332] mb-2 uppercase tracking-wider">
            4. Origem e Genealogia
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Origem</label>
              <select
                className="w-full border border-gray-300 rounded-md p-2 text-sm text-gray-900 uppercase"
                value={formData.origem}
                onChange={(e) => setFormData({ ...formData, origem: e.target.value })}
              >
                <option value="NASCIDO NA FAZENDA">NASCIDO NA FAZENDA</option>
                <option value="COMPRADO">COMPRADO</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Vendedor (se comprado)
              </label>
              <input
                type="text"
                className="w-full border border-gray-300 rounded-md p-2 text-sm text-gray-900 uppercase"
                value={formData.origemVendedor}
                onChange={(e) => setFormData({ ...formData, origemVendedor: e.target.value })}
                placeholder="Nome da Fazenda"
                disabled={formData.origem !== 'COMPRADO'}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Brinco do Pai
              </label>
              <input
                type="text"
                className="w-full border border-gray-300 rounded-md p-2 text-sm text-gray-900"
                value={formData.paiBrinco}
                onChange={(e) =>
                  setFormData({ ...formData, paiBrinco: e.target.value.replace(/\D/g, '') })
                }
                placeholder="Nº Brinco"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Brinco da Mãe
              </label>
              <input
                type="text"
                className="w-full border border-gray-300 rounded-md p-2 text-sm text-gray-900"
                value={formData.maeBrinco}
                onChange={(e) =>
                  setFormData({ ...formData, maeBrinco: e.target.value.replace(/\D/g, '') })
                }
                placeholder="Nº Brinco"
              />
            </div>
          </div>
        </div>

        <div className="flex gap-4 pt-6 border-t mt-6">
          <button
            type="submit"
            disabled={salvando}
            className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-8 py-2 rounded-md transition-colors disabled:opacity-50 font-medium"
          >
            {salvando ? 'SALVANDO...' : 'SALVAR ALTERAÇÕES'}
          </button>
          <button
            type="button"
            onClick={() => router.push(`/rebanho/${especieNome.toLowerCase()}/lista`)}
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-2 rounded-md transition-colors"
          >
            CANCELAR
          </button>
        </div>
      </form>
    </div>
  );
}