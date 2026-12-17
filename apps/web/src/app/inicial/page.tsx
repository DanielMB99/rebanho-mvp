// ==========================================
// IMPORTAÇÕES
// ==========================================
import Link from 'next/link';
import {
  LayoutDashboard,
  PawPrint,
  Sprout,
  Tractor,
  CircleDollarSign,
  Users,
  Settings,
  Trash2,
  Warehouse,
  ArrowRight,
  Calendar,
  UserCog,
  Plus,
  Package,
} from 'lucide-react';
import Saudacao from './saudacao';
import { buscarNoServidor } from '@/utils/apiServidor';

// ==========================================
// BUSCA DE DADOS (SERVER)
// ==========================================
async function getDashboardGeral() {
  try {
    const res = await buscarNoServidor('dashboard/geral');
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

async function getUsuarios() {
  try {
    const res = await buscarNoServidor('usuarios');
    // 403: só administradores veem os usuários, e o card some para os demais
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

async function getPastosAtivos() {
  try {
    const res = await buscarNoServidor('pastos?status=ATIVO');
    return res.ok ? (await res.json()).length : 0;
  } catch {
    return 0;
  }
}

async function getLixeira() {
  try {
    const res = await buscarNoServidor('lixeira/contagem');
    if (!res.ok) return 0;
    const contagem: Record<string, number | null> = await res.json();
    return Object.values(contagem).reduce<number>((acc, n) => acc + (n ?? 0), 0);
  } catch {
    return 0;
  }
}

function dataPorExtenso(): string {
  try {
    return new Date().toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

// ==========================================
// COMPONENTE PRINCIPAL (SERVER COMPONENT)
// ==========================================
export default async function InicialPage() {
  const [dados, usuarios, lixeira, pastosAtivos] = await Promise.all([
    getDashboardGeral(),
    getUsuarios(),
    getLixeira(),
    getPastosAtivos(),
  ]);

  const totalAnimais = dados?.totalAnimais ?? 0;
  const totalUsuarios = Array.isArray(usuarios) ? usuarios.length : null;
  const totalLixeira = lixeira || 0;

  // Atalhos dos módulos
  const modulos = [
    {
      nome: 'Visão Geral',
      descricao: 'Painel completo da fazenda',
      href: '/visao',
      Icone: LayoutDashboard,
      corIcone: 'text-blue-600',
      bgIcone: 'bg-blue-50',
      emBreve: false,
    },
    {
      nome: 'Animais e Rebanho',
      descricao: 'Animais, pastos e movimentação',
      href: '/rebanho',
      Icone: Warehouse,
      corIcone: 'text-[#2d6a4f]',
      bgIcone: 'bg-green-50',
      emBreve: false,
    },
    {
      nome: 'Plantação & Safras',
      descricao: 'Culturas, safras e talhões',
      href: '/plantacao',
      Icone: Sprout,
      corIcone: 'text-emerald-600',
      bgIcone: 'bg-emerald-50',
      emBreve: true,
    },
    {
      nome: 'Maquinários',
      descricao: 'Máquinas e implementos',
      href: '/maquinario',
      Icone: Tractor,
      corIcone: 'text-orange-600',
      bgIcone: 'bg-orange-50',
      emBreve: true,
    },
    {
      nome: 'Financeiro',
      descricao: 'Despesas e rateio por produto',
      href: '/financeiro',
      Icone: CircleDollarSign,
      corIcone: 'text-purple-600',
      bgIcone: 'bg-purple-50',
      emBreve: false,
    },
    {
      nome: 'Funcionários',
      descricao: 'Equipe e pagamentos',
      href: '/funcionarios',
      Icone: Users,
      corIcone: 'text-rose-600',
      bgIcone: 'bg-rose-50',
      emBreve: false,
    },
    {
      nome: 'Insumos',
      descricao: 'Compras, estoque e aplicação',
      href: '/insumos',
      Icone: Package,
      corIcone: 'text-amber-600',
      bgIcone: 'bg-amber-50',
      emBreve: false,
    },
    {
      nome: 'Configurações',
      descricao: 'Fazenda, usuários e preferências',
      href: '/configuracoes',
      Icone: Settings,
      corIcone: 'text-gray-600',
      bgIcone: 'bg-gray-100',
      emBreve: false,
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">

      {/* ==========================================
          HERO DE BOAS-VINDAS
          ========================================== */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1b4332] via-[#2d6a4f] to-[#40916c] p-8 text-white shadow-lg">
        <div className="relative z-10 max-w-2xl space-y-3">
          <p className="text-sm text-green-100 flex items-center gap-2">
            <Calendar size={14} /> {dataPorExtenso()}
          </p>

          <h1 className="text-3xl md:text-4xl font-bold leading-tight">
            <Saudacao />, bem-vindo ao Agrologix
          </h1>

          <p className="text-green-50/90 text-sm md:text-base">
            Gestão integrada da sua fazenda: rebanho, plantação, financeiro e equipe em um só lugar.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/visao"
              className="bg-white text-[#1b4332] hover:bg-green-50 px-5 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors shadow"
            >
              Acessar Visão Geral <ArrowRight size={16} />
            </Link>
            <Link
              href="/rebanho"
              className="bg-white/15 hover:bg-white/25 text-white px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors border border-white/20"
            >
              Animais e Rebanho
            </Link>
          </div>

          <div className="pt-2 flex items-center gap-2 text-xs text-green-100">
            <span className="w-2.5 h-2.5 bg-green-300 rounded-full animate-pulse" />
            Fazenda Ativa
          </div>
        </div>

        {/* Ícone decorativo */}
        <Warehouse
          size={180}
          className="absolute right-[-20px] bottom-[-30px] text-white/10 hidden md:block"
        />
      </section>

      {/* ==========================================
          CARDS DE RESUMO RÁPIDO
          ========================================== */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          href="/rebanho"
          className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-blue-500 flex items-center gap-4 hover:shadow-md transition-all"
        >
          <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
            <PawPrint size={24} className="text-blue-500" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-gray-500 font-medium uppercase">Animais</p>
            <p className="text-2xl font-bold text-gray-800">{totalAnimais}</p>
          </div>
        </Link>

        <Link
          href="/rebanho"
          className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-teal-500 flex items-center gap-4 hover:shadow-md transition-all"
        >
          <div className="w-12 h-12 rounded-full bg-teal-50 flex items-center justify-center shrink-0">
            <Warehouse size={24} className="text-teal-500" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-gray-500 font-medium uppercase">Pastos ativos</p>
            <p className="text-2xl font-bold text-gray-800">{pastosAtivos}</p>
          </div>
        </Link>

        {totalUsuarios !== null && (
          <Link
            href="/configuracoes/usuarios"
            className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-purple-500 flex items-center gap-4 hover:shadow-md transition-all"
          >
            <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center shrink-0">
              <Users size={24} className="text-purple-500" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-gray-500 font-medium uppercase">Usuários</p>
              <p className="text-2xl font-bold text-gray-800">{totalUsuarios}</p>
            </div>
          </Link>
        )}

        <Link
          href="/lixeira"
          className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-red-500 flex items-center gap-4 hover:shadow-md transition-all"
        >
          <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center shrink-0">
            <Trash2 size={24} className="text-red-500" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-gray-500 font-medium uppercase">Na lixeira</p>
            <p className="text-2xl font-bold text-gray-800">{totalLixeira}</p>
          </div>
        </Link>
      </section>

      {/* ==========================================
          ATALHOS DOS MÓDULOS
          ========================================== */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-[#1b4332]">Módulos</h2>
            <p className="text-xs text-gray-500">Acesse rapidamente cada área do sistema.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Sem equipe na resposta, o usuário não é gestor */}
          {modulos.filter((m) => m.href !== '/funcionarios' || dados?.equipe).map((m) => (
            <Link
              key={m.nome}
              href={m.href}
              className={`group p-4 rounded-xl border transition-all flex items-start gap-3 ${
                m.emBreve
                  ? 'bg-gray-50 border-dashed border-gray-300 opacity-70'
                  : 'bg-white border-gray-200 hover:border-[#2d6a4f] hover:shadow-md'
              }`}
            >
              <div className={`w-10 h-10 rounded-full ${m.bgIcone} flex items-center justify-center shrink-0`}>
                <m.Icone size={20} className={m.corIcone} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-gray-800 group-hover:text-[#1b4332]">
                  {m.nome}
                </p>
                <p className="text-xs text-gray-500">{m.descricao}</p>
                {m.emBreve && (
                  <span className="inline-block mt-1 text-[10px] font-bold text-gray-400 uppercase">
                    Em breve
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ==========================================
          AÇÕES RÁPIDAS
          ========================================== */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href="/rebanho"
          className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 hover:border-[#2d6a4f] transition-all flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center">
            <Plus size={20} className="text-[#2d6a4f]" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-800">Cadastrar animal</p>
            <p className="text-xs text-gray-500">Escolha a espécie e cadastre no rebanho.</p>
          </div>
        </Link>

        <Link
          href="/configuracoes/fazenda"
          className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 hover:border-[#2d6a4f] transition-all flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center">
            <Warehouse size={20} className="text-amber-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-800">Dados da fazenda</p>
            <p className="text-xs text-gray-500">Nome, cidade, contato e documento.</p>
          </div>
        </Link>

        {totalUsuarios !== null && (
          <Link
            href="/configuracoes/usuarios"
            className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 hover:border-[#2d6a4f] transition-all flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center">
              <UserCog size={20} className="text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-800">Gerenciar usuários</p>
              <p className="text-xs text-gray-500">Quem pode acessar o sistema.</p>
            </div>
          </Link>
        )}
      </section>

      {/* RODAPÉ */}
      <p className="text-center text-xs text-gray-400 pt-2">
        Agrologix — MVP · Gestão integrada da fazenda
      </p>
    </div>
  );
}