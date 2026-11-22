import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import linhaMulheres from '../assets/linha-mulheres.webp'
import { Grao } from '../components/Grao'
import { Logo } from '../components/Logo'
import { Onda } from '../components/Onda'
import { Rodape } from '../components/Rodape'
import {
  BLOCOS_OCUPADOS,
  HORA_ABRE,
  HORA_FECHA,
  cabeNoDia,
  formatarDiaCurto,
  formatarDiaMes,
  formatarDiaTitulo,
  formatarHora,
  hojeIso,
  horariosLivres,
  mesesNavegaveis,
  montarGradeMes,
} from '../data/agenda'
import {
  COMPRIMENTOS,
  COMPRIMENTO_PADRAO,
  ESPESSURAS,
  ESPESSURA_PADRAO,
  MODELOS,
  acharModelo,
  type ComprimentoId,
  type EspessuraId,
  type ModeloId,
} from '../data/modelos'
import { calcularOrcamento, type Escolha } from '../lib/preco'
import { depoisDoRender, reduzMovimento, rolarAte, rolarOSuficiente } from '../lib/rolagem'
import { enviarPedido } from '../lib/whatsapp'
import s from './agendamento/Agendamento.module.css'
import { GradeEspessura, Hachura, Seta, SilhuetaComprimento } from './agendamento/Desenhos'

const DIAS_SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']
const pct = (horas: number) => `${((horas / (HORA_FECHA - HORA_ABRE)) * 100).toFixed(4)}%`

type Guia = 'modelo' | 'dia' | 'horario' | 'nome' | 'enviar'

