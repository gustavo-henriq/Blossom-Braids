import { useState } from 'react'
import { criarAleatorio } from '../../lib/aleatorio'
import { reduzMovimento } from '../../lib/rolagem'

/**
 * Três mulheres sentadas na pedra da esquerda, de costas, olhando a cachoeira.
 * Desenho chapado no espaço da pintura (1200x675). As tranças balançam com o vento
 * para a direita, o mesmo sentido em que os pássaros voam.
 */

type Trança = 'knotless' | 'box' | 'gypsy'

interface Banhista {
  x: number
  y: number
  escala: number
  ombro: number
  cintura: number
  quadril: number
  pele: string
  sombra: string
  biquini: string
  tranca: Trança
  cabelo: string
  brilho: string
}

const BANHISTAS: Banhista[] = [
  // magra, pele retinta, knotless com anéis dourados e fio laranja, biquíni mostarda
  { x: 196, y: 498, escala: 1.3, ombro: 13, cintura: 9, quadril: 13.5, pele: '#3a1f13', sombra: '#26130b', biquini: '#ffc21a', tranca: 'knotless', cabelo: '#140a05', brilho: '#3d2416' },
  // média, marrom médio, box braids, biquíni laranja
  { x: 258, y: 518, escala: 1.3, ombro: 15, cintura: 12, quadril: 17.5, pele: '#7a4a2c', sombra: '#5c341d', biquini: '#f08a24', tranca: 'box', cabelo: '#2a160e', brilho: '#6e4128' },
  // curvilínea, marrom claro, gypsy braids, biquíni creme
  { x: 320, y: 544, escala: 1.3, ombro: 15, cintura: 12, quadril: 23, pele: '#b07a52', sombra: '#8c5a37', biquini: '#fff7ea', tranca: 'gypsy', cabelo: '#3b1f10', brilho: '#c98a4e' },
]

const ESTILO: Record<Trança, { quantas: number; largura: number; comprimento: [number, number] }> = {
  knotless: { quantas: 11, largura: 2.1, comprimento: [56, 64] },
  box: { quantas: 8, largura: 3.8, comprimento: [60, 68] },
  gypsy: { quantas: 9, largura: 3, comprimento: [58, 66] },
}

/** Curva de uma trança: `vento` 0 = calmaria, 1 = rajada para a direita. */
function curva(x0: number, y0: number, L: number, vento: number) {
  const c1 = `${(x0 + 1.5).toFixed(1)},${(y0 + L * 0.3).toFixed(1)}`
  const c2 = `${(x0 + L * (0.06 + 0.22 * vento)).toFixed(1)},${(y0 + L * (0.72 - 0.12 * vento)).toFixed(1)}`
  const fim = `${(x0 + L * (0.22 + 0.36 * vento)).toFixed(1)},${(y0 + L * (0.96 - 0.22 * vento)).toFixed(1)}`
  return `M${x0.toFixed(1)},${y0.toFixed(1)} C${c1} ${c2} ${fim}`
}

function tronco(b: Banhista) {
  const { ombro: s, cintura: w, quadril: h } = b
  return [
    `M${-h},0`,
    `C${-h - 2},-8 ${-w - 1},-16 ${-w},-26`,
    `C${-w},-34 ${-s},-40 ${-s},-48`,
    `C${-s},-53 -8,-54 -4,-56`,
    'L-4,-61 L4,-61 L4,-56',
    `C8,-54 ${s},-53 ${s},-48`,
    `C${s},-40 ${w},-34 ${w},-26`,
    `C${w + 1},-16 ${h + 2},-8 ${h},0`,
    'Z',
  ].join(' ')
}

