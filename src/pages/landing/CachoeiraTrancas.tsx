import type { CSSProperties } from 'react'
import tranca1 from '../../assets/cachoeira-tranca-1.webp'
import tranca2 from '../../assets/cachoeira-tranca-2.webp'
import tranca3 from '../../assets/cachoeira-tranca-3.webp'
import s from './Cachoeira.module.css'

/**
 * Tranças das três mulheres, recortadas da pintura e sobrepostas à versão "sem tranças".
 * Cada trança é fatiada em faixas verticais da nuca até a ponta: todas giram em torno da nuca,
 * mas quanto mais longe dela, maior o giro e mais atrasado — a rajada corre da raiz para a ponta
 * como uma onda. As pontas ainda tremulam rápido. Coordenadas no espaço da pintura (1200x675).
 */
const TRANCAS = [
  { src: tranca1, x: 307, y: 384, w: 67, h: 92, pivo: [322, 414], duracao: 3.4, atraso: 0 },
  { src: tranca2, x: 399, y: 399, w: 92, h: 89, pivo: [420, 428], duracao: 3.1, atraso: -0.9 },
  { src: tranca3, x: 489, y: 415, w: 113, h: 79, pivo: [517, 444], duracao: 3.7, atraso: -1.7 },
] as const

const FATIAS = 9
const SOBRA = 1.5 // sobreposição entre fatias, para não abrir emenda

type Vars = CSSProperties & Record<`--${string}`, string | number>

export function Trancas({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1200 675" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        {TRANCAS.map((t, i) => {
          const inicio = t.pivo[0] + 3
          const passo = (t.x + t.w - inicio) / FATIAS
          return (
            <g key={i}>
              {/* raiz (cabeça e nuca): não se mexe */}
              <clipPath id={`trc-${i}-raiz`} clipPathUnits="userSpaceOnUse">
                <rect x={t.x} y={t.y} width={inicio - t.x + SOBRA} height={t.h} />
              </clipPath>
              {Array.from({ length: FATIAS }, (_, k) => (
                <clipPath key={k} id={`trc-${i}-${k}`} clipPathUnits="userSpaceOnUse">
                  <rect x={inicio + k * passo - SOBRA} y={t.y - 20} width={passo + SOBRA * 2} height={t.h + 40} />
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
            {imagem(`trc-${i}-raiz`)}
            {Array.from({ length: FATIAS }, (_, k) => {
              const d = (k + 1) / FATIAS // 0 → nuca, 1 → ponta
              return (
                <g
                  key={k}
                  className={s.tranca}
                  style={
                    {
                      '--pivo': origem,
                      '--amp': (0.6 + 6.4 * d * d).toFixed(2),
                      '--duracao': `${t.duracao}s`,
                      '--atraso': `${(t.atraso - d * 0.55).toFixed(2)}s`,
                    } as Vars
                  }
                >
                  <g
                    className={s.trancaPonta}
                    style={{ '--pivo': origem, '--tremor': (d > 0.4 ? (d - 0.4) * 2.2 : 0).toFixed(2), '--atraso': `${(-k * 0.09).toFixed(2)}s` } as Vars}
                  >
                    {imagem(`trc-${i}-${k}`)}
                  </g>
                </g>
              )
            })}
          </g>
        )
      })}
    </svg>
  )
}
