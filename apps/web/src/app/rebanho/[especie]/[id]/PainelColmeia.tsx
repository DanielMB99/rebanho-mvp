'use client';

// ==========================================
// RAINHA E REVISÕES DA COLMEIA
// ==========================================
import { useEffect, useState } from 'react';
import { AlertTriangle, Crown, ClipboardCheck, Trash2 } from 'lucide-react';
import { pedir } from '@/utils/api';
import { formatarData, hojeLocal } from '@/utils/datas';
import {
  ESTADO_RAINHA,
  FORCA,
  MARCACAO,
  MOTIVO_FIM,
  ORIGEM_RAINHA,
  POSTURA,
  PROBLEMAS,
  RAINHA_NA_REVISAO,
  RESERVAS,
  SAUDE_COLMEIA,
  SAUDE_RAINHA,
  corDoEstado,
  tempoDesde,
} from '@/utils/colmeias';

const campo =
  'block w-full mt-1 border border-gray-300 rounded-lg p-2 text-sm text-gray-900 bg-white focus:ring-2 focus:ring-[#2d6a4f] focus:outline-none';
const rotulo = 'block text-sm font-medium text-gray-700';
const botao =
  'bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50';
const botaoLeve =
  'bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50';
const cartao = 'bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-4';
const selo = 'inline-block px-2 py-1 rounded-full text-xs font-bold whitespace-nowrap';

function Selecao({ nome, valor, opcoes, vazio, onChange, obrigatorio = true }: {
  nome: string;
  valor: string;
  opcoes: Record<string, string>;
  vazio?: string;
  onChange: (v: string) => void;
  obrigatorio?: boolean;
}) {
  return (
    <label className={rotulo}>
      {nome}
      <select className={campo} value={valor} required={obrigatorio} onChange={(e) => onChange(e.target.value)}>
        <option value="">{vazio ?? 'Selecione...'}</option>
        {Object.entries(opcoes).map(([v, texto]) => (
          <option key={v} value={v}>{texto}</option>
        ))}
      </select>
    </label>
  );
}

const rainhaNova = () => ({
  inicio: hojeLocal(), nascimento: '', origem: '', marcacao: '', observacao: '', motivoTroca: '',
});
const revisaoNova = () => ({
  data: hojeLocal(), rainha: '', saudeRainha: '', postura: '', saudeColmeia: '', forca: '', reservas: '',
  problemas: [] as string[], tratamento: '', observacao: '', proximaRevisao: '',
});

