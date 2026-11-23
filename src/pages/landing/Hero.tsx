import ilustracao from '../../assets/hero-ilustracao-arco.webp'
import { Logo } from '../../components/Logo'
import { rolarAte } from '../../lib/rolagem'
import s from './Hero.module.css'
import { HeroTextura } from './HeroTextura'

export function Hero() {
  return (
    <section className={s.hero} aria-label="Início">
      <HeroTextura className={s.textura} />
      <div className={s.topo}>
        <Logo cor="var(--tinta-hero)" largura={118} />
        <span className={s.local}>OLINDA · PE</span>
      </div>
      <img
        className={s.ilustracao}
        src={ilustracao}
        alt="Ilustração de uma mulher de costas segurando as tranças longas com anéis dourados"
        width={1200}
        height={1490}
        fetchPriority="high"
      />
      <h1 className={`${s.titulo} fraunces`}>Deixe sua trança florescer</h1>
      <p className={s.texto}>Tranças em Olinda. Escolha o modelo e o melhor dia: a Thamy confirma pelo WhatsApp.</p>
      <a
        href="#exemplos"
        className={s.cta}
        onClick={(e) => {
          e.preventDefault()
          rolarAte(document.getElementById('lookbook-titulo'))
        }}
      >
        Marcar minha trança →
      </a>
    </section>
  )
}
