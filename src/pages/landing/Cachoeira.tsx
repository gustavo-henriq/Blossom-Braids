import type { CSSProperties } from 'react'
import cachoeira from '../../assets/cachoeira-guache.webp'
import { criarAleatorio } from '../../lib/aleatorio'
import { Banhistas } from './Banhistas'
import s from './Cachoeira.module.css'

// Coordenadas no espaço da pintura (1200x675).
const QUEDA = 'M465,52 L733,70 L786,170 L804,300 L828,428 L505,428 L495,300 L487,200 Z'
const TOPO = 52
const FUNDO = 428

interface Risco {
  x: number
  y: number
  comprimento: number
  largura: number
  cor: string
  opacidade: number
}

/** Pinceladas verticais de um "ladrilho" de altura `tile`, repetido para a queda ficar contínua. */
function gerarRiscos(semente: number, quantidade: number, tile: number, larguras: [number, number], cores: readonly string[]) {
  const r = criarAleatorio(semente)
  const riscos: Risco[] = []
  for (let i = 0; i < quantidade; i++) {
    riscos.push({
      x: r.entre(470, 825),
      y: r.entre(0, tile),
      comprimento: r.entre(28, 96),
      largura: r.entre(larguras[0], larguras[1]),
      cor: r.escolher(cores),
      opacidade: r.entre(0.45, 0.95),
    })
  }
  return riscos
}

const CAMADAS = [
  // fundo: mais lenta, mais larga, mais transparente
  { tile: 300, duracao: 1.9, opacidade: 0.55, riscos: gerarRiscos(7, 70, 300, [5, 11], ['#aad9cd', '#fcf1d4', '#93cfc4']) },
  // frente: rápida e fina
  { tile: 240, duracao: 1.05, opacidade: 0.85, riscos: gerarRiscos(21, 85, 240, [2, 5], ['#fdf4da', '#fcf1d4', '#b5e0d2']) },
]

const r = criarAleatorio(99)
// Bolhas na cor da espuma pintada, logo abaixo da borda dela (y≈414–434).
const ESPUMA = Array.from({ length: 26 }, (_, i) => ({
  cx: 420 + (i / 25) * 450 + r.entre(-10, 10),
  cy: r.entre(442, 456),
  raio: r.entre(12, 22),
  atraso: r.entre(0, 2.4),
  duracao: r.entre(1.8, 2.8),
}))
const RESPINGOS = Array.from({ length: 26 }, () => ({
  cx: r.entre(470, 840),
  cy: r.entre(405, 435),
  raio: r.entre(2.5, 6),
  atraso: r.entre(0, 2.2),
  duracao: r.entre(1.3, 2.2),
  deriva: r.entre(-18, 18),
}))
const ONDINHAS = Array.from({ length: 14 }, (_, i) => {
  const lado = i % 2 === 0 ? -1 : 1
  return {
    x: r.entre(560, 740) + lado * r.entre(0, 120),
    y: r.entre(500, 610),
    comprimento: r.entre(36, 90),
    atraso: r.entre(0, 4),
    duracao: r.entre(3.2, 5),
    deriva: lado * r.entre(30, 70),
  }
})


// Pássaros atravessando da esquerda para a direita (o mesmo sentido do vento nas tranças).
const ASA_CIMA = 'M-22,-9 C-14,-12 -6,-7 0,1 C6,-7 14,-12 22,-9 C14,-4 6,0 0,6 C-6,0 -14,-4 -22,-9 Z'
const ASA_BAIXO = 'M-22,7 C-14,1 -6,-1 0,2 C6,-1 14,1 22,7 C14,5 6,5 0,6 C-6,5 -14,5 -22,7 Z'
const PASSAROS = [
  // bando de três
  { y: 150, escala: 2.3, duracao: 11, atraso: -3, bater: 0.46, x: 0 },
  { y: 118, escala: 1.9, duracao: 11, atraso: -3, bater: 0.52, x: -92 },
  { y: 186, escala: 1.8, duracao: 11, atraso: -3, bater: 0.5, x: -128 },
  // avulsos, mais longe
  { y: 250, escala: 1.4, duracao: 14, atraso: -9, bater: 0.4, x: 0 },
  { y: 96, escala: 1.25, duracao: 16, atraso: -1, bater: 0.38, x: 0 },
]

