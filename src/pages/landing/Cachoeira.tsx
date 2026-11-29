import { useEffect, useRef } from 'react'
import poster from '../../assets/cachoeira-poster.webp'
import videoMp4 from '../../assets/cachoeira.mp4'
import videoWebm from '../../assets/cachoeira.webm'
import s from './Cachoeira.module.css'

/**
 * Pintura em guache da cachoeira, animada (Veo a partir da pintura original): as tranças das três
 * mulheres balançam ao vento e a água corre. Vídeo mudo em loop (o fim emenda no começo).
 * Só carrega perto da tela e pausa fora dela; com movimento reduzido, fica a pintura parada.
 */
export function Cachoeira() {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const olho = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada) return
        if (entrada.isIntersecting) {
          if (video.preload !== 'auto') {
            video.preload = 'auto'
            video.load()
          }
          void video.play().catch(() => undefined)
        } else {
          video.pause()
        }
      },
      { rootMargin: '200px 0px' },
    )
    olho.observe(video)
    return () => olho.disconnect()
  }, [])

  return (
    <div className={s.faixa}>
      <div className={s.quadro}>
        <video
          ref={ref}
          className={s.video}
          poster={poster}
          muted
          loop
          playsInline
          preload="none"
          aria-label="Pintura em guache de uma cachoeira; três mulheres negras de biquíni, de costas, sentadas na pedra, olham a água cair com as tranças ao vento"
        >
          <source src={videoWebm} type="video/webm" />
          <source src={videoMp4} type="video/mp4" />
        </video>
      </div>
    </div>
  )
}
