import { Grao } from './Grao'
import { Logo } from './Logo'
import s from './Rodape.module.css'

export function Rodape() {
  return (
    <footer className={s.rodape}>
      <Grao opacidade={0.25} />
      <div className={s.conteudo}>
        <hr className={s.fio} />
        <div className={s.linha}>
          <Logo cor="var(--amarelo)" largura={118} />
          <p className={s.texto}>
            Olinda/PE ·{' '}
            <a href="https://www.instagram.com/blossom.braids__/" target="_blank" rel="noopener noreferrer">
              @blossom.braids__
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