export default function PainelColmeia({ colmeiaId }: { colmeiaId: string }) {
  const [colmeia, setColmeia] = useState<any | null>(null);
  const [aberto, setAberto] = useState<'' | 'rainha' | 'encerrar' | 'revisao'>('');
  const [rainha, setRainha] = useState(rainhaNova);
  const [fim, setFim] = useState({ fim: hojeLocal(), motivo: '' });
  const [revisao, setRevisao] = useState(revisaoNova);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const carregar = () => pedir(`colmeias/${colmeiaId}`).then(setColmeia);

  useEffect(() => {
    carregar().catch((e) => setErro(e.message));
  }, [colmeiaId]);

  const enviar = async (caminho: string, metodo: string, corpo?: unknown) => {
    setErro('');
    setSalvando(true);
    try {
      await pedir(`colmeias/${colmeiaId}/${caminho}`, metodo, corpo);
      await carregar();
      setAberto('');
    } catch (e: any) {
      setErro(e.message);
    } finally {
      setSalvando(false);
    }
  };

  const abrir = (qual: 'rainha' | 'encerrar' | 'revisao') => {
    setErro('');
    setRainha(rainhaNova());
    setFim({ fim: hojeLocal(), motivo: '' });
    setRevisao(revisaoNova());
    setAberto(qual);
  };

  const salvarRevisao = (e: React.FormEvent) => {
    e.preventDefault();
    const mesmoDia = colmeia.revisoes.some((r: any) => r.data.slice(0, 10) === revisao.data);
    if (mesmoDia && !confirm(`Já há revisão em ${formatarData(revisao.data)}. Substituir?`)) return;
    enviar('revisoes', 'POST', revisao);
  };

  const mensagemErro = erro && (
    <p role="alert" className="p-3 rounded-lg text-sm bg-red-50 text-red-800 border border-red-200">{erro}</p>
  );
  if (!colmeia) return mensagemErro || <p className="text-sm text-gray-500">Carregando colmeia...</p>;

  const atual = colmeia.rainha;
  const ultima = colmeia.ultimaRevisao;
  const anteriores = colmeia.rainhas.filter((r: any) => r.fim);
  const maisRecente = colmeia.rainhas[0];

  const excluirRainha = (r: any) => {
    if (confirm(`Excluir o lançamento da rainha de ${formatarData(r.inicio)}? Use só para corrigir um erro.`)) {
      enviar(`rainhas/${r.id}`, 'DELETE');
    }
  };

  return (
    <div className="space-y-6">
      {colmeia.alertas.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-4 flex items-start gap-3">
          <AlertTriangle className="text-yellow-700 shrink-0" size={20} />
          <p className="text-sm text-yellow-900">
            <strong>Precisa de atenção:</strong> {colmeia.alertas.join(', ')}.
          </p>
        </div>
      )}
      {mensagemErro}

      {/* RAINHA */}
      <section className={cartao} aria-label="Rainha">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#1b4332] flex items-center gap-2">
            <Crown size={20} /> Rainha
            <span className={`${selo} ${corDoEstado(colmeia.estadoRainha)}`}>
              {ESTADO_RAINHA[colmeia.estadoRainha]}
            </span>
          </h2>
          {aberto === '' && (
            <div className="flex gap-2">
              {atual && (
                <button type="button" className={botaoLeve} onClick={() => abrir('encerrar')}>
                  Morreu ou sumiu
                </button>
              )}
              <button type="button" className={botao} onClick={() => abrir('rainha')}>
                {atual ? 'Trocar rainha' : 'Registrar rainha'}
              </button>
            </div>
          )}
        </div>

        {atual ? (
          <dl className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <dt className="text-gray-500">Na colmeia desde</dt>
              <dd className="font-bold">{formatarData(atual.inicio)} ({tempoDesde(atual.inicio)})</dd>
            </div>
            <div>
              <dt className="text-gray-500">Idade</dt>
              <dd className="font-bold">{atual.nascimento ? tempoDesde(atual.nascimento) : 'Não informada'}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Origem</dt>
              <dd className="font-bold">{ORIGEM_RAINHA[atual.origem]}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Marcação</dt>
              <dd className="font-bold">{atual.marcacao ? MARCACAO[atual.marcacao] : 'Sem marca'}</dd>
            </div>
            {atual.observacao && <p className="col-span-full text-gray-700">{atual.observacao}</p>}
          </dl>
        ) : (
          <p className="text-sm text-gray-600">Esta colmeia está sem rainha registrada.</p>
        )}

        {aberto === 'encerrar' && (
          <form
            onSubmit={(e) => { e.preventDefault(); enviar(`rainhas/${atual.id}/encerrar`, 'PUT', fim); }}
            className="border-t pt-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-end"
          >
            <label className={rotulo}>
              Data
              <input type="date" required className={campo} value={fim.fim}
                onChange={(e) => setFim({ ...fim, fim: e.target.value })} />
            </label>
            <Selecao nome="O que aconteceu" valor={fim.motivo} opcoes={MOTIVO_FIM}
              onChange={(motivo) => setFim({ ...fim, motivo })} />
            <div className="flex gap-2">
              <button type="submit" className={botao} disabled={salvando}>Confirmar</button>
              <button type="button" className={botaoLeve} onClick={() => setAberto('')}>Cancelar</button>
            </div>
          </form>
        )}

        {aberto === 'rainha' && (
          <form
            onSubmit={(e) => { e.preventDefault(); enviar('rainhas', 'POST', rainha); }}
            className="border-t pt-4 grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <label className={rotulo}>
              Entrou na colmeia em
              <input type="date" required className={campo} value={rainha.inicio}
                onChange={(e) => setRainha({ ...rainha, inicio: e.target.value })} />
            </label>
            <label className={rotulo}>
              Nascimento (opcional)
              <input type="date" className={campo} value={rainha.nascimento}
                onChange={(e) => setRainha({ ...rainha, nascimento: e.target.value })} />
            </label>
            <Selecao nome="Origem da rainha" valor={rainha.origem} opcoes={ORIGEM_RAINHA}
              onChange={(origem) => setRainha({ ...rainha, origem })} />
            <Selecao nome="Cor da marca" valor={rainha.marcacao} opcoes={MARCACAO} vazio="Sem marca" obrigatorio={false}
              onChange={(marcacao) => setRainha({ ...rainha, marcacao })} />
            {atual && (
              <Selecao nome="O que houve com a atual" valor={rainha.motivoTroca} opcoes={MOTIVO_FIM}
                onChange={(motivoTroca) => setRainha({ ...rainha, motivoTroca })} />
            )}
            <label className={rotulo}>
              Observação (opcional)
              <input className={campo} value={rainha.observacao}
                onChange={(e) => setRainha({ ...rainha, observacao: e.target.value })} />
            </label>
            <div className="flex gap-2 md:col-span-3">
              <button type="submit" className={botao} disabled={salvando}>Salvar rainha</button>
              <button type="button" className={botaoLeve} onClick={() => setAberto('')}>Cancelar</button>
            </div>
          </form>
        )}

        {anteriores.length > 0 && (
          <div className="border-t pt-4">
            <h3 className="text-sm font-bold text-gray-700 mb-2">Rainhas anteriores</h3>
            <ul className="text-sm text-gray-700 space-y-1">
              {anteriores.map((r: any) => (
                <li key={r.id}>
                  {formatarData(r.inicio)} a {formatarData(r.fim)}: {MOTIVO_FIM[r.motivoFim]}
                  {' · '}{ORIGEM_RAINHA[r.origem]}
                </li>
              ))}
            </ul>
          </div>
        )}
        {maisRecente && aberto === '' && (
          <button type="button" disabled={salvando} onClick={() => excluirRainha(maisRecente)}
            className="text-xs text-gray-500 underline hover:text-red-700">
            Lançou errado? Excluir a rainha mais recente
          </button>
        )}
      </section>

      {/* REVISÕES */}
      <section className={cartao} aria-label="Revisões">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#1b4332] flex items-center gap-2">
            <ClipboardCheck size={20} /> Revisões
            <span className={`${selo} ${corDoEstado(ultima?.saudeColmeia)}`}>
              Colônia: {ultima ? SAUDE_COLMEIA[ultima.saudeColmeia] : 'não avaliada'}
            </span>
          </h2>
          {aberto === '' && (
            <button type="button" className={botao} onClick={() => abrir('revisao')}>Nova revisão</button>
          )}
        </div>

        {aberto === 'revisao' && (
          <form onSubmit={salvarRevisao} className="border-t pt-4 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className={rotulo}>
                Data da revisão
                <input type="date" required className={campo} value={revisao.data}
                  onChange={(e) => setRevisao({ ...revisao, data: e.target.value })} />
              </label>
              <label className={rotulo}>
                Próxima revisão (opcional)
                <input type="date" className={campo} value={revisao.proximaRevisao}
                  onChange={(e) => setRevisao({ ...revisao, proximaRevisao: e.target.value })} />
              </label>
            </div>

            <fieldset className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <legend className="text-sm font-bold text-[#1b4332] mb-2">Saúde da rainha</legend>
              <Selecao nome="A rainha foi" valor={revisao.rainha} opcoes={RAINHA_NA_REVISAO}
                onChange={(v) => setRevisao({ ...revisao, rainha: v, saudeRainha: v === 'VISTA' ? revisao.saudeRainha : '' })} />
              {revisao.rainha === 'VISTA' && (
                <Selecao nome="Estado da rainha" valor={revisao.saudeRainha} opcoes={SAUDE_RAINHA}
                  onChange={(saudeRainha) => setRevisao({ ...revisao, saudeRainha })} />
              )}
              <Selecao nome="Postura" valor={revisao.postura} opcoes={POSTURA}
                onChange={(postura) => setRevisao({ ...revisao, postura })} />
            </fieldset>

            <fieldset className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <legend className="text-sm font-bold text-[#1b4332] mb-2">Saúde da colônia</legend>
              <Selecao nome="Estado geral" valor={revisao.saudeColmeia} opcoes={SAUDE_COLMEIA}
                onChange={(saudeColmeia) => setRevisao({ ...revisao, saudeColmeia })} />
              <Selecao nome="Força (população)" valor={revisao.forca} opcoes={FORCA}
                onChange={(forca) => setRevisao({ ...revisao, forca })} />
              <Selecao nome="Reservas de alimento" valor={revisao.reservas} opcoes={RESERVAS}
                onChange={(reservas) => setRevisao({ ...revisao, reservas })} />
            </fieldset>

            <fieldset>
              <legend className="text-sm font-bold text-[#1b4332] mb-2">Pragas e doenças encontradas</legend>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                {Object.entries(PROBLEMAS).map(([v, texto]) => (
                  <label key={v} className="flex items-center gap-2 text-sm text-gray-700">
                    <input type="checkbox" className="w-4 h-4" checked={revisao.problemas.includes(v)}
                      onChange={(e) => setRevisao({
                        ...revisao,
                        problemas: e.target.checked
                          ? [...revisao.problemas, v]
                          : revisao.problemas.filter((p) => p !== v),
                      })} />
                    {texto}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className={rotulo}>
                Tratamento aplicado (opcional)
                <input className={campo} value={revisao.tratamento}
                  onChange={(e) => setRevisao({ ...revisao, tratamento: e.target.value })} />
              </label>
              <label className={rotulo}>
                Observação (opcional)
                <input className={campo} value={revisao.observacao}
                  onChange={(e) => setRevisao({ ...revisao, observacao: e.target.value })} />
              </label>
            </div>
            {revisao.saudeColmeia === 'DOENTE' && (
              <p className="text-sm text-yellow-900 bg-yellow-50 border border-yellow-300 rounded-lg p-3">
                A revisão não muda a situação da colmeia. Para isolá-la, edite a situação para EM TRATAMENTO ou EM QUARENTENA.
              </p>
            )}
            <div className="flex gap-2">
              <button type="submit" className={botao} disabled={salvando}>Salvar revisão</button>
              <button type="button" className={botaoLeve} onClick={() => setAberto('')}>Cancelar</button>
            </div>
          </form>
        )}

        {colmeia.revisoes.length === 0 ? (
          <p className="text-sm text-gray-600">Nenhuma revisão registrada.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  {['Data', 'Rainha', 'Postura', 'Colônia', 'Força', 'Reservas', 'Pragas, tratamento e observação', 'Próxima', ''].map(
                    (t, i) => <th key={i} className="p-3 font-semibold">{t}</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-gray-800">
                {colmeia.revisoes.map((r: any) => (
                  <tr key={r.id} className="align-top">
                    <td className="p-3 whitespace-nowrap">{formatarData(r.data)}</td>
                    <td className="p-3">
                      {RAINHA_NA_REVISAO[r.rainha]}
                      {r.saudeRainha && `: ${SAUDE_RAINHA[r.saudeRainha].toLowerCase()}`}
                    </td>
                    <td className="p-3">{POSTURA[r.postura]}</td>
                    <td className="p-3">
                      <span className={`${selo} ${corDoEstado(r.saudeColmeia)}`}>{SAUDE_COLMEIA[r.saudeColmeia]}</span>
                    </td>
                    <td className="p-3">{FORCA[r.forca]}</td>
                    <td className="p-3">{RESERVAS[r.reservas]}</td>
                    <td className="p-3 min-w-48">
                      {[r.problemas.map((p: string) => PROBLEMAS[p]).join(', '), r.tratamento, r.observacao]
                        .filter(Boolean).map((t: string) => <p key={t}>{t}</p>)}
                    </td>
                    <td className="p-3 whitespace-nowrap">{formatarData(r.proximaRevisao)}</td>
                    <td className="p-3">
                      <button type="button" disabled={salvando}
                        aria-label={`Excluir revisão de ${formatarData(r.data)}`}
                        onClick={() => {
                          if (confirm(`Excluir a revisão de ${formatarData(r.data)}?`)) enviar(`revisoes/${r.id}`, 'DELETE');
                        }}
                        className="text-gray-400 hover:text-red-600 disabled:opacity-50">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
