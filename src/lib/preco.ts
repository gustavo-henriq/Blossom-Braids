import {
  COMPRIMENTOS,
  ESPESSURAS,
  modeloPorId,
  type ComprimentoId,
  type EspessuraId,
  type ModeloId,
} from '../data/modelos'

export interface Escolha {
  modeloId: ModeloId
  espessura: EspessuraId
  comprimento: ComprimentoId
}

export interface Orcamento {
  precoTotal: number
  horasTotal: number
  /** "Knotless · grossa · ombro" */
  descricao: string
  /** "~5h · R$ 280" */
  estimativa: string
}

export function calcularOrcamento({ modeloId, espessura, comprimento }: Escolha): Orcamento {
  const modelo = modeloPorId(modeloId)
  const e = ESPESSURAS.find((item) => item.id === espessura) ?? ESPESSURAS[0]!
  const c = COMPRIMENTOS.find((item) => item.id === comprimento) ?? COMPRIMENTOS[0]!
  const precoTotal = modelo.precoBase + e.precoExtra + c.precoExtra
  const horasTotal = Math.round(modelo.horasBase + e.horasExtra)
  return {
    precoTotal,
    horasTotal,
    descricao: `${modelo.nome} · ${e.minusculo} · ${c.minusculo}`,
    estimativa: `~${horasTotal}h · R$ ${precoTotal}`,
  }
}
