import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'

interface ArcoSeloProps {
  cor?: string
  /** Raio dos "dentes" de selo ao longo da borda. */
  dente?: number
  /** Raio dos cantos de baixo. */
  raioBase?: number
  className?: string
  style?: CSSProperties
}

type Ponto = readonly [number, number]

/** Contorno do arco (topo em meio círculo, cantos de baixo arredondados) amostrado em pontos. */
function contornoArco(x: number, y: number, w: number, h: number, rb: number): Ponto[] {
  const r = w / 2
  const pts: Ponto[] = []
  const linha = (a: Ponto, b: Ponto) => {
    const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2))
    for (let i = 0; i < n; i++) pts.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n])
  }
  const arco = (cx: number, cy: number, raio: number, de: number, ate: number) => {
    const n = Math.max(4, Math.ceil((Math.abs(ate - de) * raio) / 2))
    for (let i = 0; i < n; i++) {
      const t = de + ((ate - de) * i) / n
      pts.push([cx + raio * Math.cos(t), cy + raio * Math.sin(t)])
    }
  }
  linha([x, y + h - rb], [x, y + r])
  arco(x + r, y + r, r, Math.PI, 2 * Math.PI)
  linha([x + w, y + r], [x + w, y + h - rb])
  arco(x + w - rb, y + h - rb, rb, 0, Math.PI / 2)
  linha([x + w - rb, y + h], [x + rb, y + h])
  arco(x + rb, y + h - rb, rb, Math.PI / 2, Math.PI)
  return pts
}

/** Escolhe `n` pontos igualmente espaçados ao longo do contorno fechado. */
function espalhar(pts: Ponto[], passo: number): Ponto[] {
  const seg: number[] = []
  let total = 0
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]!
    const b = pts[(i + 1) % pts.length]!
    const d = Math.hypot(b[0] - a[0], b[1] - a[1])
    seg.push(d)
    total += d
  }
  const n = Math.max(8, Math.round(total / passo))
  const espaco = total / n
  const saida: Ponto[] = []
  let alvo = 0
  let andado = 0
  for (let i = 0; i < pts.length && saida.length < n; i++) {
    const a = pts[i]!
    const b = pts[(i + 1) % pts.length]!
    const d = seg[i]!
    while (alvo <= andado + d && saida.length < n) {
      const t = d === 0 ? 0 : (alvo - andado) / d
      saida.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
      alvo += espaco
    }
    andado += d
  }
  return saida
}

/**
 * Arco amarelo com borda de selo (círculos ao longo do contorno), usado atrás
 * das fotos de destaque. Ocupa 100% do elemento posicionado pelo pai.
 */
export function ArcoSelo({ cor = 'var(--amarelo)', dente = 7, raioBase = 20, className, style }: ArcoSeloProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const [tam, setTam] = useState<{ w: number; h: number } | null>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const medir = () => {
      const r = el.getBoundingClientRect()
      setTam((t) => (t && Math.abs(t.w - r.width) < 0.5 && Math.abs(t.h - r.height) < 0.5 ? t : { w: r.width, h: r.height }))
    }
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const forma = useMemo(() => {
    if (!tam || tam.w < dente * 4) return null
    const x = dente
    const y = dente
    const w = tam.w - dente * 2
    const h = tam.h - dente * 2
    const r = w / 2
    const rb = Math.min(raioBase, h / 4)
    const d = [
      `M${x},${y + h - rb}`,
      `L${x},${y + r}`,
      `A${r},${r} 0 0 1 ${x + w},${y + r}`,
      `L${x + w},${y + h - rb}`,
      `A${rb},${rb} 0 0 1 ${x + w - rb},${y + h}`,
      `L${x + rb},${y + h}`,
      `A${rb},${rb} 0 0 1 ${x},${y + h - rb}`,
      'Z',
    ].join(' ')
    const dentes = espalhar(contornoArco(x, y, w, h, rb), dente * 1.75)
    return { d, dentes }
  }, [tam, dente, raioBase])

  return (
    <span ref={ref} aria-hidden="true" className={className} style={{ display: 'block', ...style }}>
      {forma && tam && (
        <svg width={tam.w} height={tam.h} viewBox={`0 0 ${tam.w} ${tam.h}`} style={{ overflow: 'visible' }}>
          <path d={forma.d} fill={cor} />
          {forma.dentes.map(([cx, cy], i) => (
            <circle key={i} cx={cx.toFixed(2)} cy={cy.toFixed(2)} r={dente} fill={cor} />
          ))}
        </svg>
      )}
    </span>
  )
}