type Vars = CSSProperties & Record<`--${string}`, string | number>

export function Cachoeira() {
  return (
    <div className={s.faixa}>
      <div className={s.quadro}>
        <img src={cachoeira} alt="Pintura em guache de uma cachoeira entre pedras com musgo" loading="lazy" />
        <svg className={s.animacao} viewBox="0 0 1200 675" aria-hidden="true" preserveAspectRatio="none">
          <defs>
            <clipPath id="cachoeira-queda">
              <path d={QUEDA} />
            </clipPath>
          </defs>

          {/* Água caindo */}
          <g clipPath="url(#cachoeira-queda)">
            {CAMADAS.map((c, ci) => {
              const copias = Math.ceil((FUNDO - TOPO) / c.tile) + 2
              return (
                <g
                  key={ci}
                  className={s.queda}
                  opacity={c.opacidade}
                  style={{ '--tile': `${c.tile}px`, '--duracao': `${c.duracao}s` } as Vars}
                >
                  {Array.from({ length: copias }, (_, k) =>
                    c.riscos.map((rc, i) => {
                      const y = TOPO - c.tile + k * c.tile + rc.y
                      return (
                        <line
                          key={`${k}-${i}`}
                          x1={rc.x}
                          x2={rc.x + rc.comprimento * 0.04}
                          y1={y}
                          y2={y + rc.comprimento}
                          stroke={rc.cor}
                          strokeOpacity={rc.opacidade}
                          strokeWidth={rc.largura}
                          strokeLinecap="round"
                        />
                      )
                    }),
                  )}
                </g>
              )
            })}
          </g>

          {/* Respingos subindo do pé da queda */}
          {RESPINGOS.map((p, i) => (
            <circle
              key={`r${i}`}
              className={s.respingo}
              cx={p.cx}
              cy={p.cy}
              r={p.raio}
              fill="#fcf0d2"
              style={{ '--atraso': `${p.atraso}s`, '--duracao': `${p.duracao}s`, '--deriva': `${p.deriva}px` } as Vars}
            />
          ))}

          {/* Espuma borbulhando */}
          {ESPUMA.map((e, i) => (
            <circle
              key={`e${i}`}
              className={s.espuma}
              cx={e.cx}
              cy={e.cy}
              r={e.raio}
              fill="#fcf0d2"
              style={{ '--atraso': `${e.atraso}s`, '--duracao': `${e.duracao}s` } as Vars}
            />
          ))}

          {/* Ondinhas no lago */}
          {ONDINHAS.map((o, i) => (
            <line
              key={`o${i}`}
              className={s.ondinha}
              x1={o.x}
              x2={o.x + o.comprimento}
              y1={o.y}
              y2={o.y}
              stroke="#b9e3dc"
              strokeWidth={4}
              strokeLinecap="round"
              style={{ '--atraso': `${o.atraso}s`, '--duracao': `${o.duracao}s`, '--deriva': `${o.deriva}px` } as Vars}
            />
          ))}
          {/* Pássaros */}
          {PASSAROS.map((p, i) => (
            <g
              key={`p${i}`}
              className={s.passaro}
              style={{ '--duracao': `${p.duracao}s`, '--atraso': `${p.atraso}s` } as Vars}
            >
              <g className={s.passaroOnda} style={{ '--atraso': `${i * -0.7}s` } as Vars}>
                <g transform={`translate(${p.x} ${p.y}) scale(${p.escala})`}>
                  <path d={ASA_CIMA} fill="#fff7ea" stroke="#2a160e" strokeWidth={2} strokeLinejoin="round">
                    <animate
                      attributeName="d"
                      values={`${ASA_CIMA};${ASA_BAIXO};${ASA_CIMA}`}
                      dur={`${p.bater}s`}
                      begin={`${(i * 0.13).toFixed(2)}s`}
                      repeatCount="indefinite"
                      calcMode="spline"
                      keySplines="0.45 0 0.55 1; 0.45 0 0.55 1"
                    />
                  </path>
                </g>
              </g>
            </g>
          ))}
        </svg>
        <Banhistas className={s.banhistas} />
      </div>
    </div>
  )
}
