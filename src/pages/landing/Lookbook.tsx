import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { ArcoSelo } from '../../components/ArcoSelo'
import { Estrela } from '../../components/Enfeites'
import { Grao } from '../../components/Grao'
import { MODELOS, precoMinimo } from '../../data/modelos'
import s from './Lookbook.module.css'

const TOTAL = MODELOS.length
const doisDigitos = (n: number) => String(n).padStart(2, '0')

type Vars = CSSProperties & Record<`--${string}`, string | number>

/** Carrega e decodifica a foto antes do giro, para ela não entrar em branco. */
const prontas = new Map<string, Promise<void>>()
function prepararFoto(src: string): Promise<void> {
  let p = prontas.get(src)
  if (!p) {
    const img = new Image()
    img.src = src
    p = img.decode().catch(() => undefined)
    prontas.set(src, p)
  }
  return p
}

export function Lookbook() {
  const [indice, setIndice] = useState(0)
  const [saindo, setSaindo] = useState<{ idx: number; dir: number; chave: number } | null>(null)
  const [direcao, setDirecao] = useState(1)
  const inicioToque = useRef<number | null>(null)
  const contador = useRef(0)
  const girando = useRef(false)
  const fileira = useRef<HTMLDivElement>(null)
  const modelo = MODELOS[indice]!
  const posicao = `${doisDigitos(indice + 1)}/${doisDigitos(TOTAL)}`

  // Depois que a página carrega, deixa todas as fotos prontas para as trocas.
  useEffect(() => {
    const id = window.setTimeout(() => MODELOS.forEach((m) => void prepararFoto(m.foto)), 600)
    return () => window.clearTimeout(id)
  }, [])

  // A fileira de miniaturas acompanha a foto atual (também no arrasto), sem rolar a página.
  useEffect(() => {
    const caixa = fileira.current
    const ativo = caixa?.children[indice] as HTMLElement | undefined
    if (!caixa || !ativo) return
    const alvo = ativo.offsetLeft - (caixa.clientWidth - ativo.offsetWidth) / 2
    caixa.scrollTo({ left: alvo, behavior: 'smooth' })
  }, [indice])

  /** Troca a foto grande: a atual cai para o lado em arco e a nova entra pelo outro. */
  function irPara(alvo: number, dir: number) {
    const novo = (alvo + TOTAL) % TOTAL
    if (novo === indice || girando.current) return
    girando.current = true
    window.setTimeout(() => (girando.current = false), 1000) // nunca deixa a trava presa
    const chave = ++contador.current
    void prepararFoto(MODELOS[novo]!.foto).then(() => {
      if (chave !== contador.current) return
      setSaindo({ idx: indice, dir, chave })
      setDirecao(dir)
      setIndice(novo)
    })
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
          <div
            className={s.foto}
            onTouchStart={(e) => {
              inicioToque.current = e.touches[0]?.clientX ?? null
            }}
            onTouchEnd={(e) => {
              const x0 = inicioToque.current
              const x1 = e.changedTouches[0]?.clientX
              inicioToque.current = null
              if (x0 == null || x1 == null || Math.abs(x1 - x0) < 36) return
              const dir = x1 < x0 ? 1 : -1
              irPara(indice + dir, dir)
            }}
          >
            {saindo && (
              <img
                key={`sai-${saindo.chave}`}
                className={s.fotoSai}
                style={{ '--dir': saindo.dir } as Vars}
                src={MODELOS[saindo.idx]!.foto}
                alt=""
                onAnimationEnd={() => {
                  girando.current = false
                  setSaindo((atual) => (atual?.chave === saindo.chave ? null : atual))
                }}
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
              decoding="async"
            />
          </div>
          <Estrela tamanho={54} cor="var(--laranja)" rotacao={12} className={s.estrela} />
        </div>

        <div className={s.legenda} aria-live="polite" key={`legenda-${indice}`}>
          <p className={`${s.nome} fraunces`}>{modelo.nome}</p>
          <p className={s.meta}>
            {modelo.faixa} · a partir de R$ {precoMinimo(modelo)}
          </p>
        </div>

        <div className={s.miniaturas} role="group" aria-label="Modelos de trança" ref={fileira}>
          {MODELOS.map((m, i) => (
            <button
              key={m.id}
              type="button"
              className={s.mini}
              aria-pressed={i === indice}
              aria-label={m.nome}
              onClick={() => irPara(i, i > indice ? 1 : -1)}
            >
              <span className={s.miniMoldura}>
                <img src={m.foto} alt="" loading="lazy" />
              </span>
              <span className={s.miniNome}>{m.nomeCurto}</span>
            </button>
          ))}
        </div>

        <Link to={`/agendamento?modelo=${modelo.id}`} className={`btn btn-claro ${s.cta}`}>
          Quero essa trança →
        </Link>
      </div>
    </section>
  )
}
