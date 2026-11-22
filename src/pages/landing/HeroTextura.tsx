import { useLayoutEffect, useRef } from 'react'
import texturaSvg from '../../assets/hero-textura-sementes-petalas.svg?raw'
import { criarAleatorio } from '../../lib/aleatorio'
import { reduzMovimento } from '../../lib/rolagem'

const marcacao = texturaSvg.replace('<svg ', '<svg aria-hidden="true" focusable="false" ')

/**
 * Sementes, pétalas e margaridas da hero. Ao abrir a página, cada uma cai do
 * topo até o seu lugar, balançando como folha, em momentos diferentes.
 */
export function HeroTextura({ className }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const raiz = ref.current
    if (!raiz || reduzMovimento() || typeof raiz.animate !== 'function') return
    const pecas = Array.from(raiz.querySelectorAll<SVGGElement>('svg > g > g'))
    const r = criarAleatorio(42)
    const animacoes = pecas.map((peca) => {
      const caixa = peca.getBBox()
      const petala = peca.childElementCount === 1
      const margarida = peca.childElementCount > 3
      const queda = caixa.y + caixa.height + 24 // começa logo acima da borda de cima
      const balanco = r.entre(18, 42) * (r.proximo() < 0.5 ? -1 : 1) * (margarida ? 0.6 : 1)
      const giro = (petala ? r.entre(70, 160) : r.entre(25, 70)) * (r.proximo() < 0.5 ? -1 : 1)
      const duracao = 1500 + queda * 1.1 + r.entre(-150, 250)
      const atraso = r.entre(0, 650) + (margarida ? 250 : 0)

      peca.style.transformBox = 'fill-box'
      peca.style.transformOrigin = 'center'
      return peca.animate(
        [
          { transform: `translate(${balanco}px, ${-queda}px) rotate(${giro}deg)`, opacity: 0 },
          { opacity: 1, offset: 0.12 },
          { transform: `translate(${-balanco * 0.55}px, ${-queda * 0.42}px) rotate(${-giro * 0.35}deg)`, offset: 0.55 },
          { transform: `translate(${balanco * 0.2}px, ${-queda * 0.08}px) rotate(${giro * 0.1}deg)`, offset: 0.85 },
          { transform: 'translate(0px, 0px) rotate(0deg)', opacity: 1 },
        ],
        { duration: duracao, delay: atraso, easing: 'cubic-bezier(0.33, 0.1, 0.25, 1)', fill: 'backwards' },
      )
    })
    return () => animacoes.forEach((a) => a.cancel())
  }, [])

  return <span ref={ref} className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: marcacao }} />
}