function Pessoa({ b, indice, parado }: { b: Banhista; indice: number; parado: boolean }) {
  const r = criarAleatorio(300 + indice)
  const estilo = ESTILO[b.tranca]
  const { ombro: s, cintura: w, quadril: h } = b
  const tranças = Array.from({ length: estilo.quantas }, (_, i) => {
    const t = i / (estilo.quantas - 1)
    const x0 = -8 + t * 15 + r.entre(-0.8, 0.8)
    const y0 = -74 + Math.abs(t - 0.45) * 9 + r.entre(-1, 1)
    const L = r.entre(estilo.comprimento[0], estilo.comprimento[1])
    return {
      calma: curva(x0, y0, L, r.entre(0.05, 0.2)),
      rajada: curva(x0, y0, L, r.entre(0.75, 1)),
      atraso: (t * 0.5 + r.entre(0, 0.25)).toFixed(2),
      duracao: r.entre(2.6, 3.4).toFixed(2),
    }
  })
  const marcador = b.tranca === 'knotless' ? 'url(#banhista-anel)' : b.tranca === 'gypsy' ? 'url(#banhista-cacho)' : undefined

  return (
    <g transform={`translate(${b.x} ${b.y}) scale(${b.escala})`}>
      {/* sombra na pedra */}
      <ellipse cx={1} cy={1.5} rx={h + 9} ry={3.2} fill="#132d2b" opacity={0.55} />
      {/* braços apoiados na pedra */}
      <path d={`M${-s + 3},-46 Q${-s - 5},-25 ${-h - 6},-1`} stroke={b.sombra} strokeWidth={6.5} strokeLinecap="round" fill="none" />
      <path d={`M${s - 3},-46 Q${s + 5},-25 ${h + 6},-1`} stroke={b.sombra} strokeWidth={6.5} strokeLinecap="round" fill="none" />
      {/* corpo */}
      <path d={tronco(b)} fill={b.pele} />
      <path d="M0,-50 Q1.2,-30 0,-14" stroke={b.sombra} strokeWidth={1.3} fill="none" opacity={0.7} />
      {/* biquíni: alças, faixa das costas com laço, parte de baixo */}
      <path d={`M-3,-59 L${-s + 6},-45 M3,-59 L${s - 6},-45`} stroke={b.biquini} strokeWidth={1.3} fill="none" />
      <path d={`M${-s + 1.5},-38.5 L${s - 1.5},-38.5`} stroke={b.biquini} strokeWidth={4.2} />
      <path d="M0,-38.5 l-3.5,-2.6 v5.2 z M0,-38.5 l3.5,-2.6 v5.2 z" fill={b.biquini} />
      <path d={`M${-h},0 C${-h - 1},-6 ${-w - 1},-11 ${-w - 0.5},-13 L${w + 0.5},-13 C${w + 1},-11 ${h + 1},-6 ${h},0 Z`} fill={b.biquini} />
      {/* cabeça (virada de leve para a cachoeira) */}
      <ellipse cx={1} cy={-70} rx={9.5} ry={10.5} fill={b.cabelo} />
      <ellipse cx={9.2} cy={-66.5} rx={2.4} ry={4.2} fill={b.pele} />
      {/* tranças ao vento */}
      <g fill="none" strokeLinecap="round">
        {tranças.map((tr, i) => (
          <g key={i}>
            <path d={tr.calma} stroke={b.cabelo} strokeWidth={estilo.largura} markerEnd={marcador}>
              {!parado && <Vento tr={tr} />}
            </path>
            <path
              d={tr.calma}
              stroke={b.brilho}
              strokeWidth={estilo.largura * (b.tranca === 'box' ? 0.45 : b.tranca === 'gypsy' ? 0.7 : 0.4)}
              strokeDasharray={b.tranca === 'gypsy' ? '0.1 2.6' : b.tranca === 'box' ? '2.2 1.6' : '1.6 1.6'}
            >
              {!parado && <Vento tr={tr} />}
            </path>
          </g>
        ))}
      </g>
    </g>
  )
}

function Vento({ tr }: { tr: { calma: string; rajada: string; atraso: string; duracao: string } }) {
  return (
    <animate
      attributeName="d"
      values={`${tr.calma};${tr.rajada};${tr.calma}`}
      dur={`${tr.duracao}s`}
      begin={`-${tr.atraso}s`}
      repeatCount="indefinite"
      calcMode="spline"
      keySplines="0.45 0 0.55 1; 0.45 0 0.55 1"
    />
  )
}

export function Banhistas({ className }: { className?: string }) {
  const [parado] = useState(reduzMovimento)
  return (
    <svg className={className} viewBox="0 0 1200 675" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <marker id="banhista-anel" viewBox="-3 -3 6 6" markerWidth="4.4" markerHeight="4.4" markerUnits="userSpaceOnUse" orient="auto">
          <rect x={-2.4} y={-1.9} width={2.6} height={3.8} rx={0.6} fill="#ffc21a" />
          <rect x={0.6} y={-1.6} width={1.6} height={3.2} rx={0.5} fill="#f08a24" />
        </marker>
        <marker id="banhista-cacho" viewBox="-4 -4 8 8" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">
          <path d="M-2.5,0 a1.8,1.8 0 1 1 2.4,1.6 a1.5,1.5 0 1 1 2,1.6" fill="none" stroke="#3b1f10" strokeWidth={1.3} strokeLinecap="round" />
        </marker>
      </defs>
      {BANHISTAS.map((b, i) => (
        <Pessoa key={b.tranca} b={b} indice={i} parado={parado} />
      ))}
    </svg>
  )
}
