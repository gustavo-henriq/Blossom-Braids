import { useLayoutEffect, useRef } from 'react'
import texturaSvg from '../../assets/hero-textura-sementes-petalas.svg?raw'
import { criarAleatorio } from '../../lib/aleatorio'
import { reduzMovimento } from '../../lib/rolagem'

const marcacao = texturaSvg.replace('<svg ', '<svg aria-hidden="true" focusable="false" ')
const SVG_NS = 'http://www.w3.org/2000/svg'

/** Margaridas abertas extras (clonadas da margarida do Figma): x, y, tamanho e giro, no espaço 390x810. */
const MARGARIDAS_EXTRAS = [
  { x: 282, y: 72, tamanho: 32, giro: 18 },
  { x: -8, y: 498, tamanho: 34, giro: -24 },
  { x: 358, y: 262, tamanho: 34, giro: 40 },
]

const SUAVE = 'cubic-bezier(0.22, 0.9, 0.3, 1)'
const FAIXA = 120 // px de altura de cada faixa da onda
const PASSO_FAIXA = 130 // ms entre uma faixa e a próxima
const VARREDURA = 160 // ms da esquerda para a direita dentro da faixa

/**
 * Sementes, pétalas e margaridas da hero. Ao abrir a página, caem em ondas organizadas:
 * faixa por faixa, de cima para baixo, varrendo da esquerda para a direita. A pétala
 * desce balançando, a semente cai reta e quica, a margarida cai e desabrocha.
 */
export function HeroTextura({ className }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const raiz = ref.current
    const camada = raiz?.querySelector<SVGGElement>('svg > g')
    if (!raiz || !camada) return

    // Margaridas extras: clones da primeira margarida, posicionados num grupo externo.
    const modelo = Array.from(camada.children).find((g) => g.childElementCount > 3) as SVGGElement | undefined
    const extras: SVGGElement[] = []
    if (modelo) {
      const b = modelo.getBBox()
      const cx = b.x + b.width / 2
      const cy = b.y + b.height / 2
      for (const m of MARGARIDAS_EXTRAS) {
        const k = m.tamanho / Math.max(b.width, b.height)
        const suporte = document.createElementNS(SVG_NS, 'g')
        suporte.setAttribute(
          'transform',
          `translate(${m.x + m.tamanho / 2} ${m.y + m.tamanho / 2}) rotate(${m.giro}) scale(${k}) translate(${-cx} ${-cy})`,
        )
        const clone = modelo.cloneNode(true) as SVGGElement
        clone.removeAttribute('id')
        suporte.appendChild(clone)
        camada.appendChild(suporte)
        extras.push(suporte)
      }
    }

    if (reduzMovimento() || typeof camada.animate !== 'function') {
      return () => extras.forEach((e) => e.remove())
    }

    // Posição real de cada peça na tela (relativa à textura).
    const base = raiz.getBoundingClientRect()
    const pecas = Array.from(camada.children).map((g) => {
      const peca = extras.includes(g as SVGGElement) ? (g.firstElementChild as SVGGElement) : (g as SVGGElement)
      const b = peca.getBoundingClientRect()
      return { peca, x: b.left + b.width / 2 - base.left, y: b.top + b.height / 2 - base.top }
    })

    const r = criarAleatorio(42)
    const animacoes: Animation[] = []

    pecas.forEach(({ peca, x, y }) => {
      const filhos = peca.childElementCount
      const petala = filhos === 1
      const margarida = filhos > 3
      // Ondas organizadas: faixas de cima para baixo e, dentro da faixa, varredura da esquerda para a direita.
      const faixa = Math.max(0, Math.floor(y / FAIXA))
      const atraso = 120 + faixa * PASSO_FAIXA + (Math.min(Math.max(x, 0), 390) / 390) * VARREDURA + r.entre(0, 40)
      const lado = r.proximo() < 0.5 ? -1 : 1

      peca.style.transformBox = 'fill-box'
      peca.style.transformOrigin = petala ? '50% 0%' : 'center'

      if (petala) {
        // Pétala: desce balançando como pêndulo, de um lado para o outro, e assenta.
        const balanco = r.entre(10, 16) * lado
        const giro = r.entre(24, 36) * lado
        animacoes.push(
          peca.animate(
            [
              { transform: `translate(${balanco}px, -70px) rotate(${giro}deg)`, opacity: 0 },
              { transform: `translate(${balanco * 0.5}px, -52px) rotate(${giro * 0.6}deg)`, opacity: 1, offset: 0.12 },
              { transform: `translate(${-balanco * 0.7}px, -26px) rotate(${-giro * 0.5}deg)`, opacity: 1, offset: 0.45 },
              { transform: `translate(${balanco * 0.25}px, -6px) rotate(${giro * 0.2}deg)`, opacity: 1, offset: 0.75 },
              { transform: 'translate(0px, 0px) rotate(0deg)', opacity: 1 },
            ],
            { duration: 1100, delay: atraso, easing: 'ease-in-out', fill: 'backwards' },
          ),
        )
      } else {
        // Semente e margarida: caem retas (acelerando), dão um quique curto e param.
        const giro = r.entre(8, 18) * lado
        animacoes.push(
          peca.animate(
            [
              { transform: `translate(0px, -60px) rotate(${giro}deg)`, opacity: 0, easing: 'cubic-bezier(0.5, 0, 0.9, 0.5)' },
              { transform: `translate(0px, -40px) rotate(${giro * 0.7}deg)`, opacity: 1, offset: 0.2, easing: 'cubic-bezier(0.5, 0, 0.9, 0.5)' },
              { transform: 'translate(0px, 0px) rotate(0deg)', opacity: 1, offset: 0.62, easing: SUAVE },
              { transform: `translate(0px, -5px) rotate(${-giro * 0.2}deg)`, opacity: 1, offset: 0.8, easing: 'ease-in' },
              { transform: 'translate(0px, 0px) rotate(0deg)', opacity: 1 },
            ],
            { duration: 760, delay: atraso, fill: 'backwards' },
          ),
        )
      }

      if (margarida) {
        // Desabrochar: as pétalas abrem a partir do miolo, uma depois da outra.
        const b = peca.getBBox()
        const origem = `${b.x + b.width / 2}px ${b.y + b.height / 2}px`
        const partes = Array.from(peca.children) as SVGElement[]
        const miolo = partes[partes.length - 1]!
        partes.slice(0, -1).forEach((p, j) => {
          p.style.transformBox = 'view-box'
          p.style.transformOrigin = origem
          animacoes.push(
            p.animate(
              [
                { transform: 'scale(0.15) rotate(-30deg)', opacity: 0 },
                { transform: 'scale(1) rotate(0deg)', opacity: 1 },
              ],
              { duration: 520, delay: atraso + 420 + j * 40, easing: SUAVE, fill: 'backwards' },
            ),
          )
        })
        miolo.style.transformBox = 'fill-box'
        miolo.style.transformOrigin = 'center'
        animacoes.push(
          miolo.animate(
            [{ transform: 'scale(0)' }, { transform: 'scale(1.18)', offset: 0.7 }, { transform: 'scale(1)' }],
            { duration: 480, delay: atraso + 380, easing: SUAVE, fill: 'backwards' },
          ),
        )
      }
    })

    return () => {
      animacoes.forEach((a) => a.cancel())
      extras.forEach((e) => e.remove())
    }
  }, [])

  return <span ref={ref} className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: marcacao }} />
}
