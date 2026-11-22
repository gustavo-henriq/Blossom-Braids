import type { CSSProperties } from 'react'
import tranca1 from '../../assets/cachoeira-tranca-1.webp'
import tranca2 from '../../assets/cachoeira-tranca-2.webp'
import tranca3 from '../../assets/cachoeira-tranca-3.webp'
import s from './Cachoeira.module.css'

/**
 * Tranças das três mulheres, recortadas da pintura e sobrepostas à versão "sem tranças".
 * Cada mecha gira de leve a partir da nuca (pivô), soprada para a direita, o mesmo sentido dos pássaros.
 * Coordenadas no espaço da pintura (1200x675).
 */
const TRANCAS = [
  { src: tranca1, x: 307, y: 384, w: 67, h: 92, pivo: [322, 414], duracao: 3.4, atraso: 0 },
  { src: tranca2, x: 399, y: 399, w: 92, h: 89, pivo: [420, 428], duracao: 3.1, atraso: -0.9 },
  { src: tranca3, x: 489, y: 415, w: 113, h: 79, pivo: [517, 444], duracao: 3.7, atraso: -1.7 },
] as const

type Vars = CSSProperties & Record<`--${string}`, string | number>

export function Trancas({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1200 675" preserveAspectRatio="none" aria-hidden="true">
      {TRANCAS.map((t, i) => (
        <image
          key={i}
          className={s.tranca}
          href={t.src}
          x={t.x}
          y={t.y}
          width={t.w}
          height={t.h}
          style={{ '--pivo': `${t.pivo[0]}px ${t.pivo[1]}px`, '--duracao': `${t.duracao}s`, '--atraso': `${t.atraso}s` } as Vars}
        />
      ))}
    </svg>
  )
}