export function Agendamento() {
  const [params] = useSearchParams()
  const preSelecionado = acharModelo(params.get('modelo'))?.id ?? null
  const [hoje] = useState(hojeIso)
  const meses = useMemo(() => mesesNavegaveis(hoje), [hoje])

  const [selecionado, setSelecionado] = useState<ModeloId | null>(preSelecionado)
  const [aberto, setAberto] = useState<ModeloId | null>(preSelecionado)
  const [espessura, setEspessura] = useState<EspessuraId>(ESPESSURA_PADRAO)
  const [comprimento, setComprimento] = useState<ComprimentoId>(COMPRIMENTO_PADRAO)
  const [mesIdx, setMesIdx] = useState(0)
  const [dia, setDia] = useState<string | null>(null)
  const [hora, setHora] = useState<number | null>(null)
  const [nome, setNome] = useState('')
  const [avisoLotado, setAvisoLotado] = useState<string | null>(null)
  const [destaque, setDestaque] = useState(false)

  const tituloFeche = useRef<HTMLHeadingElement>(null)
  const tituloAgenda = useRef<HTMLHeadingElement>(null)
  const blocoHorarios = useRef<HTMLDivElement>(null)
  const botaoFinal = useRef<HTMLButtonElement>(null)
  const campoNome = useRef<HTMLInputElement>(null)
  const timerAviso = useRef<number | undefined>(undefined)
  const timerDestaque = useRef<number | undefined>(undefined)

  useEffect(
    () => () => {
      window.clearTimeout(timerAviso.current)
      window.clearTimeout(timerDestaque.current)
    },
    [],
  )

  const orcamento = selecionado ? calcularOrcamento({ modeloId: selecionado, espessura, comprimento }) : null
  const duracao = orcamento?.horasTotal ?? 1
  const mes = meses[mesIdx]!
  const grade = montarGradeMes(mes.ano, mes.mes0, duracao, hoje)
  const livres = selecionado && dia ? horariosLivres(dia, duracao, hoje) : []
  const nomeLimpo = nome.trim()

  const guia: Guia = !selecionado ? 'modelo' : !dia ? 'dia' : hora == null ? 'horario' : !nomeLimpo ? 'nome' : 'enviar'
  const textoGuia: Record<Guia, string> = {
    modelo: 'Escolha a trança ↑',
    dia: 'Escolha o dia ↑',
    horario: 'Escolha o horário ↑',
    nome: 'Diga seu nome ↑',
    enviar: 'Pedir no WhatsApp',
  }

  /** Mudou modelo/espessura/comprimento: o horário escolhido some se a nova duração não couber. */
  function aplicarEscolha(nova: Escolha) {
    setSelecionado(nova.modeloId)
    setEspessura(nova.espessura)
    setComprimento(nova.comprimento)
    if (dia && hora != null && !cabeNoDia(dia, hora, calcularOrcamento(nova).horasTotal, hoje)) setHora(null)
  }

  function alternarModelo(id: ModeloId) {
    if (aberto === id) {
      setAberto(null)
      return
    }
    setAberto(id)
    aplicarEscolha({ modeloId: id, espessura: ESPESSURA_PADRAO, comprimento: COMPRIMENTO_PADRAO })
  }

  function limparAviso() {
    window.clearTimeout(timerAviso.current)
    setAvisoLotado(null)
  }

  function destacarLista() {
    window.clearTimeout(timerDestaque.current)
    setDestaque(false)
    depoisDoRender(() => {
      setDestaque(true)
      timerDestaque.current = window.setTimeout(() => setDestaque(false), reduzMovimento() ? 1200 : 950)
    })
  }

  function irParaModelos() {
    rolarAte(tituloFeche.current)
    destacarLista()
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
    depoisDoRender(() => rolarOSuficiente(tituloAgenda.current, blocoHorarios.current))
  }

  function escolherHora(h: number) {
    setHora(h)
    depoisDoRender(() => rolarOSuficiente(tituloAgenda.current, botaoFinal.current))
  }

  function clicarBotaoFinal() {
    switch (guia) {
      case 'modelo':
        irParaModelos()
        return
      case 'dia':
        rolarAte(tituloAgenda.current)
        return
      case 'horario':
        rolarOSuficiente(tituloAgenda.current, blocoHorarios.current)
        return
      case 'nome':
        rolarOSuficiente(tituloAgenda.current, botaoFinal.current)
        campoNome.current?.focus({ preventScroll: true })
        return
      case 'enviar':
        if (orcamento && dia && hora != null) enviarPedido({ nome: nomeLimpo, orcamento, diaIso: dia, inicio: hora })
    }
  }

  const travado = !selecionado
  const ocupados = dia ? (BLOCOS_OCUPADOS[dia] ?? []) : []

  return (
    <main className="pagina">
      {/* TOPO amarelo + fileira de mulheres sobre a linha de tinta */}
      <header className={s.topo}>
        <div className={s.topoBarra}>
          <Link to="/#exemplos" className={s.voltar}>
            ← Voltar
          </Link>
          <Link to="/" aria-label="Blossom Braids, início">
            <Logo cor="var(--tinta)" largura={84} />
          </Link>
        </div>
        <img
          className={s.mulheres}
          src={linhaMulheres}
          alt="Cinco mulheres com tranças vistas de costas"
          width={1170}
          height={546}
        />
      </header>

      {/* FECHE SUA TRANÇA (teal escuro) */}
      <section className={s.feche} aria-labelledby="feche-titulo">
        <Grao opacidade={0.16} />
        <div className={s.camada}>
          <h1 ref={tituloFeche} className={`${s.fecheTitulo} fraunces`} id="feche-titulo">
            Feche sua trança
          </h1>

          <ul className={`${s.lista} ${destaque ? s.listaDestaque : ''}`}>
            {MODELOS.map((m) => {
              const estaAberto = aberto === m.id
              const preco = estaAberto && orcamento ? `R$ ${orcamento.precoTotal}` : `R$ ${m.precoBase}+`
              const painelId = `painel-${m.id}`
              return (
                <li key={m.id} className={s.item}>
                  <button
                    type="button"
                    className={s.gatilho}
                    aria-expanded={estaAberto}
                    aria-controls={painelId}
                    onClick={() => alternarModelo(m.id)}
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
                      <p className={s.rotuloControle} id={`${painelId}-esp`}>
                        Espessura
                      </p>
                      <div className={s.opcoes} role="group" aria-labelledby={`${painelId}-esp`}>
                        {ESPESSURAS.map((e) => (
                          <button
                            key={e.id}
                            type="button"
                            className={s.tile}
                            aria-pressed={espessura === e.id}
                            onClick={() => aplicarEscolha({ modeloId: m.id, espessura: e.id, comprimento })}
                          >
                            <GradeEspessura lado={e.grade} />
                            <span className={s.opcaoNome}>{e.rotulo}</span>
                            <span className={s.opcaoDelta}>{e.delta}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className={s.controle}>
                      <p className={s.rotuloControle} id={`${painelId}-comp`}>
                        Comprimento
                      </p>
                      <div className={s.opcoes} role="group" aria-labelledby={`${painelId}-comp`}>
                        {COMPRIMENTOS.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            className={s.tile}
                            aria-pressed={comprimento === c.id}
                            onClick={() => aplicarEscolha({ modeloId: m.id, espessura, comprimento: c.id })}
                          >
                            <span className={s.silhueta}>
                              <SilhuetaComprimento fimY={c.fimTrancaY} />
                            </span>
                            <span className={s.opcaoNome}>{c.rotulo}</span>
                            <span className={s.opcaoDelta}>{c.delta}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>

          {orcamento && (
            <div className={s.fecheRodape}>
              <p className={`${s.estimativa} fraunces`} aria-live="polite">
                {orcamento.estimativa}
              </p>
              <button type="button" className="btn btn-claro" onClick={() => rolarAte(tituloAgenda.current)}>
                Escolher dia e horário ↓
              </button>
            </div>
          )}
        </div>
      </section>

      <Onda de="var(--teal)" para="var(--papel)" variante="b" />

      {/* AGENDA (creme) */}
      <section className={s.agenda} aria-labelledby="agenda-titulo">
        <Grao opacidade={0.14} />
        <div className={s.camada}>
          <h2 ref={tituloAgenda} className={`${s.agendaTitulo} fraunces`} id="agenda-titulo">
            Escolha dia e horário
          </h2>

          <div className={s.calendarioArea}>
            <div className={`${s.calendario} ${travado ? s.travado : ''}`} inert={travado} aria-hidden={travado}>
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
            {travado && (
              <button type="button" className={s.calTrava} onClick={irParaModelos}>
                Escolha a trança primeiro ↑
              </button>
            )}
          </div>
          <p className={s.avisoLotado} aria-live="polite" hidden={!avisoLotado}>
            {avisoLotado}
          </p>

          {selecionado && dia && (
            <div ref={blocoHorarios} className={s.horarios}>
              <p className={s.horariosTitulo}>Horários de início · {formatarDiaTitulo(dia)}</p>
              {livres.length === 0 ? (
                <p className={s.horariosVazio}>Nenhum horário comporta essa duração neste dia.</p>
              ) : (
                <div className={s.horariosGrade} role="group" aria-label="Horários disponíveis">
                  {livres.map((h) => (
                    <button
                      key={h}
                      type="button"
                      className={s.horario}
                      aria-pressed={hora === h}
                      onClick={() => escolherHora(h)}
                    >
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

          {selecionado && (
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
          )}

          <div className={s.final}>
            {orcamento && (
              <div className={s.resumo}>
                <p className={`${s.resumoLinha} fraunces`}>{orcamento.descricao}</p>
                <p className={s.resumoMeta}>
                  {[dia && formatarDiaCurto(dia), hora != null && formatarHora(hora), orcamento.estimativa]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
            )}
            <button
              ref={botaoFinal}
              type="button"
              className={`btn ${guia === 'enviar' ? 'btn-escuro' : 'btn-guia'}`}
              onClick={clicarBotaoFinal}
            >
              {textoGuia[guia]}
            </button>
            <p className={s.nota}>A Thamy confirma o horário com você no WhatsApp.</p>
            <p className={s.provisorio}>Valores e agenda provisórios.</p>
          </div>
        </div>
      </section>

      <Rodape />
    </main>
  )
}
