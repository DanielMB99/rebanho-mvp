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
  unidadePeso,
  unidadeArea,
}: {
  especieNome: string;
  especieId: string;
  racas: any[];
  categorias: any[];
  pastos: any[];
  formularioConfig?: any | null;
  registroPadrao?: string;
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
      registroPadrao={registroPadrao}
      unidadePeso={unidadePeso}
      unidadeArea={unidadeArea}
      onSucesso={(novo) => {
        // Colmeia nova abre direto na página dela, para registrar a rainha
        const destino = novo?.registro === 'COLMEIA' ? novo.id : 'lista';
        router.push(`/rebanho/${especieNome.toLowerCase()}/${destino}`);
        router.refresh();
      }}
      onCancelar={() => router.push(`/rebanho/${especieNome.toLowerCase()}/lista`)}
    />
  );
}