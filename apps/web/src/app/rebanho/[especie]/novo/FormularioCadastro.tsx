'use client';

// ==========================================
// IMPORTAÇÕES
// ==========================================
import { useRouter } from 'next/navigation';
import FormularioAnimal from '../../../../components/animal/FormularioAnimal';

// ==========================================
// COMPONENTE (WRAPPER DE CADASTRO)
// Recebe os dados do Server Component e renderiza o formulário,
// repassando também as unidades personalizadas da espécie.
// ==========================================
export default function FormularioCadastro({
  especieNome,
  especieId,
  racas,
  categorias,
  pastos,
  formularioConfig,
  unidadePeso,
  unidadeArea,
}: {
  especieNome: string;
  especieId: string;
  racas: any[];
  categorias: any[];
  pastos: any[];
  formularioConfig?: any | null;
  unidadePeso?: string | null;
  unidadeArea?: string | null;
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
      unidadePeso={unidadePeso}
      unidadeArea={unidadeArea}
      onSucesso={() => {
        router.push(`/rebanho/${especieNome.toLowerCase()}/lista`);
        router.refresh();
      }}
      onCancelar={() => router.push(`/rebanho/${especieNome.toLowerCase()}/lista`)}
    />
  );
}