import {
  COMPRIMENTOS,
  MATERIAIS,
  modeloPorId,
  type ComprimentoId,
  type MaterialId,
  type ModeloId,
} from '../data/modelos'

export interface Escolha {
  modeloId: ModeloId
  material: MaterialId
  comprimento: ComprimentoId
}

export interface Orcamento {
  precoTotal: number
  horasTotal: number
  /** "Knotless · jumbo · ombro" */
  descricao: string
  /** "jumbo · ombro" */
  detalhes: string
  /** "~5h · R$ 280" */
  estimativa: string
}

export function calcularOrcamento({ modeloId, material, comprimento }: Escolha): Orcamento {
  const modelo = modeloPorId(modeloId)
  const m = MATERIAIS.find((item) => item.id === material) ?? MATERIAIS[0]!
  const c = COMPRIMENTOS.find((item) => item.id === comprimento) ?? COMPRIMENTOS[0]!
  const precoTotal = modelo.precoBase + m.precoExtra + c.precoExtra
  const horasTotal = modelo.horasBase
  const detalhes = `${m.minusculo} · ${c.minusculo}`
  return {
    precoTotal,
    horasTotal,
    descricao: `${modelo.nome} · ${detalhes}`,
    detalhes,
    estimativa: `~${horasTotal}h · R$ ${precoTotal}`,
  }
}
