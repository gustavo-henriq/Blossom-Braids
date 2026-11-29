import { useEffect, useRef } from 'react'
import tranca1 from '../../assets/cachoeira-tranca-1.webp'
import tranca2 from '../../assets/cachoeira-tranca-2.webp'
import tranca3 from '../../assets/cachoeira-tranca-3.webp'

/**
 * Tranças das três mulheres, recortadas da pintura, desenhadas por cima da versão "sem tranças".
 *
 * Cada trança é um leque de mechas saindo da nuca. Alguns fios-guia atravessam o leque de borda a
 * borda; cada fio é uma corrente de pontos que persegue um alvo com mola amortecida (inércia,
 * passa um pouco do ponto e se acomoda). O alvo de cada trecho sai da posição atual do ponto de
 * trás, na direção que mistura a pose caída e a pose da pintura conforme a força do vento, mais
 * turbulência lenta; assim a ponta vem por último (chicote) e cada mecha anda no seu tempo.
 *
 * A imagem é presa ao leque pelas coordenadas do próprio leque (posição de borda a borda e
 * distância da nuca): entre dois fios a malha é a mistura dos dois, então a trança dobra inteira,
 * sem serrilhado. A cabeça e a raiz ficam paradas, desenhadas por cima. WebGL.
 * Coordenadas no espaço da pintura (1200x675).
 */
const TRANCAS = [
  { src: tranca1, x: 308, y: 385, w: 81, h: 90, pivo: [324, 413], cabeca: [323, 399, 14], atraso: 0 },
  { src: tranca2, x: 401, y: 400, w: 87, h: 87, pivo: [421, 428], cabeca: [418, 416, 14], atraso: 0.35 },
  { src: tranca3, x: 493, y: 418, w: 106, h: 71, pivo: [517, 444], cabeca: [510, 431, 14], atraso: 0.7 },
] as const

type Tranca = (typeof TRANCAS)[number]
type V = [number, number]

// ---------------------------------------------------------------- forma
const FIOS = 9 // fios-guia de borda a borda do leque
const PONTOS = 13 // pontos por fio (o primeiro fica preso na nuca)
const RAIZ = 4 // px: raio, a partir do pivô, onde os fios nascem (dentro disso, parado)
const MARGEM = 3 // px: folga além das bordas do leque
const SUB_LEQUE = 4 // subdivisões da malha entre dois fios
const SUB_FIO = 3 // subdivisões da malha entre dois pontos do fio

// ---------------------------------------------------------------- movimento
const PASSO = 1 / 120 // s
const CICLO = 7.5 // s: período médio das ondas de vento
// Mola que faz cada ponto perseguir o alvo (Hz) e amortecimento (<1: passa do ponto e acomoda).
const FREQ_RAIZ = 1.5
const FREQ_PONTA = 2.6
const AMORTECIMENTO = 0.42
// Pose caída: a própria pose da pintura girada em volta da nuca, até o meio do leque apontar para
// CAIDO (rad; π/2 = para baixo). Mesmo giro para todos os fios: a trança cai inteira, sem deformar.
const CAIDO = Math.PI / 2 - 0.2
// Leve curva extra da gravidade ao longo do fio (rad na ponta; negativo = endireita a ponta).
const CURVA_CAIDA = -0.12
// Turbulência (rad), mais forte na ponta.
const TURBULENCIA = 0.2
const TREMOR = 0.09

/** Ruído suave e lento (soma de senos incomensuráveis): -1..1. */
function ruido(t: number, semente: number) {
  return (
    0.5 * Math.sin(0.83 * t + semente * 1.9) +
    0.3 * Math.sin(1.37 * t + semente * 3.7 + 1.3) +
    0.2 * Math.sin(2.21 * t + semente * 5.1 + 2.1)
  )
}

const suave = (a: number, b: number, x: number) => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return u * u * (3 - 2 * u)
}

