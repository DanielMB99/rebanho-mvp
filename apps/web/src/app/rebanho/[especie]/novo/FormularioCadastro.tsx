'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useRouter } from 'next/navigation';
import FormularioAnimal from '../../../../components/animal/FormularioAnimal';

// ==========================================
// COMPONENTE (WRAPPER DE CADASTRO)
// ==========================================
export default function FormularioCadastro({
  especieNome,
  especieId,
  racas,
  categorias,
  pastos,
  formularioConfig,
  registroPadrao,
}: {
  especieNome: string;
  especieId: string;
  racas: any[];
  categorias: any[];
  pastos: any[];
  formularioConfig?: any | null;
  registroPadrao?: string;
}) {
  const router = useRouter();

  return (
    <FormularioAnimal
      modo="cadastro"
      especieId={especieId}
      especieNome={especieNome}
      racas={racas}
      categorias={categorias}
      pastos={pastos}
      formularioConfig={formularioConfig}
      registroPadrao={registroPadrao}
      onSucesso={() => {
        router.push(`/rebanho/${especieNome.toLowerCase()}/lista`);
        router.refresh();
      }}
      onCancelar={() => router.push(`/rebanho/${especieNome.toLowerCase()}/lista`)}
    />
  );
}