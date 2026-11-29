import { useEffect, useRef } from 'react'
import tranca1 from '../../assets/cachoeira-tranca-1.webp'
import tranca2 from '../../assets/cachoeira-tranca-2.webp'
import tranca3 from '../../assets/cachoeira-tranca-3.webp'

/**
 * Tranças das três mulheres, recortadas da pintura e desenhadas por cima da versão "sem tranças".
 *
 * Cada trança vira uma corrente de trechos presa na nuca (como os "bones" de animação 2D):
 * a imagem é uma malha que acompanha a linha central do leque de mechas e dobra junto com a
 * corrente. Cada trecho gira só um pouco em relação ao anterior, então a trança CURVA em vez de
 * girar inteira; a ponta segue a raiz com atraso (chicote) e uma onda percorre o fio, mais forte
 * na ponta.
 *
 * Loop de 7s: caída nas costas -> o vento levanta (passa um pouco do ponto) -> fica uns 3s no ar
 * balançando nas rajadas -> desce de novo. Coordenadas no espaço da pintura (1200x675).
 */
const TRANCAS = [
  { src: tranca1, x: 308, y: 385, w: 81, h: 90, pivo: [324, 413], cabeca: [323, 399, 14], atraso: 0 },
  { src: tranca2, x: 401, y: 400, w: 87, h: 87, pivo: [421, 428], cabeca: [418, 416, 14], atraso: -0.35 },
  { src: tranca3, x: 493, y: 418, w: 106, h: 71, pivo: [517, 444], cabeca: [510, 431, 14], atraso: -0.7 },
] as const

type Tranca = (typeof TRANCAS)[number]
type Pt = [number, number]

const ESTACOES = 14 // trechos da corrente
const CICLO = 7 // s
const CAIDA = (64 * Math.PI) / 180 // quanto a trança gira para baixo quando o vento para
const PESO_RAIZ = 0.42 // parte da caída que fica na nuca; o resto curva ao longo do fio
const ATRASO_PONTA = 0.5 // s: quanto a ponta segue atrás da raiz
const ONDA = 0.03 // rad por trecho: amplitude da ondulação ao vento
const FREQ = 1.5 // Hz
const EXPANDIR = 0.9 // px da pintura: aumenta cada triângulo para não abrir emenda

// Quanto a trança está "no vento" ao longo do ciclo (0 = caída nas costas, 1 = como na pintura).
const SUBIDA: readonly Pt[] = [
  [0, 0],
  [0.05, 0],
  [0.28, 1.07],
  [0.36, 0.96],
  [0.46, 1.04],
  [0.56, 0.97],
  [0.66, 1.03],
  [0.75, 1],
  [1, 0],
]

function noVento(segundos: number): number {
  const f = (((segundos / CICLO) % 1) + 1) % 1
  for (let i = 1; i < SUBIDA.length; i++) {
    const [t1, v1] = SUBIDA[i]!
    if (f <= t1) {
      const [t0, v0] = SUBIDA[i - 1]!
      const u = (f - t0) / (t1 - t0 || 1)
      return v0 + (v1 - v0) * u * u * (3 - 2 * u) // ease-in-out
    }
  }
  return 0
}

interface Malha {
  img: HTMLImageElement
  t: Tranca
  /** Por estação: centro e normal no repouso (pintura) e meia espessura. */
  centro: Pt[]
  normal: Pt[]
  meia: number[]
  /** Por trecho: ângulo absoluto no repouso e comprimento. */
  angulo: number[]
  comprimento: number[]
  /** Eixo da trança (para separar a parte fixa, atrás da nuca). */
  eixo: Pt
}