/** Força do vento (0..1): calmaria, rajada, sopro com variações, calmaria. Cada ciclo um pouco diferente. */
function ondaDeVento(t: number) {
  const f = (((t / CICLO) % 1) + 1) % 1
  const sobe = suave(0.1, 0.26, f)
  const desce = 1 - suave(0.68, 0.88, f)
  const sopro = 0.9 + 0.1 * ruido(t * 0.9, 11)
  return Math.min(sobe, desce) * sopro
}

const ang = (a: V, b: V) => Math.atan2(b[1] - a[1], b[0] - a[0])
const embrulha = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

interface Fio {
  repouso: V[]
  comprimento: number[]
  /** ângulo absoluto de cada trecho: no vento (pintura) e caído */
  noVento: number[]
  caido: number[]
  p: V[]
  v: V[]
  freq: number
  fase: number
}

interface Malha {
  t: Tranca
  fios: Fio[]
  colunas: number
  linhas: number
  posicoes: Float32Array
  uv: Float32Array
  indices: Uint16Array
}

/** Lê o recorte, traça os fios-guia do leque e monta a malha nas coordenadas do leque. */
function montarMalha(img: HTMLImageElement, t: Tranca): Malha {
  const c = document.createElement('canvas')
  c.width = t.w
  c.height = t.h
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(img, 0, 0, t.w, t.h)
  const dados = ctx.getImageData(0, 0, t.w, t.h).data
  const [px, py] = t.pivo
  const [hx, hy, hr] = t.cabeca


  // pixels da trança fora da cabeça, em coordenadas polares a partir do pivô
  const polar: { r: number; a: number }[] = []
  for (let y = 0; y < t.h; y++) {
    for (let x = 0; x < t.w; x++) {
      if (dados[(y * t.w + x) * 4 + 3]! < 40) continue
      const gx = t.x + x + 0.5
      const gy = t.y + y + 0.5
      if (Math.hypot(gx - hx, gy - hy) < hr - 1) continue
      polar.push({ r: Math.hypot(gx - px, gy - py), a: Math.atan2(gy - py, gx - px) })
    }
  }
  const media = Math.atan2(
    polar.reduce((s, q) => s + Math.sin(q.a), 0),
    polar.reduce((s, q) => s + Math.cos(q.a), 0),
  )
  const rel = polar.map((q) => ({ r: q.r, a: embrulha(q.a - media) }))
  const rMax = Math.max(...rel.map((q) => q.r)) + 1.5
  const passoR = (rMax - RAIZ) / (PONTOS - 1)

  // Em cada raio, os fios ficam nos quantis do leque (de borda a borda), com uma folga nas bordas.
  const angulos: number[][] = Array.from({ length: FIOS }, () => [])
  for (let i = 0; i < PONTOS; i++) {
    const r = RAIZ + i * passoR
    const faixa = rel
      .filter((q) => Math.abs(q.r - r) <= passoR * 1.1)
      .map((q) => q.a)
      .sort((a, b) => a - b)
    for (let k = 0; k < FIOS; k++) {
      const anterior = angulos[k]![i - 1]
      if (faixa.length < 3) {
        angulos[k]!.push(anterior ?? 0)
        continue
      }
      const u = k / (FIOS - 1)
      let a = faixa[Math.min(faixa.length - 1, Math.round(u * (faixa.length - 1)))]!
      if (k === 0) a -= MARGEM / r
      if (k === FIOS - 1) a += MARGEM / r
      angulos[k]!.push(a)
    }
  }
  // garante a ordem de borda a borda em cada raio (os fios não se cruzam no repouso)
  for (let i = 0; i < PONTOS; i++) {
    for (let k = 1; k < FIOS; k++) angulos[k]![i] = Math.max(angulos[k]![i]!, angulos[k - 1]![i]! + 0.002)
  }

  const fios: Fio[] = angulos.map((lista, k) => {
    const a = lista.map((v, i) => (i === 0 ? v : ((lista[i - 1] ?? v) + v * 2 + (lista[i + 1] ?? v)) / 4))
    const repouso = a.map((ai, i): V => {
      const r = RAIZ + i * passoR
      return [px + r * Math.cos(ai + media), py + r * Math.sin(ai + media)]
    })
    const comprimento: number[] = []
    const noVento: number[] = []
    for (let i = 0; i < PONTOS - 1; i++) {
      comprimento.push(Math.hypot(repouso[i + 1]![0] - repouso[i]![0], repouso[i + 1]![1] - repouso[i]![1]))
      noVento.push(ang(repouso[i]!, repouso[i + 1]!))
    }
    const r = (k * 0.618 + t.atraso * 1.7) % 1
    return {
      repouso,
      comprimento,
      noVento,
      caido: [],
      p: repouso.map((q): V => [q[0], q[1]]),
      v: repouso.map((): V => [0, 0]),
      freq: 0.96 + 0.08 * r,
      fase: k * 1.37 + t.atraso * 5,
    }
  })

  // Pose caída: a da pintura girada inteira em volta da nuca (mesmo ângulo em todos os fios).
  const pontas = fios.map((f) => ang(f.repouso[0]!, f.repouso[PONTOS - 1]!))
  const meio = Math.atan2(pontas.reduce((s, a) => s + Math.sin(a), 0), pontas.reduce((s, a) => s + Math.cos(a), 0))
  const giro = embrulha(CAIDO - meio)
  fios.forEach((f) => {
    f.caido = f.noVento.map((ai, i) => ai + giro + CURVA_CAIDA * (i / (PONTOS - 2)))
  })

  const colunas = (FIOS - 1) * SUB_LEQUE + 1
  const linhas = (PONTOS - 1) * SUB_FIO + 1
  const m: Malha = {
    t,
    fios,
    colunas,
    linhas,
    posicoes: new Float32Array(colunas * linhas * 2),
    uv: new Float32Array(colunas * linhas * 2),
    indices: new Uint16Array((colunas - 1) * (linhas - 1) * 6),
  }
  // uv = posição de repouso (a malha em repouso cobre exatamente a pintura)
  preencher(m, (f) => f.repouso, m.uv)
  for (let n = 0; n < m.uv.length; n += 2) {
    m.uv[n] = (m.uv[n]! - t.x) / t.w
    m.uv[n + 1] = (m.uv[n + 1]! - t.y) / t.h
  }
  let q = 0
  for (let j = 0; j < linhas - 1; j++) {
    for (let i = 0; i < colunas - 1; i++) {
      const a = j * colunas + i
      m.indices.set([a, a + 1, a + colunas, a + 1, a + colunas + 1, a + colunas], q)
      q += 6
    }
  }
  return m
}

