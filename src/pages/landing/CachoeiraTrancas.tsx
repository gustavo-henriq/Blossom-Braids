import type { CSSProperties } from 'react'
import tranca1 from '../../assets/cachoeira-tranca-1.webp'
import tranca2 from '../../assets/cachoeira-tranca-2.webp'
import tranca3 from '../../assets/cachoeira-tranca-3.webp'
import s from './Cachoeira.module.css'

/**
 * Tranças das três mulheres, recortadas da pintura e sobrepostas à versão "sem tranças".
 * Loop: as tranças começam caídas nas costas, o vento levanta até a posição da pintura
 * (soprada para a direita, como os pássaros) e elas descem de novo.
 * Cada trança é fatiada da nuca à ponta; as fatias seguem o mesmo giro com um pequeno atraso,
 * então a ponta vem por último (efeito chicote). A cabeça fica parada.
 * Coordenadas no espaço da pintura (1200x675).
 */
const TRANCAS = [
  { src: tranca1, x: 308, y: 385, w: 81, h: 90, pivo: [324, 413], cabeca: [323, 399, 14], atraso: 0 },
  { src: tranca2, x: 401, y: 400, w: 87, h: 87, pivo: [421, 428], cabeca: [418, 416, 14], atraso: -0.35 },
  { src: tranca3, x: 493, y: 418, w: 106, h: 71, pivo: [517, 444], cabeca: [510, 431, 14], atraso: -0.7 },
] as const

const FATIAS = 12
const SOBRA = 2 // sobreposição entre fatias, para não abrir emenda
const ATRASO_PONTA = 0.42 // s: quanto a ponta segue atrás da raiz

type Vars = CSSProperties & Record<`--${string}`, string | number>

export function Trancas({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1200 675" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        {TRANCAS.map((t, i) => {
          const [cx, cy, r] = t.cabeca
          const passo = (t.x + t.w - (t.x - 30)) / FATIAS
          return (
            <g key={i}>
              {/* parte fixa: a cabeça e tudo acima do meio dela (o alto do cabelo) */}
              <clipPath id={`trc-${i}-cabeca`} clipPathUnits="userSpaceOnUse">
                <circle cx={cx} cy={cy} r={r} />
                <rect x={cx - r - 8} y={cy - 40} width={r * 2 + 16} height={40} />
              </clipPath>
              {/* as tranças em movimento nunca passam por cima da cabeça */}
              <mask id={`trc-${i}-sem-cabeca`} maskUnits="userSpaceOnUse" x={0} y={0} width={1200} height={675}>
                <rect width={1200} height={675} fill="#fff" />
                <circle cx={cx} cy={cy} r={r - 0.5} fill="#000" />
                <rect x={cx - r - 7.5} y={cy - 40} width={r * 2 + 15} height={39.5} fill="#000" />
              </mask>
              {Array.from({ length: FATIAS }, (_, k) => (
                <clipPath key={k} id={`trc-${i}-${k}`} clipPathUnits="userSpaceOnUse">
                  <rect x={t.x - 30 + k * passo - SOBRA} y={t.y - 40} width={passo + SOBRA * 2} height={t.h + 80} />
                </clipPath>
              ))}
            </g>
          )
        })}
      </defs>

      {TRANCAS.map((t, i) => {
        const origem = `${t.pivo[0]}px ${t.pivo[1]}px`
        const imagem = (clip: string) => (
          <image href={t.src} x={t.x} y={t.y} width={t.w} height={t.h} clipPath={`url(#${clip})`} />
        )
        return (
          <g key={i}>
            <g mask={`url(#trc-${i}-sem-cabeca)`}>
              {Array.from({ length: FATIAS }, (_, k) => {
                const d = k / (FATIAS - 1) // 0 → nuca, 1 → ponta
                return (
                  <g
                    key={k}
                    className={s.tranca}
                    style={{ '--pivo': origem, '--atraso': `${(t.atraso - d * ATRASO_PONTA).toFixed(3)}s` } as Vars}
                  >
                    <g
                      className={s.trancaPonta}
                      style={{ '--pivo': origem, '--tremor': (d > 0.5 ? (d - 0.5) * 2.4 : 0).toFixed(2), '--atraso': `${(-k * 0.07).toFixed(2)}s` } as Vars}
                    >
                      {imagem(`trc-${i}-${k}`)}
                    </g>
                  </g>
                )
              })}
            </g>
            {/* cabeça parada por cima */}
            {imagem(`trc-${i}-cabeca`)}
          </g>
        )
      })}
    </svg>
  )
}