/** Lê os pixels do recorte e monta a linha central do leque de mechas, da nuca até a ponta. */
function montarMalha(img: HTMLImageElement, t: Tranca): Malha {
  const c = document.createElement('canvas')
  c.width = t.w
  c.height = t.h
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(img, 0, 0, t.w, t.h)
  const dados = ctx.getImageData(0, 0, t.w, t.h).data
  const p: Pt = [t.pivo[0] - t.x, t.pivo[1] - t.y]

  const pontos: Pt[] = []
  for (let y = 0; y < t.h; y++) {
    for (let x = 0; x < t.w; x++) if (dados[(y * t.w + x) * 4 + 3]! > 40) pontos.push([x + 0.5, y + 0.5])
  }
  // Direção do eixo: da nuca até o centro das pontas mais distantes.
  const dist = pontos.map(([x, y]) => Math.hypot(x - p[0], y - p[1]))
  const maxD = Math.max(...dist)
  let sx = 0
  let sy = 0
  let n = 0
  pontos.forEach(([x, y], i) => {
    if (dist[i]! > maxD * 0.82) {
      sx += x
      sy += y
      n++
    }
  })
  const len = Math.hypot(sx / n - p[0], sy / n - p[1])
  const e: Pt = [(sx / n - p[0]) / len, (sy / n - p[1]) / len]
  const f: Pt = [-e[1], e[0]]

  const uv = pontos.map(([x, y]): Pt => [(x - p[0]) * e[0] + (y - p[1]) * e[1], (x - p[0]) * f[0] + (y - p[1]) * f[1]])
  const maxU = Math.max(...uv.map(([u]) => u)) + 1
  const passo = maxU / ESTACOES

  // Centro (desvio lateral médio) e espessura em cada estação.
  const vc: number[] = []
  const meia: number[] = []
  for (let i = 0; i <= ESTACOES; i++) {
    const ui = i * passo
    const perto = uv.filter(([u]) => u >= 0 && Math.abs(u - ui) <= passo * 1.2)
    vc.push(i === 0 || perto.length === 0 ? (vc[i - 1] ?? 0) : perto.reduce((s, [, v]) => s + v, 0) / perto.length)
  }
  // suaviza a linha central (a nuca fica fixa)
  const suave = vc.map((v, i) => (i === 0 ? 0 : ((vc[i - 1] ?? v) + v * 2 + (vc[i + 1] ?? v)) / 4))
  for (let i = 0; i <= ESTACOES; i++) {
    const ui = i * passo
    const perto = uv.filter(([u]) => u >= -1 && Math.abs(u - ui) <= passo * 1.6)
    meia.push(Math.max(3, ...perto.map(([, v]) => Math.abs(v - suave[i]!) + 1.5)))
  }

  const centro = suave.map((v, i): Pt => [t.x + p[0] + i * passo * e[0] + v * f[0], t.y + p[1] + i * passo * e[1] + v * f[1]])
  const angulo: number[] = []
  const comprimento: number[] = []
  for (let i = 0; i < ESTACOES; i++) {
    const [x0, y0] = centro[i]!
    const [x1, y1] = centro[i + 1]!
    angulo.push(Math.atan2(y1 - y0, x1 - x0))
    comprimento.push(Math.hypot(x1 - x0, y1 - y0))
  }
  const normal = centro.map((_, i): Pt => {
    const a = i === 0 ? angulo[0]! : i === ESTACOES ? angulo[ESTACOES - 1]! : (angulo[i - 1]! + angulo[i]!) / 2
    return [-Math.sin(a), Math.cos(a)]
  })
  return { img, t, centro, normal, meia, angulo, comprimento, eixo: e }
}

/** Desenha o triângulo `s` da imagem (coordenadas da pintura no repouso) na posição `d`. */
function triangulo(ctx: CanvasRenderingContext2D, m: Malha, s: [Pt, Pt, Pt], d: [Pt, Pt, Pt]) {
  const [[x0, y0], [x1, y1], [x2, y2]] = s
  const [[u0, v0], [u1, v1], [u2, v2]] = d
  const det = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
  if (Math.abs(det) < 1e-6) return
  const a = ((u1 - u0) * (y2 - y0) - (u2 - u0) * (y1 - y0)) / det
  const c = ((u2 - u0) * (x1 - x0) - (u1 - u0) * (x2 - x0)) / det
  const b = ((v1 - v0) * (y2 - y0) - (v2 - v0) * (y1 - y0)) / det
  const dd = ((v2 - v0) * (x1 - x0) - (v1 - v0) * (x2 - x0)) / det
  const e = u0 - a * x0 - c * y0
  const f = v0 - b * x0 - dd * y0

  const cx = (u0 + u1 + u2) / 3
  const cy = (v0 + v1 + v2) / 3
  ctx.save()
  ctx.beginPath()
  d.forEach(([u, v], i) => {
    const k = Math.hypot(u - cx, v - cy) || 1
    const px = u + ((u - cx) / k) * EXPANDIR
    const py = v + ((v - cy) / k) * EXPANDIR
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  })
  ctx.closePath()
  ctx.clip()
  ctx.transform(a, b, c, dd, e, f)
  ctx.drawImage(m.img, m.t.x, m.t.y, m.t.w, m.t.h)
  ctx.restore()
}