/** Vértices da malha: mistura dos fios vizinhos (de borda a borda) no mesmo ponto ao longo do fio. */
function preencher(m: Malha, pontos: (f: Fio) => V[], saida: Float32Array) {
  let n = 0
  for (let j = 0; j < m.linhas; j++) {
    const i = Math.min(PONTOS - 2, Math.floor(j / SUB_FIO))
    const fr = j / SUB_FIO - i
    for (let c = 0; c < m.colunas; c++) {
      const k = Math.min(FIOS - 2, Math.floor(c / SUB_LEQUE))
      const fu = c / SUB_LEQUE - k
      const a = pontos(m.fios[k]!)
      const b = pontos(m.fios[k + 1]!)
      const ax = a[i]![0] + (a[i + 1]![0] - a[i]![0]) * fr
      const ay = a[i]![1] + (a[i + 1]![1] - a[i]![1]) * fr
      const bx = b[i]![0] + (b[i + 1]![0] - b[i]![0]) * fr
      const by = b[i]![1] + (b[i + 1]![1] - b[i]![1]) * fr
      saida[n++] = ax + (bx - ax) * fu
      saida[n++] = ay + (by - ay) * fu
    }
  }
}

/**
 * Um subpasso do movimento de uma trança no instante `t` (s).
 * Cada ponto persegue o alvo do seu trecho com uma mola amortecida; o alvo sai do ponto de trás.
 */
