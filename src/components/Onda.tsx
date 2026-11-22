interface OndaProps {
  /** Cor da seção de cima. */
  de: string
  /** Cor da seção de baixo. */
  para: string
  /** As ondas alternam o desenho para não repetir o mesmo recorte. */
  variante?: 'a' | 'b'
}

const DESENHOS = {
  a: [
    'M0,16 C72,28 144,4 218,16 C292,28 344,10 390,18 L390,40 L0,40 Z',
    'M0,26 C66,12 136,34 206,22 C276,10 336,30 390,18 L390,40 L0,40 Z',
  ],
  b: [
    'M0,18 C70,6 142,28 216,16 C290,4 342,26 390,14 L390,40 L0,40 Z',
    'M0,22 C68,34 138,12 210,24 C280,34 338,14 390,24 L390,40 L0,40 Z',
  ],
} as const

/** Divisória "Onda" 390x40 em duas camadas entre seções de cor chapada. */
export function Onda({ de, para, variante = 'a' }: OndaProps) {
  const [fundo, frente] = DESENHOS[variante]
  return (
    <div aria-hidden="true" style={{ background: de, height: 40, lineHeight: 0, overflow: 'hidden' }}>
      <svg viewBox="0 0 390 40" preserveAspectRatio="none" width="100%" height="40">
        <path d={fundo} fill={para} opacity={0.32} />
        <path d={frente} fill={para} />
      </svg>
    </div>
  )
}
