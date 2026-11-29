import knotless from '../assets/lookbook-knotless.webp'
import boxBraids from '../assets/lookbook-box-braids.webp'
import frenchCurls from '../assets/lookbook-french-curls.webp'
import bohoCurls from '../assets/lookbook-boho-curls.webp'
import fauxLocs from '../assets/lookbook-faux-locs.webp'
import nagoMasculina from '../assets/lookbook-nago-masculina.webp'
import ghana from '../assets/lookbook-ghana.webp'
import lemonade from '../assets/lookbook-lemonade.webp'
import fulani from '../assets/lookbook-fulani.webp'
import bigBraids from '../assets/lookbook-big-braids.webp'

export type ModeloId =
  | 'knotless'
  | 'box-braids'
  | 'french-curls'
  | 'boho-curls'
  | 'faux-locs'
  | 'nago-masculina'
  | 'ghana'
  | 'lemonade'
  | 'fulani'
  | 'big-braids'

/** Uma versão do modelo, com o valor fechado que a Thamy cobra. */
export interface Opcao {
  id: string
  rotulo: string
  /** Como aparece no resumo e na mensagem do WhatsApp. */
  minusculo: string
  preco: number
  /** Opções de comprimento mostram a silhueta: altura (viewBox 40x56) onde a trança termina. */
  fimTrancaY?: number
}

/** Algo que se soma à opção escolhida (ex.: tiara nagô). */
export interface Adicional {
  id: string
  rotulo: string
  minusculo: string
  preco: number
}

/** Opção de um grupo de escolha única (ex.: cachos). A primeira do grupo é a padrão. */
export interface OpcaoGrupo {
  id: string
  rotulo: string
  minusculo: string
  /** Quanto soma ao valor da opção principal. */
  delta?: number
  /** Fecha o valor nisso, ignorando o resto (ex.: cliente leva todo o material). */
  precoFixo?: number
}

/** Grupo de escolha única que se combina com a opção principal (ex.: comprimento + cachos). */
export interface Grupo {
  id: string
  rotulo: string
  opcoes: readonly OpcaoGrupo[]
}

export interface Modelo {
  id: ModeloId
  nome: string
  nomeCurto: string
  foto: string
  /** Faixa de duração mostrada no lookbook. PROVISÓRIO: a Thamy ainda vai confirmar. */
  faixa: string
  /** Duração estimada, em horas (usada na agenda). PROVISÓRIO. */
  horas: number
  /** Título do grupo de opções no agendamento. */
  rotuloOpcoes: string
  opcoes: readonly Opcao[]
  adicionais?: readonly Adicional[]
  grupos?: readonly Grupo[]
}

const CHANEL = 14
const OMBRO = 18
const LONG_BOB = 24
const CINTURA = 31

// PROVISÓRIO: a Thamy passou "com poucos/muitos cachos" como valor fechado, sem dizer o comprimento.
// Aqui os cachos somam a diferença sobre a cintura e combinam com qualquer comprimento; confirmar com ela.
const cachos = (poucos: number, muitos: number): Grupo => ({
  id: 'cachos',
  rotulo: 'Cachos',
  opcoes: [
    { id: 'sem', rotulo: 'Sem cachos', minusculo: 'sem cachos' },
    { id: 'poucos', rotulo: 'Poucos cachos', minusculo: 'com poucos cachos', delta: poucos },
    { id: 'muitos', rotulo: 'Muitos cachos', minusculo: 'com muitos cachos', delta: muitos },
  ],
})

/** Com todo o material da cliente o valor fecha num preço só. */
const material = (precoFixo: number): Grupo => ({
  id: 'material',
  rotulo: 'Material',
  opcoes: [
    { id: 'incluso', rotulo: 'Da Thamy', minusculo: 'material incluso' },
    { id: 'cliente', rotulo: 'Levo o material', minusculo: 'material da cliente', precoFixo },
  ],
})

/** Ids de todos os grupos (para limpar a URL ao trocar de modelo). */
export const IDS_GRUPOS = ['cachos', 'material'] as const

