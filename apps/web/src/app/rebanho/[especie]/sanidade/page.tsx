import SaudeColmeias from '@/components/rebanho/SaudeColmeias';
import ControleSanitario from '@/components/rebanho/sanidade/ControleSanitario';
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
  return <ControleSanitario especie={especie} />;
}