import fotoCachoeira from '../../assets/feedback-foto-cachoeira.webp'
import fotoDetalhes from '../../assets/feedback-foto-detalhes.webp'
import fotoKnotless from '../../assets/feedback-foto-knotless.webp'
import margarida from '../../assets/feedback-detalhe-margarida.svg'
import { Estrela } from '../../components/Enfeites'
import { Grao } from '../../components/Grao'
import s from './Feedback.module.css'

const FOTOS = [
  { src: fotoCachoeira, alt: 'Três amigas de tranças brincando na água de uma cachoeira' },
  { src: fotoDetalhes, alt: 'Maracujá, mel e búzios sobre fundo claro' },
  { src: fotoKnotless, alt: 'Mulher sorrindo de lado com knotless longas e búzios' },
]

export function Feedback() {
  return (
    <section className={s.feedback} aria-labelledby="feedback-titulo">
      <Grao opacidade={0.2} />
      <img className={s.margarida} src={margarida} alt="" aria-hidden="true" />
      <Estrela tamanho={46} cor="var(--amarelo)" rotacao={-8} className={s.estrela} />
      <div className={s.conteudo}>
        <div className={s.cabecalho}>
          <span className={s.selo}>QUEM JÁ FLORESCEU</span>
          <h2 className={`${s.titulo} fraunces`} id="feedback-titulo">
            Trabalhos reais da Thamy
          </h2>
        </div>

        <ul className={s.galeria}>
          {FOTOS.map((f) => (
            <li key={f.src}>
              <img src={f.src} alt={f.alt} loading="lazy" width={1200} height={1490} />
            </li>
          ))}
        </ul>

        <figure className={s.depoimento}>
          <span className={`${s.aspas} fraunces`} aria-hidden="true">
            “
          </span>
          <blockquote className={s.citacao}>
            Entrei na água na mesma semana e as knotless continuaram intactas. Mão leve demais e acabamento impecável!
          </blockquote>
          <figcaption className={s.assinatura}>Camila R. · Knotless com Búzios · Olinda</figcaption>
        </figure>
      </div>
    </section>
  )
}
