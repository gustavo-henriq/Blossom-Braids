import { ArcoSelo } from '../../components/ArcoSelo'
import { Estrela, Petala, Semente } from '../../components/Enfeites'
import { Grao } from '../../components/Grao'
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
          {/* PROVISÓRIO: trocar pela foto real da Thamy. */}
          <div className={s.foto} role="img" aria-label="Espaço para a foto da Thamy">
            <svg width="20" height="24" viewBox="0 0 20 24" fill="none" aria-hidden="true">
              <ellipse cx="10" cy="12" rx="6.2" ry="8.8" stroke="currentColor" strokeWidth="1.8" />
              <line x1="10" y1="6.2" x2="10" y2="17.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              <line x1="7.5" y1="8.8" x2="12.5" y2="8.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              <line x1="7.2" y1="11" x2="12.8" y2="11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              <line x1="7.2" y1="13" x2="12.8" y2="13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              <line x1="7.5" y1="15.2" x2="12.5" y2="15.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            <span className={s.fotoRotulo}>
              Foto real
              <br />
              da Thamy
            </span>
          </div>
          <Estrela tamanho={38} cor="var(--laranja)" rotacao={10} className={s.estrela} />
        </div>

        <div className={s.bio}>
          <h2 className={`${s.titulo} fraunces`} id="thamy-titulo">
            Oi, eu sou a Thamy
          </h2>
          <p className={s.texto}>
            Trancista em Olinda há 6 anos. Raiz leve, divisão limpa e acabamento feito pra durar na praia, na cachoeira
            e no dia a dia.
          </p>
          <span className={s.selo}>OLINDA · PE · HORA MARCADA</span>
        </div>
      </div>
    </section>
  )
}
