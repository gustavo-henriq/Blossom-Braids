import { useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { ArcoSelo } from '../../components/ArcoSelo'
import { Estrela } from '../../components/Enfeites'
import { Grao } from '../../components/Grao'
import { MODELOS } from '../../data/modelos'
import s from './Lookbook.module.css'

const TOTAL = MODELOS.length
const PASSO = 360 / TOTAL // graus entre uma trança e outra na roda
const doisDigitos = (n: number) => String(n).padStart(2, '0')

/** Caminho mais curto na roda: de -TOTAL/2 a +TOTAL/2 passos. */
function passosAte(de: number, para: number) {
  let d = (((para - de) % TOTAL) + TOTAL) % TOTAL
  if (d > TOTAL / 2) d -= TOTAL
  return d
}

// Geometria da roda (px): raio do disco e raio onde as miniaturas ficam.
const RAIO_DISCO = 230
const RAIO_TRANCAS = 172
const DENTE = 7
const N_DENTES = Math.round((2 * Math.PI * RAIO_DISCO) / (DENTE * 1.75))
const DENTES: Array<readonly [number, number]> = Array.from({ length: N_DENTES }, (_, i) => {
  const a = (i / N_DENTES) * 2 * Math.PI
  return [RAIO_DISCO * Math.cos(a), RAIO_DISCO * Math.sin(a)] as const
})

type Vars = CSSProperties & Record<`--${string}`, string | number>

export function Lookbook() {
  const [indice, setIndice] = useState(0)
  const [giro, setGiro] = useState(0)
  const [saindo, setSaindo] = useState<{ idx: number; dir: number; chave: number } | null>(null)
  const [direcao, setDirecao] = useState(1)
  const inicioToque = useRef<number | null>(null)
  const contador = useRef(0)
  const modelo = MODELOS[indice]!
  const posicao = `${doisDigitos(indice + 1)}/${doisDigitos(TOTAL)}`

  function irPara(alvo: number) {
    const d = passosAte(indice, alvo)
    if (d === 0) return
    const dir = Math.sign(d)
    contador.current += 1
    setSaindo({ idx: indice, dir, chave: contador.current })
    setDirecao(dir)
    setIndice((alvo + TOTAL) % TOTAL)
    setGiro((g) => g - d * PASSO)
  }

  const toque = {
    onTouchStart: (e: React.TouchEvent) => {
      inicioToque.current = e.touches[0]?.clientX ?? null
    },
    onTouchEnd: (e: React.TouchEvent) => {
      const x0 = inicioToque.current
      const x1 = e.changedTouches[0]?.clientX
      inicioToque.current = null
      if (x0 == null || x1 == null || Math.abs(x1 - x0) < 36) return
      irPara(indice + (x1 < x0 ? 1 : -1))
    },
  }

  return (
    <section className={s.lookbook} id="exemplos" aria-labelledby="lookbook-titulo">
      <Grao opacidade={0.16} />
      <div className={s.conteudo}>
        <header className={s.cabecalho}>
          <h2 className={`${s.titulo} fraunces`} id="lookbook-titulo">
            Qual trança é a sua?
          </h2>
          <span className={s.indice} aria-hidden="true">
            {posicao}
          </span>
        </header>

        <div className={s.palco}>
          <ArcoSelo className={s.arco} />
          <div className={s.foto} {...toque}>
            {saindo && (
              <img
                key={`sai-${saindo.chave}`}
                className={s.fotoSai}
                style={{ '--dir': saindo.dir } as Vars}
                src={MODELOS[saindo.idx]!.foto}
                alt=""
                onAnimationEnd={() => setSaindo((atual) => (atual?.chave === saindo.chave ? null : atual))}
              />
            )}
            <img
              key={`entra-${indice}`}
              className={saindo ? s.fotoEntra : undefined}
              style={{ '--dir': direcao } as Vars}
              src={modelo.foto}
              alt={`${modelo.nome} (${indice + 1} de ${TOTAL})`}
              width={1200}
              height={1490}
            />
          </div>
          <Estrela tamanho={54} cor="var(--laranja)" rotacao={12} className={s.estrela} />
        </div>

        <div className={s.legenda} aria-live="polite">
          <p className={`${s.nome} fraunces`}>{modelo.nome}</p>
          <p className={s.meta}>
            {modelo.faixa} · a partir de R$ {modelo.precoBase}
            {modelo.unissex ? ' · unissex' : ''}
          </p>
        </div>

        {/* Roda: o disco gira até a trança escolhida ficar no topo. */}
        <div className={s.roda} {...toque} role="group" aria-label="Modelos de trança">
          <div className={s.disco} style={{ transform: `translateX(-50%) rotate(${giro}deg)` }}>
            <svg
              className={s.discoDesenho}
              width={(RAIO_DISCO + DENTE) * 2}
              height={(RAIO_DISCO + DENTE) * 2}
              viewBox={`${-RAIO_DISCO - DENTE} ${-RAIO_DISCO - DENTE} ${(RAIO_DISCO + DENTE) * 2} ${(RAIO_DISCO + DENTE) * 2}`}
              aria-hidden="true"
            >
              <circle r={RAIO_DISCO} fill="var(--amarelo)" />
              {DENTES.map(([x, y], i) => (
                <circle key={i} cx={x.toFixed(2)} cy={y.toFixed(2)} r={DENTE} fill="var(--amarelo)" />
              ))}
              <circle r={RAIO_TRANCAS} fill="none" stroke="var(--tinta)" strokeWidth={1.5} strokeDasharray="2 7" strokeLinecap="round" opacity={0.45} />
            </svg>
            {MODELOS.map((m, i) => {
              const angulo = i * PASSO
              const distancia = Math.abs(passosAte(indice, i))
              const ativa = distancia === 0
              const visivel = distancia <= 1
              return (
                <button
                  key={m.id}
                  type="button"
                  className={s.tranca}
                  style={{
                    transform: `rotate(${angulo}deg) translateY(${-RAIO_TRANCAS}px)`,
                  }}
                  aria-pressed={ativa}
                  aria-label={m.nome}
                  aria-hidden={!visivel}
                  tabIndex={visivel ? 0 : -1}
                  onClick={() => irPara(i)}
                >
                  <span className={s.trancaFoto}>
                    <img src={m.foto} alt="" loading="lazy" />
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <Link to={`/agendamento?modelo=${modelo.id}`} className={`btn btn-claro ${s.cta}`}>
          Quero essa trança →
        </Link>
      </div>
    </section>
  )
}