function simular(m: Malha, t: number) {
  m.fios.forEach((fio, k) => {
    for (let i = 1; i < PONTOS; i++) {
      const d = i / (PONTOS - 1) // 0 = nuca, 1 = ponta
      // a rajada chega primeiro na trança da esquerda e em cada mecha num instante um pouco diferente
      // (mesmo tempo para todos os fios, para o leque girar inteiro; só a ponta atrasa)
      const tl = t - m.t.atraso - k * 0.01 - d * 0.1
      const vento = ondaDeVento(tl)
      const base = fio.noVento[i - 1]! + embrulha(fio.caido[i - 1]! - fio.noVento[i - 1]!) * (1 - vento)
      // turbulência quase toda compartilhada pela trança, com um pouco de cada mecha
      const sem = m.t.atraso * 5
      const turb =
        TURBULENCIA * d ** 1.2 * (0.25 + 0.75 * vento) *
          (ruido(tl * 1.4, sem + i * 0.21) * 0.75 + ruido(tl * 1.4 * fio.freq, fio.fase + i * 0.21) * 0.25) +
        TREMOR * d ** 2 * vento * Math.sin(2 * Math.PI * 2.8 * tl - i * 0.5 + sem + k * 0.35)
      const a = base + turb
      const ant = fio.p[i - 1]!
      const alvoX = ant[0] + fio.comprimento[i - 1]! * Math.cos(a)
      const alvoY = ant[1] + fio.comprimento[i - 1]! * Math.sin(a)
      const w = 2 * Math.PI * (FREQ_RAIZ + (FREQ_PONTA - FREQ_RAIZ) * d) * fio.freq
      const p = fio.p[i]!
      const v = fio.v[i]!
      v[0] += (w * w * (alvoX - p[0]) - 2 * AMORTECIMENTO * w * v[0]) * PASSO
      v[1] += (w * w * (alvoY - p[1]) - 2 * AMORTECIMENTO * w * v[1]) * PASSO
      p[0] += v[0] * PASSO
      p[1] += v[1] * PASSO
    }
    // comprimento fixo de cada trecho (da raiz para a ponta)
    for (let i = 0; i < PONTOS - 1; i++) {
      const a = fio.p[i]!
      const b = fio.p[i + 1]!
      const dx = b[0] - a[0]
      const dy = b[1] - a[1]
      const l = Math.hypot(dx, dy) || 1
      const k2 = fio.comprimento[i]! / l
      b[0] = a[0] + dx * k2
      b[1] = a[1] + dy * k2
    }
  })
}

// ---------------------------------------------------------------- WebGL
const VERT = `
attribute vec2 aPos;
attribute vec2 aUv;
varying vec2 vUv;
void main() {
  vUv = aUv;
  gl_Position = vec4(aPos.x / 600.0 - 1.0, 1.0 - aPos.y / 337.5, 0.0, 1.0);
}`
// Máscaras complementares pela posição de REPOUSO de cada pixel (uCaixa: x, y, w, h do recorte):
// uParado = 1 desenha só a cabeça e a raiz (paradas); uParado = 0, só as mechas (em movimento).
// Assim a cabeça nunca é arrastada junto e não sobra contorno dobrado na emenda.
const FRAG = `
precision mediump float;
uniform sampler2D uTex;
uniform float uParado;
uniform vec3 uCabeca;
uniform vec3 uRaiz;
uniform vec4 uCaixa;
varying vec2 vUv;
void main() {
  vec4 cor = texture2D(uTex, vUv);
  vec2 repouso = uCaixa.xy + vUv * uCaixa.zw;
  // borda quase nítida: com transição larga, as duas metades ficam semitransparentes e sobra uma linha
  float cab = 1.0 - smoothstep(uCabeca.z - 0.15, uCabeca.z + 0.15, distance(repouso, uCabeca.xy));
  float raiz = 1.0 - smoothstep(uRaiz.z - 0.15, uRaiz.z + 0.15, distance(repouso, uRaiz.xy));
  float fixo = max(cab, raiz);
  gl_FragColor = cor * (uParado > 0.5 ? fixo : 1.0 - fixo);
}`

