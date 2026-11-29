import { Onda } from '../components/Onda'
import { Cachoeira } from './landing/Cachoeira'
import { Rodape } from '../components/Rodape'
import { WhatsappFlutuante } from '../components/WhatsappFlutuante'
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
      <Cachoeira />
      <SobreThamy />
      <Onda de="var(--papel)" para="var(--amarelo)" />
      <Duvidas />
      <Rodape />
      <WhatsappFlutuante />
    </main>
  )
}
