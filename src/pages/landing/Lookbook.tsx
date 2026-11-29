import { useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { ArcoSelo } from '../../components/ArcoSelo'
import { Estrela } from '../../components/Enfeites'
import { Grao } from '../../components/Grao'
import { MODELOS, precoMinimo } from '../../data/modelos'
import s from './Lookbook.module.css'

const TOTAL = MODELOS.length
const doisDigitos = (n: number) => String(n).padStart(2, '0')

type Vars = CSSProperties & Record<`--${string}`, string | number>

export function Lookbook() {
  const [indice, setIndice] = useState(0)
  const [saindo, setSaindo] = useState<{ idx: number; dir: number; chave: number } | null>(null)
  const [direcao, setDirecao] = useState(1)
  const inicioToque = useRef<number | null>(null)
  const contador = useRef(0)
  const modelo = MODELOS[indice]!
  const posicao = `${doisDigitos(indice + 1)}/${doisDigitos(TOTAL)}`

  /** Troca a foto grande: a atual cai para o lado em arco e a nova entra pelo outro. */
  function irPara(alvo: number, dir: number) {
    const novo = (alvo + TOTAL) % TOTAL
    if (novo === indice) return
    contador.current += 1
    setSaindo({ idx: indice, dir, chave: contador.current })
    setDirecao(dir)
    setIndice(novo)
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
            {modelo.faixa} · a partir de R$ {precoMinimo(modelo)}
          </p>
        </div>

        <div className={s.miniaturas} role="group" aria-label="Modelos de trança">
          {MODELOS.map((m, i) => (
            <button
              key={m.id}
              type="button"
              className={s.mini}
              aria-pressed={i === indice}
              aria-label={m.nome}
              onClick={(e) => {
                e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
                irPara(i, i > indice ? 1 : -1)
              }}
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