interface Item {
  malha: Malha
  tex: WebGLTexture
  pos: WebGLBuffer
  uv: WebGLBuffer
  idx: WebGLBuffer
  quadPos: WebGLBuffer
}

interface Desenho {
  gl: WebGLRenderingContext
  aPos: number
  aUv: number
  uParado: WebGLUniformLocation | null
  uCabeca: WebGLUniformLocation | null
  uRaiz: WebGLUniformLocation | null
  uCaixa: WebGLUniformLocation | null
  quadUv: WebGLBuffer
  quadIdx: WebGLBuffer
  itens: Item[]
}

function prepararGl(canvas: HTMLCanvasElement, malhas: Malha[], imgs: HTMLImageElement[]): Desenho | null {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: true })
  if (!gl) return null
  const compilar = (tipo: number, fonte: string) => {
    const s = gl.createShader(tipo)!
    gl.shaderSource(s, fonte)
    gl.compileShader(s)
    return s
  }
  const prog = gl.createProgram()!
  gl.attachShader(prog, compilar(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, compilar(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)

  const buffer = (dados: Float32Array | Uint16Array, alvo: number, uso: number) => {
    const b = gl.createBuffer()!
    gl.bindBuffer(alvo, b)
    gl.bufferData(alvo, dados, uso)
    return b
  }
  const quadUv = buffer(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.ARRAY_BUFFER, gl.STATIC_DRAW)
  const quadIdx = buffer(new Uint16Array([0, 1, 2, 1, 3, 2]), gl.ELEMENT_ARRAY_BUFFER, gl.STATIC_DRAW)
  const itens = malhas.map((malha, i): Item => {
    const tex = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imgs[i]!)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    const { x, y, w, h } = malha.t
    return {
      malha,
      tex,
      pos: buffer(malha.posicoes, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW),
      uv: buffer(malha.uv, gl.ARRAY_BUFFER, gl.STATIC_DRAW),
      idx: buffer(malha.indices, gl.ELEMENT_ARRAY_BUFFER, gl.STATIC_DRAW),
      quadPos: buffer(new Float32Array([x, y, x + w, y, x, y + h, x + w, y + h]), gl.ARRAY_BUFFER, gl.STATIC_DRAW),
    }
  })
  return {
    gl,
    aPos: gl.getAttribLocation(prog, 'aPos'),
    aUv: gl.getAttribLocation(prog, 'aUv'),
    uParado: gl.getUniformLocation(prog, 'uParado'),
    uCabeca: gl.getUniformLocation(prog, 'uCabeca'),
    uRaiz: gl.getUniformLocation(prog, 'uRaiz'),
    uCaixa: gl.getUniformLocation(prog, 'uCaixa'),
    quadUv,
    quadIdx,
    itens,
  }
}

