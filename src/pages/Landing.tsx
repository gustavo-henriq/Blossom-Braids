import cachoeira from '../assets/cachoeira-guache.webp'
import { Onda } from '../components/Onda'
import { Rodape } from '../components/Rodape'
import { Duvidas } from './landing/Duvidas'
import { Feedback } from './landing/Feedback'
import { Hero } from './landing/Hero'
import { Lookbook } from './landing/Lookbook'
import { SobreThamy } from './landing/SobreThamy'

export function Landing() {
  return (
    <main className="pagina">
      <Hero />
      <Onda de="var(--amarelo)" para="var(--teal)" />
      <Lookbook />
      <Onda de="var(--teal)" para="var(--laranja)" variante="b" />
      <Feedback />
      <Onda de="var(--laranja)" para="var(--teal)" />
      <img
        src={cachoeira}
        alt="Pintura em guache de uma cachoeira entre pedras com musgo"
        loading="lazy"
        style={{ width: '100%', height: 188, objectFit: 'cover', background: 'var(--teal)' }}
      />
      <SobreThamy />
      <Onda de="var(--papel)" para="var(--amarelo)" />
      <Duvidas />
      <Rodape />
    </main>
  )
}
