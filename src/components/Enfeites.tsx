import type { CSSProperties } from 'react'

interface EnfeiteProps {
  tamanho: number
  cor?: string
  rotacao?: number
  className?: string
  style?: CSSProperties
}

function pontasEstrela(pontas: number, externo: number, interno: number): string {
  const pts: string[] = []
  for (let i = 0; i < pontas * 2; i++) {
    const raio = i % 2 === 0 ? externo : interno
    const a = (Math.PI * i) / pontas - Math.PI / 2
    pts.push(`${(50 + raio * Math.cos(a)).toFixed(2)},${(50 + raio * Math.sin(a)).toFixed(2)}`)
  }
  return pts.join(' ')
}

const ESTRELA_9 = pontasEstrela(9, 50, 31)

/** Estrela de 9 pontas (acabamento "média"). */
export function Estrela({ tamanho, cor = 'var(--amarelo)', rotacao = 0, className, style }: EnfeiteProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={tamanho}
      height={tamanho}
      viewBox="0 0 100 100"
      style={{ transform: rotacao ? `rotate(${rotacao}deg)` : undefined, ...style }}
    >
      <polygon points={ESTRELA_9} fill={cor} />
    </svg>
  )
}

/** Semente de maracujá: caroço de tinta com polpa laranja em volta (como na hero). */
export function Semente({ tamanho, rotacao = 0, className, style }: Omit<EnfeiteProps, 'cor'>) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={tamanho * 0.78}
      height={tamanho}
      viewBox="0 0 28 36"
      style={{ transform: `rotate(${rotacao}deg)`, ...style }}
    >
      <ellipse cx="14" cy="18" rx="13" ry="17" fill="#f6a93b" />
      <ellipse cx="14" cy="18" rx="7" ry="10.5" fill="#2a160e" />
      <ellipse cx="11.6" cy="13.5" rx="1.8" ry="2.6" fill="#fff7ea" opacity="0.55" />
    </svg>
  )
}

/** Pétala de margarida solta. */
export function Petala({ tamanho, rotacao = 0, className, style }: Omit<EnfeiteProps, 'cor'>) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={tamanho * 0.6}
      height={tamanho}
      viewBox="0 0 24 40"
      style={{ transform: `rotate(${rotacao}deg)`, ...style }}
    >
      <path d="M12 1 C21 9 23 25 18 33 C15.5 38 8.5 38 6 33 C1 25 3 9 12 1 Z" fill="#fff7ea" />
    </svg>
  )
}