function desenhar(d: Desenho) {
  const { gl } = d
  gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
  gl.clearColor(0, 0, 0, 0)
  gl.clear(gl.COLOR_BUFFER_BIT)
  const atributos = (pos: WebGLBuffer, uv: WebGLBuffer) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, pos)
    gl.enableVertexAttribArray(d.aPos)
    gl.vertexAttribPointer(d.aPos, 2, gl.FLOAT, false, 0, 0)
    gl.bindBuffer(gl.ARRAY_BUFFER, uv)
    gl.enableVertexAttribArray(d.aUv)
    gl.vertexAttribPointer(d.aUv, 2, gl.FLOAT, false, 0, 0)
  }
  for (const it of d.itens) {
    const t = it.malha.t
    gl.bindTexture(gl.TEXTURE_2D, it.tex)
    gl.uniform3f(d.uCabeca, t.cabeca[0], t.cabeca[1], t.cabeca[2])
    gl.uniform3f(d.uRaiz, t.pivo[0], t.pivo[1], RAIZ)
    gl.uniform4f(d.uCaixa, t.x, t.y, t.w, t.h)
    // as mechas em movimento
    preencher(it.malha, (f) => f.p, it.malha.posicoes)
    gl.bindBuffer(gl.ARRAY_BUFFER, it.pos)
    gl.bufferData(gl.ARRAY_BUFFER, it.malha.posicoes, gl.DYNAMIC_DRAW)
    atributos(it.pos, it.uv)
    gl.uniform1f(d.uParado, 0)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, it.idx)
    gl.drawElements(gl.TRIANGLES, it.malha.indices.length, gl.UNSIGNED_SHORT, 0)
    // cabeça e raiz paradas por cima
    atributos(it.quadPos, d.quadUv)
    gl.uniform1f(d.uParado, 1)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, d.quadIdx)
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0)
  }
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
    const parado = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // ?teste-trancas: relógio controlado para medir o movimento (window.__trancas.avancar(s)).
    const teste = new URLSearchParams(location.search).has('teste-trancas')
    let desenho: Desenho | null = null
    let quadro = 0
    let visivel = false
    let vivo = true
    let relogio = 2.5 // s de simulação (começa no vento, na pose da pintura)
    let ultimo = 0
    let sobra = 0

    const passo = () => {
      relogio += PASSO
      for (const it of desenho!.itens) simular(it.malha, relogio)
    }

    const ajustar = () => {
      const r = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 3) // igual à pintura: canvas menor borra
      canvas.width = Math.max(1, Math.round(r.width * dpr))
      canvas.height = Math.max(1, Math.round(r.height * dpr))
    }

    const laco = (agora: number) => {
      if (!desenho) return
      const dt = ultimo ? Math.min((agora - ultimo) / 1000, 1 / 20) : 0
      ultimo = agora
      sobra += dt
      while (sobra >= PASSO) {
        sobra -= PASSO
        passo()
      }
      desenhar(desenho)
      if (visivel) quadro = requestAnimationFrame(laco)
    }

    const iniciar = () => {
      cancelAnimationFrame(quadro)
      ultimo = 0
      if (!desenho || teste) return
      if (parado) {
        desenhar(desenho)
        return
      }
      quadro = requestAnimationFrame(laco)
    }

    ajustar()
    const redim = new ResizeObserver(() => {
      ajustar()
      if (desenho && (parado || teste || !visivel)) desenhar(desenho)
    })
    redim.observe(canvas)
    const olho = new IntersectionObserver(([entrada]) => {
      visivel = !!entrada?.isIntersecting
      if (visivel) iniciar()
      else cancelAnimationFrame(quadro)
    })
    olho.observe(canvas)

    void Promise.all(TRANCAS.map((t) => carregar(t.src))).then((imgs) => {
      if (!vivo) return
      const malhas = imgs.map((img, i) => montarMalha(img, TRANCAS[i]!))
      desenho = prepararGl(canvas, malhas, imgs)
      if (!desenho) return
      if (parado) {
        desenhar(desenho) // pose da pintura
        return
      }
      for (let s = 0; s < 120; s++) passo() // assenta antes de mostrar
      if (teste) {
        ;(window as unknown as Record<string, unknown>).__trancas = {
          avancar(seg: number) {
            for (let s = 0; s < Math.round(seg / PASSO); s++) passo()
            desenhar(desenho!)
            return desenho!.itens.map((it) => it.malha.fios.map((f) => f.p[PONTOS - 1]!.slice()))
          },
        }
        desenhar(desenho)
        return
      }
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
