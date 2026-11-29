import fotoBox from '../../assets/feedback-trabalho-box.webp'
import fotoFulani from '../../assets/feedback-trabalho-fulani.webp'
import fotoNago from '../../assets/feedback-trabalho-nago.webp'
import margarida from '../../assets/feedback-detalhe-margarida.svg'
import { Estrela } from '../../components/Enfeites'
import { Grao } from '../../components/Grao'
import s from './Feedback.module.css'

const FOTOS = [
  { src: fotoBox, alt: 'Cliente sorrindo com box braids vinho e preto, feitas pela Thamy' },
  { src: fotoFulani, alt: 'Cliente sentada com fulani braids e cachos longos, feitas pela Thamy' },
  { src: fotoNago, alt: 'Nagô masculina com desenho ondulado, feita pela Thamy' },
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
            Passei 9 semanas com as tranças, sei que não é o tempo adequado mas elas ainda estavam INTACTAS!!! Realmente
            eu só tirei pq a raiz cresceu mas o comprimento inteiro ainda estava perfeito!!!
          </blockquote>
          <figcaption className={s.assinatura}>Raissa B.</figcaption>
        </figure>
      </div>
    </section>
  )
}
