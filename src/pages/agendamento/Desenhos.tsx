import s from './Agendamento.module.css'

/** Grade de repartições que mostra a espessura (2x2, 3x3, 5x5). */
export function GradeEspessura({ lado }: { lado: 2 | 3 | 5 }) {
  return (
    <span
      className={s.grade}
      aria-hidden="true"
      style={{ gridTemplateColumns: `repeat(${lado}, 1fr)`, gridTemplateRows: `repeat(${lado}, 1fr)`, gap: lado === 5 ? 1 : 1.5 }}
    >
      {Array.from({ length: lado * lado }, (_, i) => (
        <span key={i} className={s.gradeCelula} />
      ))}
    </span>
  )
}

/** Silhueta de costas com a trança terminando na altura do comprimento. */
export function SilhuetaComprimento({ fimY }: { fimY: number }) {
  const fios: Array<[number, number, number]> = [
    [17.5, 8.5, 17],
    [19.8, 7.5, 19.5],
    [22, 7, 22],
    [24.2, 7.5, 24.5],
    [26.5, 8.5, 27],
  ]
  return (
    <svg width="36" height="38" viewBox="0 0 44 46" fill="none" aria-hidden="true">
      <circle className={s.corpo} cx="22" cy="8.5" r="4.5" stroke="#5e3d2a" strokeWidth="1.2" />
      <path
        className={s.corpo}
        d="M19.5 13 L19.5 15 C15 15.5 10.5 17 9.5 20 L11 30 L13.5 30 L14.5 22 L15.5 31 C15.5 35 12.5 39 12.5 44 L31.5 44 C31.5 39 28.5 35 28.5 31 L29.5 22 L30.5 30 L33 30 L34.5 20 C33.5 17 29 15.5 24.5 15 L24.5 13"
        stroke="#5e3d2a"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <line x1="12" y1={fimY} x2="32" y2={fimY} stroke="#5e3d2a" strokeWidth="0.9" strokeDasharray="1.8 1.8" />
      {fios.map(([x1, y1, x2]) => (
        <line key={x1} x1={x1} y1={y1} x2={x2} y2={fimY} stroke="#2a160e" strokeWidth="1.6" strokeLinecap="round" />
      ))}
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
