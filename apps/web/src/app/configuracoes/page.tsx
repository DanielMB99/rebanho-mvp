'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import Link from 'next/link';
import {
  PawPrint,
  Sprout,
  Tractor,
  CircleDollarSign,
  Users,
  UserCircle,
  Ruler,
  Warehouse,
  Fence,
  Link2,
} from 'lucide-react';

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================
export default function ConfiguracoesGerais() {
  const modulos = [
    {
      nome: 'Animais e Rebanho',
      descricao: 'Gerencie Raças, Categorias e Espécies.',
      icone: <Warehouse size={40} />,
      link: '/configuracoes/animais',
      cor: 'text-green-600',
      bg: 'bg-green-50',
    },
    {
      nome: 'Cadeias de Insumos',
      descricao: 'Defina o que entra no custo de cada produto.',
      icone: <Link2 size={40} />,
      link: '/configuracoes/cadeias',
      cor: 'text-lime-700',
      bg: 'bg-lime-50',
    },
    {
      nome: 'Plantação & Safras',
      descricao: 'Gerencie tipos de cultura e insumos.',
      icone: <Sprout size={40} />,
      link: '/configuracoes/plantacao',
      cor: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
    {
      nome: 'Maquinários',
      descricao: 'Gerencie tipos de máquinas e implementos.',
      icone: <Tractor size={40} />,
      link: '/configuracoes/maquinarios',
      cor: 'text-orange-600',
      bg: 'bg-orange-50',
    },
    {
      nome: 'Financeiro',
      descricao: 'Gerencie categorias de receitas e despesas.',
      icone: <CircleDollarSign size={40} />,
      link: '/configuracoes/financeiro',
      cor: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      nome: 'Funcionários',
      descricao: 'Gerencie cargos e funções.',
      icone: <Users size={40} />,
      link: '/configuracoes/funcionarios',
      cor: 'text-purple-600',
      bg: 'bg-purple-50',
    },
    {
      nome: 'Usuários',
      descricao: 'Gerencie quem tem acesso ao sistema.',
      icone: <UserCircle size={40} />,
      link: '/configuracoes/usuarios',
      cor: 'text-gray-600',
      bg: 'bg-gray-100',
    },
    {
      nome: 'Unidades de Medida',
      descricao: 'Configure kg/@ e ha/km²/m².',
      icone: <Ruler size={40} />,
      link: '/configuracoes/unidades',
      cor: 'text-teal-600',
      bg: 'bg-teal-50',
    },
    {
      nome: 'Fazenda',
      descricao: 'Dados da propriedade e informações de contato.',
      icone: <Fence size={40} />,
      link: '/configuracoes/fazenda',
      cor: 'text-amber-600',
      bg: 'bg-amber-50',
    },
  ];

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* CABEÇALHO — texto branco por causa do fundo escuro */}
      <div>
        <h1 className="text-2xl font-bold text-white">Configurações do Sistema</h1>
        <p className="text-sm text-gray-300">
          Selecione um módulo para gerenciar suas configurações.
        </p>
      </div>

      {/* CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {modulos.map((mod) => (
          <Link
            key={mod.nome}
            href={mod.link}
            className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md hover:border-[#2d6a4f] transition-all group"
          >
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${mod.bg} ${mod.cor} group-hover:scale-110 transition-transform`}
            >
              {mod.icone}
            </div>
            <h2 className="text-lg font-bold text-gray-800 mb-1 group-hover:text-[#1b4332] transition-colors">
              {mod.nome}
            </h2>
            <p className="text-sm text-gray-500">{mod.descricao}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}