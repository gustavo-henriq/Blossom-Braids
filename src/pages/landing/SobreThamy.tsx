import { ArcoSelo } from '../../components/ArcoSelo'
import { Estrela, Petala, Semente } from '../../components/Enfeites'
import { Grao } from '../../components/Grao'
import fotoThamy from '../../assets/thamy-retrato.webp'
import s from './SobreThamy.module.css'

export function SobreThamy() {
  return (
    <section className={s.thamy} id="sobre-thamy" aria-labelledby="thamy-titulo">
      <Grao opacidade={0.2} />
      <Semente tamanho={22} rotacao={-24} className={s.sementeTopo} />
      <Petala tamanho={26} rotacao={38} className={s.petalaTopo} />
      <Semente tamanho={18} rotacao={30} className={s.sementeBase} />

      <div className={s.conteudo}>
        <div className={s.fotoArea}>
          <ArcoSelo className={s.arco} raioBase={14} />
          <img
            className={s.fotoReal}
            src={fotoThamy}
            alt="Thamy sorrindo no Alto da Sé, em Olinda, com tranças longas acobreadas"
            width={528}
            height={672}
            loading="lazy"
          />
          <Estrela tamanho={38} cor="var(--laranja)" rotacao={10} className={s.estrela} />
        </div>

        <div className={s.bio}>
          <h2 className={`${s.titulo} fraunces`} id="thamy-titulo">
            Oi, eu sou a Thamy
          </h2>
          <p className={s.texto}>
            Trancista há 6 anos, atendo em Amaro Branco - Olinda. Minha grande paixão é florescer sua beleza e meu maior
            prazer é ver vocês se amando a cada nova trança!
          </p>
          <span className={s.selo}>OLINDA · PE · HORA MARCADA</span>
        </div>
      </div>
    </section>
  )
}