// Valores passados pela Thamy (nov/2026). Durações ainda provisórias.
export const MODELOS: readonly Modelo[] = [
  {
    id: 'knotless',
    nome: 'Knotless Braids',
    nomeCurto: 'Knotless',
    foto: knotless,
    faixa: '5–6h',
    horas: 5,
    rotuloOpcoes: 'Comprimento',
    opcoes: [
      { id: 'chanel', rotulo: 'Chanel', minusculo: 'chanel', preco: 200, fimTrancaY: CHANEL },
      { id: 'long-bob', rotulo: 'Long bob', minusculo: 'long bob', preco: 215, fimTrancaY: LONG_BOB },
      { id: 'cintura', rotulo: 'Cintura', minusculo: 'cintura', preco: 225, fimTrancaY: CINTURA },
    ],
    grupos: [cachos(25, 55), material(150)],
  },
  {
    id: 'box-braids',
    nome: 'Box Braids',
    nomeCurto: 'Box',
    foto: boxBraids,
    faixa: '5–7h',
    horas: 5,
    rotuloOpcoes: 'Comprimento',
    opcoes: [
      { id: 'chanel', rotulo: 'Chanel', minusculo: 'chanel', preco: 215, fimTrancaY: CHANEL },
      { id: 'long-bob', rotulo: 'Long bob', minusculo: 'long bob', preco: 230, fimTrancaY: LONG_BOB },
      { id: 'cintura', rotulo: 'Cintura', minusculo: 'cintura', preco: 250, fimTrancaY: CINTURA },
    ],
    grupos: [cachos(25, 40), material(150)],
  },
  {
    id: 'french-curls',
    nome: 'French Curls',
    nomeCurto: 'French',
    foto: frenchCurls,
    faixa: '6–7h',
    horas: 6,
    rotuloOpcoes: 'Comprimento',
    opcoes: [
      { id: 'ombro', rotulo: 'Ombro', minusculo: 'ombro', preco: 235, fimTrancaY: OMBRO },
      { id: 'cintura', rotulo: 'Cintura', minusculo: 'cintura', preco: 265, fimTrancaY: CINTURA },
    ],
    adicionais: [{ id: 'tiara-nago', rotulo: 'Tiara nagô', minusculo: 'tiara nagô', preco: 20 }],
  },
  {
    id: 'boho-curls',
    nome: 'Boho Curls',
    nomeCurto: 'Boho',
    foto: bohoCurls,
    faixa: '6–7h',
    horas: 6,
    rotuloOpcoes: 'Comprimento',
    opcoes: [
      { id: 'chanel', rotulo: 'Chanel', minusculo: 'chanel', preco: 230, fimTrancaY: CHANEL },
      { id: 'cintura', rotulo: 'Cintura', minusculo: 'cintura', preco: 250, fimTrancaY: CINTURA },
    ],
  },
  {
    id: 'faux-locs',
    nome: 'Faux Locs',
    nomeCurto: 'Faux locs',
    foto: fauxLocs,
    faixa: '5–6h',
    horas: 5,
    rotuloOpcoes: 'Método',
    opcoes: [
      { id: 'individual', rotulo: 'Individual', minusculo: 'método individual (menos volume)', preco: 280 },
      { id: 'crochet', rotulo: 'Crochet', minusculo: 'método crochet (mais volume)', preco: 300 },
    ],
  },
  {
    id: 'nago-masculina',
    nome: 'Nagô masculina',
    nomeCurto: 'Nagô masc.',
    foto: nagoMasculina,
    faixa: '1–2h',
    horas: 1,
    rotuloOpcoes: 'Estilo',
    opcoes: [
      { id: 'sem-desenho', rotulo: 'Sem desenho', minusculo: 'sem desenho', preco: 55 },
      { id: 'com-desenho', rotulo: 'Com desenho', minusculo: 'com desenho', preco: 70 },
      { id: 'com-jumbo', rotulo: 'Com jumbo', minusculo: 'com jumbo', preco: 80 },
    ],
  },
  {
    id: 'ghana',
    nome: 'Ghana Braids',
    nomeCurto: 'Ghana',
    foto: ghana,
    faixa: '3–4h',
    horas: 3,
    rotuloOpcoes: 'Estilo',
    opcoes: [
      { id: 'basica', rotulo: 'Básica', minusculo: 'básica', preco: 130 },
      { id: 'desenhada', rotulo: 'Desenhada', minusculo: 'desenhada', preco: 150 },
      { id: 'cacho-ponta', rotulo: 'Cacho na ponta', minusculo: 'com cacho na ponta', preco: 165 },
      { id: 'cachos-comprimento', rotulo: 'Cachos no comprimento', minusculo: 'com cachos no comprimento', preco: 180 },
    ],
  },
  {
    id: 'lemonade',
    nome: 'Lemonade Braids',
    nomeCurto: 'Lemonade',
    foto: lemonade,
    faixa: '3–4h',
    horas: 4,
    rotuloOpcoes: 'Estilo',
    opcoes: [
      { id: 'basica', rotulo: 'Básica', minusculo: 'básica', preco: 150 },
      { id: 'cacho-ponta', rotulo: 'Cachos na ponta', minusculo: 'com cachos na ponta', preco: 175 },
      { id: 'cachos-comprimento', rotulo: 'Cachos no comprimento', minusculo: 'com cachos no comprimento', preco: 190 },
    ],
  },
  {
    id: 'fulani',
    nome: 'Fulani Braids',
    nomeCurto: 'Fulani',
    foto: fulani,
    faixa: '4–5h',
    horas: 5,
    rotuloOpcoes: 'Estilo (qualquer comprimento)',
    opcoes: [
      { id: 'sem-cachos', rotulo: 'Sem cachos', minusculo: 'sem cachos', preco: 230 },
      { id: 'com-cachos', rotulo: 'Com cachos', minusculo: 'com cachos', preco: 280 },
    ],
  },
  {
    id: 'big-braids',
    nome: 'Big Braids',
    nomeCurto: 'Big',
    foto: bigBraids,
    faixa: '3–4h',
    horas: 3,
    rotuloOpcoes: 'Estilo',
    opcoes: [
      { id: 'basica', rotulo: 'Básica', minusculo: 'básica', preco: 195 },
      { id: 'com-cachos', rotulo: 'Com cachos', minusculo: 'com cachos', preco: 220 },
      { id: 'com-micangas', rotulo: 'Com miçangas', minusculo: 'com miçangas', preco: 235 },
    ],
  },
]

/** Menor valor do modelo (o "a partir de"). */
export function precoMinimo(m: Modelo): number {
  return Math.min(...m.opcoes.map((o) => o.preco))
}

/** Opção que abre selecionada: a primeira da lista. */
export function opcaoPadrao(m: Modelo): Opcao {
  return m.opcoes[0]!
}

export function acharModelo(id: string | null | undefined): Modelo | undefined {
  return MODELOS.find((m) => m.id === id)
}

export function modeloPorId(id: ModeloId): Modelo {
  const m = acharModelo(id)
  if (!m) throw new Error(`Modelo desconhecido: ${id}`)
  return m
}
