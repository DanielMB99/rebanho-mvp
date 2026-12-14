export default function BoasVindas() {
  return (
    <div className="flex flex-col items-center justify-center h-[80vh] text-center">
      <div className="w-32 h-32 bg-[#1b4332] rounded-full flex items-center justify-center mb-6 shadow-lg">
        <svg className="w-16 h-16 text-white" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
        </svg>
      </div>
      <h1 className="text-5xl font-bold text-[#1b4332] mb-4">Bem-vindo à Agrologix</h1>
      <p className="text-xl text-gray-600 mb-8">Sistema Integrado de Gestão de Fazenda</p>
      
      <div className="bg-white p-8 rounded-xl shadow-md border border-gray-200 max-w-lg">
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">Sua Fazenda Ativa</h2>
        <p className="text-gray-500 mb-6">Selecione uma opção no menu lateral para começar a gerenciar seu rebanho e plantel.</p>
        <a href="/rebanho" className="inline-block bg-[#1b4332] hover:bg-[#2d6a4f] text-white font-bold py-3 px-6 rounded-lg transition-colors">
          Acessar Animais e Rebanho
        </a>
      </div>
    </div>
  );
}