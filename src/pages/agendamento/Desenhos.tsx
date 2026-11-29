import s from './Agendamento.module.css'

const TINTA = '#2a160e'
const TINTA_2 = '#5e3d2a'

/**
 * Silhueta de costas: cabeça de tranças e as tranças descendo até o ombro,
 * a cintura ou o bumbum, com um tracinho marcando onde terminam.
 */
export function SilhuetaComprimento({ fimY }: { fimY: number }) {
  const fios = [14.6, 17.3, 20, 22.7, 25.4]
  return (
    <svg width="30" height="42" viewBox="0 0 40 56" fill="none" aria-hidden="true">
      <path
        className={s.corpo}
        d="M17.5 12 L17.5 14.5 C11 15 6.5 16.5 6.5 21 C6.5 25 10.5 27 11.5 31 C12 34 8 37 8 42 C8 46 9.5 50 10 54 L30 54 C30.5 50 32 46 32 42 C32 37 28 34 28.5 31 C29.5 27 33.5 25 33.5 21 C33.5 16.5 29 15 22.5 14.5 L22.5 12 Z"
        stroke={TINTA_2}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {fios.map((x, i) => {
        const abre = (x - 20) * 0.35
        return (
          <path
            key={x}
            d={`M${x} 8 Q${x + abre * 0.4} ${(8 + fimY) / 2} ${x + abre} ${fimY}`}
            stroke={TINTA}
            strokeWidth={i === 2 ? 2.2 : 2}
            strokeLinecap="round"
          />
        )
      })}
      <circle cx="20" cy="7" r="6" fill={TINTA} />
      <path d={`M2 ${fimY} H8 M32 ${fimY} H38`} stroke="var(--laranja)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}

export function Seta({ aberta }: { aberta: boolean }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d={aberta ? 'M2.5 7.5L6 4L9.5 7.5' : 'M2.5 4.5L6 8L9.5 4.5'}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Hachura de "ocupado" na barra do dia. */
export function Hachura({ id, passo = 6, opacidade = 0.35, espessura = 2 }: { id: string; passo?: number; opacidade?: number; espessura?: number }) {
  return (
    <svg width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <pattern id={id} width={passo} height={passo} patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2={passo} stroke="#5e3d2a" strokeOpacity={opacidade} strokeWidth={espessura} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}
