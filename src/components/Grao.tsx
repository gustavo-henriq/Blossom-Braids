import grao from '../assets/grao-respiro.webp'

/**
 * Grão de papel sobre a cor da seção (acabamento "média").
 * Fica atrás do conteúdo: a seção precisa de `position: relative; isolation: isolate`
 * e o conteúdo, de `position: relative; z-index: 1`.
 */
export function Grao({ opacidade }: { opacidade: number }) {
  return (
    <span
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        backgroundImage: `url(${grao})`,
        backgroundSize: '200px 200px',
        backgroundRepeat: 'repeat',
        mixBlendMode: 'overlay',
        opacity: opacidade,
      }}
    />
  )
}
