import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import linhaMulheres from '../assets/linha-mulheres.webp'
import { Grao } from '../components/Grao'
import { Logo } from '../components/Logo'
import { Rodape } from '../components/Rodape'
import {
  BLOCOS_OCUPADOS,
  HORA_ABRE,
  HORA_FECHA,
  formatarDiaCurto,
  formatarDiaMes,
  formatarDiaTitulo,
  formatarHora,
  hojeIso,
  horariosLivres,
  mesesNavegaveis,
  montarGradeMes,
} from '../data/agenda'
import { IDS_GRUPOS, MODELOS, acharModelo, modeloPorId, opcaoPadrao, precoMinimo, type ModeloId } from '../data/modelos'
import { calcularOrcamento } from '../lib/preco'
import { depoisDoRender, rolarAte, rolarOSuficiente } from '../lib/rolagem'
import { enviarPedido } from '../lib/whatsapp'
import s from './agendamento/Agendamento.module.css'
import { Hachura, Seta, SilhuetaComprimento } from './agendamento/Desenhos'

const DIAS_SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']
const pct = (horas: number) => `${((horas / (HORA_FECHA - HORA_ABRE)) * 100).toFixed(4)}%`


/**
 * Agendamento em duas etapas, guardadas na URL (o "voltar" do celular funciona):
 * 1. Sua trança: modelo, versão (com o valor fechado) e adicionais.
 * 2. Dia e horário: calendário, horários, nome e pedido no WhatsApp.
 */
export function Agendamento() {
  const [params, setParams] = useSearchParams()
  const modeloUrl = acharModelo(params.get('modelo'))?.id ?? null
  const modeloAtual = modeloUrl ? modeloPorId(modeloUrl) : null
  const opcao = modeloAtual?.opcoes.find((o) => o.id === params.get('opcao'))?.id ?? (modeloAtual ? opcaoPadrao(modeloAtual).id : null)
  const adicionais = (params.get('extras') ?? '').split(',').filter((id) => modeloAtual?.adicionais?.some((a) => a.id === id))
  const grupos: Record<string, string> = {}
  for (const g of modeloAtual?.grupos ?? []) {
    grupos[g.id] = g.opcoes.find((o) => o.id === params.get(g.id))?.id ?? g.opcoes[0]!.id
  }
  const etapa = params.get('etapa') === 'horario' && modeloUrl ? 2 : 1

  const [aberto, setAberto] = useState<ModeloId | null>(modeloUrl)

  /** Atualiza a escolha na URL sem empilhar histórico (só a troca de etapa empilha). */
  function escolher(mudancas: Record<string, string>) {
    const prox = new URLSearchParams(params)
    for (const [k, v] of Object.entries(mudancas)) prox.set(k, v)
    setParams(prox, { replace: true, preventScrollReset: true })
  }

  function irParaEtapa(n: 1 | 2) {
    const prox = new URLSearchParams(params)
    if (n === 2) prox.set('etapa', 'horario')
    else prox.delete('etapa')
    setParams(prox, { preventScrollReset: true })
  }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [etapa])

  return (
    <main className="pagina">
      <header className={s.topo}>
        <div className={s.topoBarra}>
          {etapa === 1 ? (
            <Link to="/#exemplos" className={s.voltar}>
              ← Voltar
            </Link>
          ) : (
            <button type="button" className={s.voltar} onClick={() => irParaEtapa(1)}>
              ← Sua trança
            </button>
          )}
          <Link to="/" aria-label="Blossom Braids, início">
            <Logo cor="var(--tinta)" largura={84} />
          </Link>
        </div>
        {etapa === 1 && (
          <img className={s.mulheres} src={linhaMulheres} alt="Cinco mulheres com tranças vistas de costas" width={1170} height={546} />
        )}
      </header>

      {etapa === 1 ? (
        <EtapaTranca
          selecionado={modeloUrl}
          aberto={aberto}
          opcao={opcao}
          adicionais={adicionais}
          grupos={grupos}
          alternar={(id) => {
            if (aberto === id) {
              setAberto(null)
              return
            }
            setAberto(id)
            escolher({ modelo: id, opcao: opcaoPadrao(modeloPorId(id)).id, extras: '', ...Object.fromEntries(IDS_GRUPOS.map((g) => [g, ''])) })
          }}
          escolher={(m) => escolher(m)}
          avancar={() => irParaEtapa(2)}
        />
      ) : (
        <EtapaHorario
          modeloId={modeloUrl!}
          opcao={opcao}
          adicionais={adicionais}
          grupos={grupos}
          trocar={() => irParaEtapa(1)}
        />
      )}

      <Rodape />
    </main>
  )
}

