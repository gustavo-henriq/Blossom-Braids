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

/**
 * Sementes, pétalas e margaridas da hero. Ao abrir a página, surgem uma de cada vez
 * (de cima para baixo): deslizam um pouco, passam do ponto e assentam. As margaridas
 * ainda desabrocham pétala por pétala.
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

    // Peças em ordem de cima para baixo, pela posição real na tela.
    const pecas = Array.from(camada.children).map((g) =>
      extras.includes(g as SVGGElement) ? (g.firstElementChild as SVGGElement) : (g as SVGGElement),
    )
    const ordenadas = pecas
      .map((g) => ({ g, topo: g.getBoundingClientRect().top }))
      .sort((a, b) => a.topo - b.topo)
      .map((p) => p.g)

    const r = criarAleatorio(42)
    const animacoes: Animation[] = []

    ordenadas.forEach((peca, i) => {
      const filhos = peca.childElementCount
      const petala = filhos === 1
      const margarida = filhos > 3
      const atraso = 150 + i * 55
      const giro = (petala ? r.entre(28, 48) : r.entre(10, 22)) * (r.proximo() < 0.5 ? -1 : 1)
      const deslize = r.entre(-6, 6)

      peca.style.transformBox = 'fill-box'
      peca.style.transformOrigin = 'center'
      animacoes.push(
        peca.animate(
          [
            { transform: `translate(${deslize}px, -34px) rotate(${giro}deg) scale(0.6)`, opacity: 0 },
            { transform: `translate(0px, 4px) rotate(${-giro * 0.15}deg) scale(1.03)`, opacity: 1, offset: 0.62 },
            { transform: 'translate(0px, 0px) rotate(0deg) scale(1)', opacity: 1 },
          ],
          { duration: 900, delay: atraso, easing: SUAVE, fill: 'backwards' },
        ),
      )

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
              { duration: 520, delay: atraso + 260 + j * 45, easing: SUAVE, fill: 'backwards' },
            ),
          )
        })
        miolo.style.transformBox = 'fill-box'
        miolo.style.transformOrigin = 'center'
        animacoes.push(
          miolo.animate(
            [{ transform: 'scale(0)' }, { transform: 'scale(1.18)', offset: 0.7 }, { transform: 'scale(1)' }],
            { duration: 480, delay: atraso + 200, easing: SUAVE, fill: 'backwards' },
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
