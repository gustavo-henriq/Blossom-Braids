import type { CSSProperties } from 'react'
import cachoeira from '../../assets/cachoeira-guache.webp'
import { criarAleatorio } from '../../lib/aleatorio'
import { Trancas } from './CachoeiraTrancas'
import s from './Cachoeira.module.css'

// Coordenadas no espaço da pintura (1200x675).
// A queda para antes da cabeça da mulher da direita (x≈500, y≈420).
const QUEDA = 'M470,63 L726,79 L790,180 L815,300 L832,425 L560,425 L540,408 L472,408 L487,300 L490,100 Z'
const TOPO = 63
const FUNDO = 425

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
      x: r.entre(472, 830),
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
  { tile: 300, duracao: 1.9, opacidade: 0.55, riscos: gerarRiscos(7, 70, 300, [5, 11], ['#a3cdc8', '#f9eacd', '#aad4ce']) },
  // frente: rápida e fina
  { tile: 240, duracao: 1.05, opacidade: 0.85, riscos: gerarRiscos(21, 85, 240, [2, 5], ['#faebcc', '#f9eacd', '#d0e2d5']) },
]

const r = criarAleatorio(99)
// Bolhas na cor da espuma pintada, na borda de baixo dela (y≈470–485), só à direita das mulheres.
const ESPUMA = Array.from({ length: 20 }, (_, i) => ({
  cx: 625 + (i / 19) * 300 + r.entre(-8, 8),
  cy: r.entre(466, 476),
  raio: r.entre(10, 17),
  atraso: r.entre(0, 2.4),
  duracao: r.entre(1.8, 2.8),
}))
const RESPINGOS = Array.from({ length: 26 }, () => ({
  cx: r.entre(615, 830),
  cy: r.entre(410, 440),
  raio: r.entre(2.5, 6),
  atraso: r.entre(0, 2.2),
  duracao: r.entre(1.3, 2.2),
  deriva: r.entre(-18, 18),
}))
const ONDINHAS = Array.from({ length: 14 }, (_, i) => {
  const lado = i % 2 === 0 ? -1 : 1
  return {
    x: r.entre(690, 800) + lado * r.entre(0, 90),
    y: r.entre(510, 615),
    comprimento: r.entre(36, 90),
    atraso: r.entre(0, 4),
    duracao: r.entre(3.2, 5),
    deriva: lado * r.entre(30, 70),
  }
})


// Pássaros atravessando da esquerda para a direita (o mesmo sentido do vento nas tranças).
// Ciclo de voo: três batidas de asa (sobe um pouco), depois plana de asas abertas (desce devagar, inclina).
const ASA_CIMA = 'M-22,-9 C-14,-12 -6,-7 0,1 C6,-7 14,-12 22,-9 C14,-4 6,0 0,6 C-6,0 -14,-4 -22,-9 Z'
const ASA_BAIXO = 'M-22,7 C-14,1 -6,-1 0,2 C6,-1 14,1 22,7 C14,5 6,5 0,6 C-6,5 -14,5 -22,7 Z'
const ASA_PLANA = 'M-22,-3 C-14,-6 -6,-5 0,1 C6,-5 14,-6 22,-3 C14,-1 6,2 0,6 C-6,2 -14,-1 -22,-3 Z'
const ASAS = [ASA_CIMA, ASA_BAIXO, ASA_CIMA, ASA_BAIXO, ASA_CIMA, ASA_BAIXO, ASA_PLANA, ASA_PLANA, ASA_CIMA].join(';')
const ASAS_TEMPOS = '0;0.1;0.2;0.3;0.4;0.5;0.57;0.9;1'
const SUAVE = Array.from({ length: 8 }, () => '0.45 0 0.55 1').join('; ')
const PASSAROS = [
  // bando de três (mesma travessia, cada um no seu ritmo de asa)
  { y: 150, escala: 2.3, duracao: 12, atraso: -3, ciclo: 2.2, fase: 0, x: 0, deriva: 4.6, amp: 7 },
  { y: 118, escala: 1.9, duracao: 12, atraso: -3, ciclo: 2.0, fase: -0.8, x: -92, deriva: 5.3, amp: 9 },
  { y: 186, escala: 1.8, duracao: 12, atraso: -3, ciclo: 2.4, fase: -1.5, x: -128, deriva: 4.1, amp: 8 },
  // avulsos, mais longe e mais lentos
  { y: 250, escala: 1.4, duracao: 15, atraso: -9, ciclo: 2.7, fase: -0.4, x: 0, deriva: 6.2, amp: 12 },
  { y: 96, escala: 1.25, duracao: 17, atraso: -1, ciclo: 2.9, fase: -1.9, x: 0, deriva: 5.7, amp: 10 },
]

type Vars = CSSProperties & Record<`--${string}`, string | number>

export function Cachoeira() {
  return (
    <div className={s.faixa}>
      <div className={s.quadro}>
        <img
          src={cachoeira}
          alt="Pintura em guache de uma cachoeira; três mulheres negras de biquíni, de costas, sentadas na pedra, olham a água cair com as tranças ao vento"
          loading="lazy"
        />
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
              fill="#f9eacd"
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
              fill="#f8e6c7"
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
              stroke="#7cbcc0"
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
              <g
                className={s.passaroOnda}
                style={{ '--deriva': `${p.deriva}s`, '--amp': `${p.amp}px`, '--atraso': `${i * -1.3}s` } as Vars}
              >
                <g transform={`translate(${p.x} ${p.y}) scale(${p.escala})`}>
                  <path d={ASA_CIMA} fill="#fff7ea" stroke="#2a160e" strokeWidth={2} strokeLinejoin="round">
                    <animate
                      attributeName="d"
                      values={ASAS}
                      keyTimes={ASAS_TEMPOS}
                      dur={`${p.ciclo}s`}
                      begin={`${p.fase}s`}
                      repeatCount="indefinite"
                      calcMode="spline"
                      keySplines={SUAVE}
                    />
                    {/* sobe enquanto bate, desce devagar planando */}
                    <animateTransform
                      attributeName="transform"
                      type="translate"
                      additive="sum"
                      values="0 1.5; 0 -2.5; 0 -3; 0 1.5"
                      keyTimes="0;0.5;0.6;1"
                      dur={`${p.ciclo}s`}
                      begin={`${p.fase}s`}
                      repeatCount="indefinite"
                      calcMode="spline"
                      keySplines="0.4 0 0.6 1; 0.4 0 0.6 1; 0.4 0 0.6 1"
                    />
                    {/* inclina de leve ao planar */}
                    <animateTransform
                      attributeName="transform"
                      type="rotate"
                      additive="sum"
                      values="0; 0; -5; 3; 0"
                      keyTimes="0;0.5;0.68;0.9;1"
                      dur={`${p.ciclo}s`}
                      begin={`${p.fase}s`}
                      repeatCount="indefinite"
                      calcMode="spline"
                      keySplines="0.4 0 0.6 1; 0.4 0 0.6 1; 0.4 0 0.6 1; 0.4 0 0.6 1"
                    />
                  </path>
                </g>
              </g>
            </g>
          ))}
        </svg>
        <Trancas className={s.trancas} />
      </div>
    </div>
  )
}