/* ------------------------------------------------------------------ */
/* Etapa 1 · Sua trança                                                */
/* ------------------------------------------------------------------ */

interface EtapaTrancaProps {
  selecionado: ModeloId | null
  aberto: ModeloId | null
  opcao: string | null
  adicionais: readonly string[]
  grupos: Readonly<Record<string, string>>
  alternar: (id: ModeloId) => void
  escolher: (mudancas: Record<string, string>) => void
  avancar: () => void
}

function EtapaTranca({ selecionado, aberto, opcao, adicionais, grupos, alternar, escolher, avancar }: EtapaTrancaProps) {
  const orcamento = selecionado ? calcularOrcamento({ modeloId: selecionado, opcaoId: opcao, adicionais, grupos }) : null

  return (
    <section className={s.feche} aria-labelledby="feche-titulo">
      <Grao opacidade={0.16} />
      <div className={s.camada}>
        <h1 className={`${s.fecheTitulo} fraunces`} id="feche-titulo">
          Feche sua trança
        </h1>

        <ul className={s.lista}>
          {MODELOS.map((m) => {
            const estaAberto = aberto === m.id
            const preco = estaAberto && selecionado === m.id && orcamento ? `R$ ${orcamento.precoTotal}` : `R$ ${precoMinimo(m)}+`
            const painelId = `painel-${m.id}`
            return (
              <li key={m.id} className={s.item}>
                <button
                  type="button"
                  className={s.gatilho}
                  aria-expanded={estaAberto}
                  aria-controls={painelId}
                  onClick={() => alternar(m.id)}
                >
                  <span className={s.miniatura}>
                    <img src={m.foto} alt="" loading="lazy" />
                  </span>
                  <span className={s.linhaModelo}>
                    <span className={s.nomeModelo}>{m.nome}</span>
                    <span className={s.pontilhado} aria-hidden="true" />
                    <span className={s.preco}>{preco}</span>
                    <span className={s.seta}>
                      <Seta aberta={estaAberto} />
                    </span>
                  </span>
                </button>

                <div id={painelId} className={s.painel} hidden={!estaAberto}>
                  <div className={s.controle}>
                    <p className={s.rotuloControle} id={`${painelId}-op`}>
                      {m.rotuloOpcoes}
                    </p>
                    <div className={s.opcoes} role="group" aria-labelledby={`${painelId}-op`}>
                      {m.opcoes.map((op) => (
                        <button
                          key={op.id}
                          type="button"
                          className={s.tile}
                          aria-pressed={opcao === op.id}
                          onClick={() => escolher({ modelo: m.id, opcao: op.id })}
                        >
                          {op.fimTrancaY != null && (
                            <span className={s.icone}>
                              <SilhuetaComprimento fimY={op.fimTrancaY} />
                            </span>
                          )}
                          <span className={s.opcaoNome}>{op.rotulo}</span>
                          <span className={s.opcaoDelta}>R$ {op.preco}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  {m.grupos?.map((g) => (
                    <div className={s.controle} key={g.id}>
                      <p className={s.rotuloControle} id={`${painelId}-${g.id}`}>
                        {g.rotulo}
                      </p>
                      <div className={s.opcoes} role="group" aria-labelledby={`${painelId}-${g.id}`}>
                        {g.opcoes.map((op) => (
                          <button
                            key={op.id}
                            type="button"
                            className={s.tile}
                            aria-pressed={grupos[g.id] === op.id}
                            onClick={() => escolher({ modelo: m.id, [g.id]: op.id })}
                          >
                            <span className={s.opcaoNome}>{op.rotulo}</span>
                            <span className={s.opcaoDelta}>
                              {op.precoFixo != null ? `R$ ${op.precoFixo}` : op.delta ? `+R$ ${op.delta}` : 'incluso'}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                  {m.adicionais && (
                    <div className={s.controle}>
                      <p className={s.rotuloControle} id={`${painelId}-extra`}>
                        Adicional
                      </p>
                      <div className={s.opcoes} role="group" aria-labelledby={`${painelId}-extra`}>
                        {m.adicionais.map((ad) => {
                          const ligado = adicionais.includes(ad.id)
                          return (
                            <button
                              key={ad.id}
                              type="button"
                              className={s.tile}
                              aria-pressed={ligado}
                              onClick={() =>
                                escolher({
                                  modelo: m.id,
                                  extras: (ligado ? adicionais.filter((x) => x !== ad.id) : [...adicionais, ad.id]).join(','),
                                })
                              }
                            >
                              <span className={s.opcaoNome}>{ad.rotulo}</span>
                              <span className={s.opcaoDelta}>+R$ {ad.preco}</span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </li>
            )
          })}
        </ul>

        <div className={s.fecheRodape}>
          {orcamento ? (
            <>
              <p className={`${s.estimativa} fraunces`} aria-live="polite">
                {orcamento.estimativa}
              </p>
              <button type="button" className="btn btn-claro" onClick={avancar}>
                Escolher dia e horário →
              </button>
            </>
          ) : (
            <p className={s.dica}>Toque numa trança para ver as opções e o valor.</p>
          )}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Etapa 2 · Dia e horário                                             */
/* ------------------------------------------------------------------ */

type Guia = 'dia' | 'horario' | 'nome' | 'enviar'
const TEXTO_GUIA: Record<Guia, string> = {
  dia: 'Escolha o dia ↑',
  horario: 'Escolha o horário ↑',
  nome: 'Diga seu nome ↑',
  enviar: 'Pedir no WhatsApp',
}

interface EtapaHorarioProps {
  modeloId: ModeloId
  opcao: string | null
  adicionais: readonly string[]
  grupos: Readonly<Record<string, string>>
  trocar: () => void
}

function EtapaHorario({ modeloId, opcao, adicionais, grupos, trocar }: EtapaHorarioProps) {
  const [hoje] = useState(hojeIso)
  const meses = useMemo(() => mesesNavegaveis(hoje), [hoje])
  const [mesIdx, setMesIdx] = useState(0)
  const [dia, setDia] = useState<string | null>(null)
  const [hora, setHora] = useState<number | null>(null)
  const [nome, setNome] = useState('')
  const [cores, setCores] = useState('')
  const [avisoLotado, setAvisoLotado] = useState<string | null>(null)

  const titulo = useRef<HTMLHeadingElement>(null)
  const blocoHorarios = useRef<HTMLDivElement>(null)
  const botaoFinal = useRef<HTMLButtonElement>(null)
  const campoNome = useRef<HTMLInputElement>(null)
  const timerAviso = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timerAviso.current), [])

  const modelo = modeloPorId(modeloId)
  const orcamento = calcularOrcamento({ modeloId, opcaoId: opcao, adicionais, grupos })
  const duracao = orcamento.horasTotal
  const mes = meses[mesIdx]!
  const grade = montarGradeMes(mes.ano, mes.mes0, duracao, hoje)
  const livres = dia ? horariosLivres(dia, duracao, hoje) : []
  const ocupados = dia ? (BLOCOS_OCUPADOS[dia] ?? []) : []
  const nomeLimpo = nome.trim()
  const guia: Guia = !dia ? 'dia' : hora == null ? 'horario' : !nomeLimpo ? 'nome' : 'enviar'

  function limparAviso() {
    window.clearTimeout(timerAviso.current)
    setAvisoLotado(null)
  }

  function escolherDia(iso: string, lotado: boolean) {
    if (lotado) {
      setAvisoLotado(`${formatarDiaMes(iso)} está lotado. Escolha outro dia.`)
      window.clearTimeout(timerAviso.current)
      timerAviso.current = window.setTimeout(() => setAvisoLotado(null), 4000)
      return
    }
    limparAviso()
    setDia(iso)
    setHora(null)
    depoisDoRender(() => rolarOSuficiente(titulo.current, blocoHorarios.current))
  }

  function escolherHora(h: number) {
    setHora(h)
    depoisDoRender(() => rolarOSuficiente(titulo.current, botaoFinal.current))
  }

  function clicarBotaoFinal() {
    switch (guia) {
      case 'dia':
        rolarAte(titulo.current)
        return
      case 'horario':
        rolarOSuficiente(titulo.current, blocoHorarios.current)
        return
      case 'nome':
        rolarOSuficiente(titulo.current, botaoFinal.current)
        campoNome.current?.focus({ preventScroll: true })
        return
      case 'enviar':
        if (dia && hora != null) enviarPedido({ nome: nomeLimpo, cores: cores.trim(), orcamento, diaIso: dia, inicio: hora })
    }
  }

  return (
    <section className={s.agenda} aria-labelledby="agenda-titulo">
      <Grao opacidade={0.14} />
      <div className={s.camada}>
        <h1 ref={titulo} className={`${s.agendaTitulo} fraunces`} id="agenda-titulo">
          Escolha dia e horário
        </h1>

        {/* Resumo da trança (o único da tela) */}
        <div className={s.cartaoTranca}>
          <span className={s.cartaoFoto}>
            <img src={modelo.foto} alt="" />
          </span>
          <span className={s.cartaoTexto}>
            <span className={`${s.cartaoNome} fraunces`}>{modelo.nome}</span>
            <span className={s.cartaoDetalhes}>{orcamento.detalhes}</span>
            <span className={s.cartaoValor}>{orcamento.estimativa}</span>
          </span>
          <button type="button" className={s.cartaoTrocar} onClick={trocar}>
            Trocar
          </button>
        </div>

        <div className={s.calendario}>
          <div className={s.calCabecalho}>
            <span className={s.calMes}>{grade.titulo}</span>
            <div className={s.calNav}>
              <button
                type="button"
                className={s.calNavBotao}
                aria-label="Mês anterior"
                disabled={mesIdx === 0}
                onClick={() => {
                  limparAviso()
                  setMesIdx(0)
                }}
              >
                ‹
              </button>
              <button
                type="button"
                className={s.calNavBotao}
                aria-label="Próximo mês"
                disabled={mesIdx === meses.length - 1}
                onClick={() => {
                  limparAviso()
                  setMesIdx(meses.length - 1)
                }}
              >
                ›
              </button>
            </div>
          </div>
          <div className={s.calSemana} aria-hidden="true">
            {DIAS_SEMANA.map((d, i) => (
              <span key={i}>{d}</span>
            ))}
          </div>
          <div className={s.calGrade} role="group" aria-label={`Calendário de ${grade.titulo}`}>
            {Array.from({ length: grade.vazios }, (_, i) => (
              <span key={`v${i}`} className={s.calCelula} aria-hidden="true" />
            ))}
            {grade.dias.map((c) => {
              const lotado = c.estado === 'lotado'
              const classe = [
                s.calDia,
                c.estado === 'fechado' ? s.calFechado : '',
                lotado ? s.calLotado : '',
                dia === c.iso ? s.calEscolhido : '',
              ].join(' ')
              return (
                <span key={c.iso} className={s.calCelula}>
                  <button
                    type="button"
                    className={classe}
                    disabled={c.estado === 'fechado'}
                    aria-pressed={dia === c.iso}
                    aria-label={`${formatarDiaCurto(c.iso)}${lotado ? ' (lotado)' : ''}`}
                    onClick={() => escolherDia(c.iso, lotado)}
                  >
                    {c.selo && <span className={s.calSelo}>{c.selo}</span>}
                    <span className={s.calNumero}>{c.dia}</span>
                  </button>
                </span>
              )
            })}
          </div>
          <div className={s.calLegenda} aria-hidden="true">
            <span>
              <span className={s.legLotado}>25</span> lotado
            </span>
            <span>·</span>
            <span>
              <span className={s.legFechado}>22</span> fechado
            </span>
          </div>
        </div>
        <p className={s.avisoLotado} aria-live="polite" hidden={!avisoLotado}>
          {avisoLotado}
        </p>

        {dia && (
          <div ref={blocoHorarios} className={s.horarios}>
            <p className={s.horariosTitulo}>Horários de início · {formatarDiaTitulo(dia)}</p>
            {livres.length === 0 ? (
              <p className={s.horariosVazio}>Nenhum horário comporta essa duração neste dia.</p>
            ) : (
              <div className={s.horariosGrade} role="group" aria-label="Horários disponíveis">
                {livres.map((h) => (
                  <button key={h} type="button" className={s.horario} aria-pressed={hora === h} onClick={() => escolherHora(h)}>
                    {formatarHora(h)}
                  </button>
                ))}
              </div>
            )}

            <div className={s.barraDia} role="img" aria-label={`Linha do tempo do dia, das ${HORA_ABRE}h às ${HORA_FECHA}h`}>
              <div className={s.barraTrilho}>
                {ocupados.map(([a, b], i) => (
                  <span key={i} className={s.barraOcupado} style={{ left: pct(a - HORA_ABRE), width: pct(b - a) }}>
                    <Hachura id={`hachura-${dia}-${i}`} />
                  </span>
                ))}
                {hora != null && (
                  <span
                    className={`${s.barraEscolha} ${duracao <= 1 ? s.barraApertada : ''}`}
                    style={{ left: pct(hora - HORA_ABRE), width: pct(duracao) }}
                  >
                    {String(hora).padStart(2, '0')}–{String(hora + duracao).padStart(2, '0')}h
                  </span>
                )}
              </div>
              <div className={s.barraEscala} aria-hidden="true">
                <span style={{ left: 0 }}>8h</span>
                <span style={{ left: '33.3333%', transform: 'translateX(-50%)' }}>12h</span>
                <span style={{ left: '66.6667%', transform: 'translateX(-50%)' }}>16h</span>
                <span style={{ right: 0 }}>20h</span>
              </div>
              {(ocupados.length > 0 || hora != null) && (
                <div className={s.barraLegenda} aria-hidden="true">
                  {ocupados.length > 0 && (
                    <span>
                      <span className={`${s.amostra} ${s.amostraOcupado}`}>
                        <Hachura id={`legenda-${dia}`} passo={5} opacidade={0.45} espessura={1.8} />
                      </span>
                      ocupado
                    </span>
                  )}
                  {hora != null && (
                    <span>
                      <span className={`${s.amostra} ${s.amostraEscolha}`} />
                      sua trança
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        <div className={s.campo}>
          <label className={s.campoRotulo} htmlFor="nome-cliente">
            Seu nome
          </label>
          <input
            ref={campoNome}
            id="nome-cliente"
            className={s.campoNome}
            type="text"
            placeholder="Digite seu nome"
            autoComplete="name"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
        </div>

        <div className={s.campo}>
          <label className={s.campoRotulo} htmlFor="cores-cliente">
            Cores <span className={s.campoOpcional}>(opcional)</span>
          </label>
          <input
            id="cores-cliente"
            className={s.campoNome}
            type="text"
            placeholder="Ex.: preto com mechas vinho"
            value={cores}
            onChange={(e) => setCores(e.target.value)}
          />
        </div>

        <div className={s.final}>
          <button
            ref={botaoFinal}
            type="button"
            className={`btn ${guia === 'enviar' ? 'btn-escuro' : 'btn-guia'}`}
            onClick={clicarBotaoFinal}
          >
            {TEXTO_GUIA[guia]}
          </button>
          <p className={s.nota}>A Thamy confirma o horário com você no WhatsApp.</p>
          <p className={s.provisorio}>Agenda e durações provisórias.</p>
        </div>
      </div>
    </section>
  )
}