function desenharTranca(ctx: CanvasRenderingContext2D, m: Malha, segundos: number) {
  const { t } = m
  // Giro de cada trecho em relação ao anterior.
  const acumulado: number[] = []
  let soma = 0
  for (let j = 0; j < ESTACOES; j++) {
    const d = j / (ESTACOES - 1) // 0 = nuca, 1 = ponta
    const tempo = segundos + t.atraso - d * ATRASO_PONTA
    const vento = noVento(tempo)
    const caida = (CAIDA * (j === 0 ? PESO_RAIZ : (1 - PESO_RAIZ) / (ESTACOES - 1))) * (1 - vento)
    const rajada = 0.65 + 0.35 * Math.sin((2 * Math.PI * tempo) / 2.3 + t.atraso)
    const onda = ONDA * d ** 1.3 * Math.sin(2 * Math.PI * FREQ * tempo - j * 0.6) * (0.25 + 0.75 * Math.max(0, vento)) * rajada
    soma += caida + onda
    acumulado.push(soma)
  }

  // Corrente deformada (a nuca fica presa).
  const centro: Pt[] = [m.centro[0]!]
  for (let j = 0; j < ESTACOES; j++) {
    const [x, y] = centro[j]!
    const a = m.angulo[j]! + acumulado[j]!
    centro.push([x + m.comprimento[j]! * Math.cos(a), y + m.comprimento[j]! * Math.sin(a)])
  }
  const borda = (lista: Pt[], normais: Pt[], sinal: 1 | -1) =>
    lista.map(([x, y], i): Pt => [x + sinal * m.meia[i]! * normais[i]![0], y + sinal * m.meia[i]! * normais[i]![1]])
  const normal = m.normal.map(([nx, ny], i): Pt => {
    const r = i === 0 ? acumulado[0]! : i === ESTACOES ? acumulado[ESTACOES - 1]! : (acumulado[i - 1]! + acumulado[i]!) / 2
    return [nx * Math.cos(r) - ny * Math.sin(r), nx * Math.sin(r) + ny * Math.cos(r)]
  })
  const repousoA = borda(m.centro, m.normal, 1)
  const repousoB = borda(m.centro, m.normal, -1)
  const agoraA = borda(centro, normal, 1)
  const agoraB = borda(centro, normal, -1)
  for (let i = 0; i < ESTACOES; i++) {
    triangulo(ctx, m, [repousoA[i]!, repousoB[i]!, repousoA[i + 1]!], [agoraA[i]!, agoraB[i]!, agoraA[i + 1]!])
    triangulo(ctx, m, [repousoB[i]!, repousoB[i + 1]!, repousoA[i + 1]!], [agoraB[i]!, agoraB[i + 1]!, agoraA[i + 1]!])
  }

  // A trança em movimento nunca passa por cima da cabeça.
  const [hx, hy, hr] = t.cabeca
  ctx.save()
  ctx.globalCompositeOperation = 'destination-out'
  ctx.beginPath()
  ctx.arc(hx, hy, hr - 0.5, 0, Math.PI * 2)
  ctx.rect(hx - hr - 7.5, hy - 40, hr * 2 + 15, 39.5)
  ctx.fill()
  ctx.restore()

  // Parte fixa: a cabeça, o alto do cabelo e o que fica atrás da nuca.
  const [px, py] = m.centro[0]!
  const [ex, ey] = m.eixo
  ctx.save()
  ctx.beginPath()
  ctx.arc(hx, hy, hr, 0, Math.PI * 2)
  ctx.rect(hx - hr - 8, hy - 40, hr * 2 + 16, 40)
  ctx.clip()
  ctx.drawImage(m.img, t.x, t.y, t.w, t.h)
  ctx.restore()
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(px - ey * 200, py + ex * 200)
  ctx.lineTo(px + ey * 200, py - ex * 200)
  ctx.lineTo(px + ey * 200 - ex * 200, py - ex * 200 - ey * 200)
  ctx.lineTo(px - ey * 200 - ex * 200, py + ex * 200 - ey * 200)
  ctx.closePath()
  ctx.clip()
  // fora da cabeça (já desenhada acima)
  ctx.beginPath()
  ctx.rect(0, 0, 1200, 675)
  ctx.arc(hx, hy, hr, 0, Math.PI * 2, true)
  ctx.clip('evenodd')
  ctx.drawImage(m.img, t.x, t.y, t.w, t.h)
  ctx.restore()
}

function carregar(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

export function Trancas({ className }: { className?: string }) {
  const tela = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = tela.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const parado = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let malhas: Malha[] = []
    let quadro = 0
    let visivel = false
    let vivo = true

    const ajustar = () => {
      const r = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.round(r.width * dpr))
      canvas.height = Math.max(1, Math.round(r.height * dpr))
    }

    const desenhar = (agora: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.setTransform(canvas.width / 1200, 0, 0, canvas.height / 675, 0, 0)
      // Parado (movimento reduzido): a pose da pintura, no meio do tempo "no ar".
      const segundos = parado ? CICLO * 0.6 : agora / 1000
      for (const m of malhas) desenharTranca(ctx, m, segundos)
    }

    const laco = (agora: number) => {
      desenhar(agora)
      if (visivel && !parado) quadro = requestAnimationFrame(laco)
    }

    const iniciar = () => {
      cancelAnimationFrame(quadro)
      quadro = requestAnimationFrame(laco)
    }

    ajustar()
    const redim = new ResizeObserver(() => {
      ajustar()
      if (malhas.length) desenhar(performance.now())
    })
    redim.observe(canvas)
    const olho = new IntersectionObserver(([entrada]) => {
      visivel = !!entrada?.isIntersecting
      if (visivel && malhas.length) iniciar()
    })
    olho.observe(canvas)

    void Promise.all(TRANCAS.map((t) => carregar(t.src))).then((imgs) => {
      if (!vivo) return
      malhas = imgs.map((img, i) => montarMalha(img, TRANCAS[i]!))
      iniciar()
    })

    return () => {
      vivo = false
      cancelAnimationFrame(quadro)
      redim.disconnect()
      olho.disconnect()
    }
  }, [])

  return <canvas ref={tela} className={className} aria-hidden="true" />
}
