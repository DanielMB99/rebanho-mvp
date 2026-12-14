// ==========================================
// IMPORTAÇÕES
// ==========================================
import { Beef, Tractor, AlertTriangle, Activity } from 'lucide-react';

// ==========================================
// FUNÇÃO PARA BUSCAR OS DADOS DA API
// ==========================================
async function getEstatisticas(especie: string) {
  try {
    const res = await fetch(`http://127.0.0.1:3333/api/dashboard/estatisticas/${especie.toUpperCase()}`, { cache: 'no-store' });
    if (!res.ok) return { totalAnimais: 0, animaisBloqueados: 0, areaOcupada: 0, taxaLotacao: 0, categorias: [] };
    return res.json();
  } catch (error) {
    return { totalAnimais: 0, animaisBloqueados: 0, areaOcupada: 0, taxaLotacao: 0, categorias: [] };
  }
}

// ==========================================
// COMPONENTE PRINCIPAL (SERVER COMPONENT)
// ==========================================
export default async function EstatisticasEspecie({ 
  params 
}: { 
  params: Promise<{ especie: string }> 
}) {
  const { especie } = await params;
  const especieFormatada = especie.toUpperCase();
  
  // Busca os dados
  const dados = await getEstatisticas(especie);

  // Calcula o total de animais por categoria para o gráfico
  const totalCategorias = dados.categorias.reduce((acc: number, cat: any) => acc + cat._count.categoriaId, 0);

  return (
    <div className="p-6 space-y-6">
      
      {/* ==========================================
          BLOCO 1: CABEÇALHO
          ========================================== */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Estatísticas de {especieFormatada}S</h2>
        <p className="text-sm text-gray-500">Visão geral do rebanho de {especieFormatada.toLowerCase()}s.</p>
      </div>

      {/* ==========================================
          BLOCO 2: CARTÕES DE ESTATÍSTICAS
          ========================================== */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-blue-500">
          <div className="flex items-center gap-3">
            <Beef className="text-blue-500" size={24} />
            <div>
              <p className="text-sm text-gray-500 font-medium">Total de Cabeças</p>
              <p className="text-2xl font-bold text-gray-800">{dados.totalAnimais}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-green-500">
          <div className="flex items-center gap-3">
            <Tractor className="text-green-500" size={24} />
            <div>
              <p className="text-sm text-gray-500 font-medium">Área Ocupada</p>
              <p className="text-2xl font-bold text-gray-800">{dados.areaOcupada} ha</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-orange-500">
          <div className="flex items-center gap-3">
            <Activity className="text-orange-500" size={24} />
            <div>
              <p className="text-sm text-gray-500 font-medium">Taxa de Lotação</p>
              <p className="text-2xl font-bold text-gray-800">{dados.taxaLotacao} UA/ha</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-red-500">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-red-500" size={24} />
            <div>
              <p className="text-sm text-gray-500 font-medium">Bloqueados</p>
              <p className="text-2xl font-bold text-gray-800">{dados.animaisBloqueados}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ==========================================
          BLOCO 3: GRÁFICO DE CATEGORIAS (SIMPLES)
          ========================================== */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-bold text-gray-700 mb-4 border-b pb-2">Distribuição por Categoria</h3>
        
        {totalCategorias === 0 ? (
          <p className="text-gray-500 italic">Nenhum animal cadastrado para esta espécie.</p>
        ) : (
          <div className="space-y-4">
            {dados.categorias.map((cat: any) => {
              const percentual = (cat._count.categoriaId / totalCategorias) * 100;
              return (
                <div key={cat.categoriaId}>
                  <div className="flex justify-between text-sm text-gray-700 mb-1">
                    <span className="font-medium">{cat.categoriaId}</span>
                    <span>{cat._count.categoriaId} animal(is) ({percentual.toFixed(1)}%)</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className="bg-[#1b4332] h-3 rounded-full transition-all duration-500" 
                      style={{ width: `${percentual}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ==========================================
          BLOCO 4: INFO ADICIONAL
          ========================================== */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
        <p>💡 <strong>Dica:</strong> Para ver a lista completa de animais, acesse a aba <strong>"Lista de Animais"</strong> acima.</p>
      </div>

    </div>
  );
}