import knotless from '../assets/lookbook-01-knotless.webp'
import boxBraids from '../assets/lookbook-02-box-braids.webp'
import nago from '../assets/lookbook-03-nago.webp'
import ghana from '../assets/lookbook-04-ghana.webp'
import gypsy from '../assets/lookbook-05-gypsy.webp'
import masculinas from '../assets/lookbook-06-masculinas.webp'

export type ModeloId = 'knotless' | 'box-braids' | 'nago' | 'ghana' | 'gypsy' | 'masculinas'

export interface Modelo {
  id: ModeloId
  nome: string
  nomeCurto: string
  inicial: string
  foto: string
  /** Faixa de duração mostrada no lookbook. */
  faixa: string
  /** Horas da versão base (grossa + ombro). */
  horasBase: number
  /** Preço da versão base (grossa + ombro), em reais. */
  precoBase: number
  unissex: boolean
}

// Valores provisórios: a Thamy ainda vai confirmar preços e durações.
export const MODELOS: readonly Modelo[] = [
  { id: 'knotless', nome: 'Knotless', nomeCurto: 'Knotless', inicial: 'K', foto: knotless, faixa: '5–6h', horasBase: 5, precoBase: 280, unissex: false },
  { id: 'box-braids', nome: 'Box Braids', nomeCurto: 'Box', inicial: 'B', foto: boxBraids, faixa: '5–7h', horasBase: 5, precoBase: 260, unissex: false },
  { id: 'nago', nome: 'Nagô desenhada', nomeCurto: 'Nagô', inicial: 'N', foto: nago, faixa: '2–3h', horasBase: 2, precoBase: 120, unissex: true },
  { id: 'ghana', nome: 'Ghana Braids', nomeCurto: 'Ghana', inicial: 'G', foto: ghana, faixa: '3–4h', horasBase: 3, precoBase: 180, unissex: false },
  { id: 'gypsy', nome: 'Gypsy Braids', nomeCurto: 'Gypsy', inicial: 'G', foto: gypsy, faixa: '6–8h', horasBase: 6, precoBase: 340, unissex: false },
  { id: 'masculinas', nome: 'Tranças masculinas', nomeCurto: 'Masc', inicial: 'T', foto: masculinas, faixa: '1–2h', horasBase: 1, precoBase: 80, unissex: false },
]

export type EspessuraId = 'grossa' | 'media' | 'fina'

export interface Espessura {
  id: EspessuraId
  rotulo: string
  minusculo: string
  /** Lado da grade de repartições desenhada no tile (2 = 2x2). */
  grade: 2 | 3 | 5
  precoExtra: number
  horasExtra: number
  delta: string
}

export const ESPESSURAS: readonly Espessura[] = [
  { id: 'grossa', rotulo: 'Grossa', minusculo: 'grossa', grade: 2, precoExtra: 0, horasExtra: 0, delta: 'base' },
  { id: 'media', rotulo: 'Média', minusculo: 'média', grade: 3, precoExtra: 20, horasExtra: 1, delta: '+1h · +R$20' },
  { id: 'fina', rotulo: 'Fina', minusculo: 'fina', grade: 5, precoExtra: 60, horasExtra: 2, delta: '+2h · +R$60' },
]

export type ComprimentoId = 'ombro' | 'cintura' | 'bumbum'

export interface Comprimento {
  id: ComprimentoId
  rotulo: string
  minusculo: string
  /** Altura (no viewBox 44x46 da silhueta) onde a trança termina. */
  fimTrancaY: number
  precoExtra: number
  delta: string
}

export const COMPRIMENTOS: readonly Comprimento[] = [
  { id: 'ombro', rotulo: 'Ombro', minusculo: 'ombro', fimTrancaY: 19, precoExtra: 0, delta: 'base' },
  { id: 'cintura', rotulo: 'Cintura', minusculo: 'cintura', fimTrancaY: 29, precoExtra: 20, delta: '+R$20' },
  { id: 'bumbum', rotulo: 'Bumbum', minusculo: 'bumbum', fimTrancaY: 40, precoExtra: 50, delta: '+R$50' },
]

/** Pré-seleção ao abrir um modelo: grossa + ombro (o preço que abre = "a partir de"). */
export const ESPESSURA_PADRAO: EspessuraId = 'grossa'
export const COMPRIMENTO_PADRAO: ComprimentoId = 'ombro'

export function acharModelo(id: string | null | undefined): Modelo | undefined {
  return MODELOS.find((m) => m.id === id)
}

export function modeloPorId(id: ModeloId): Modelo {
  const m = acharModelo(id)
  if (!m) throw new Error(`Modelo desconhecido: ${id}`)
  return m
}
