import SaudeColmeias from '@/components/rebanho/SaudeColmeias';
import { buscarNoServidor } from '@/utils/apiServidor';

async function ehEspecieDeColmeia(especie: string): Promise<boolean> {
  try {
    const res = await buscarNoServidor('especies');
    const especies = res.ok ? await res.json() : [];
    return especies.find((e: any) => e.id === especie)?.registroPadrao === 'COLMEIA';
  } catch {
    return false;
  }
}

export default async function Sanidade({ params }: { params: Promise<{ especie: string }> }) {
  const especie = decodeURIComponent((await params).especie).toUpperCase();
  if (await ehEspecieDeColmeia(especie)) return <SaudeColmeias especie={especie} />;

  return (
    <div className="p-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-xl font-bold text-gray-800">Controle Sanitário</h2>
        <p className="text-gray-500">Em breve: Histórico de vacinas e tratamentos.</p>
      </div>
    </div>
  );
}
