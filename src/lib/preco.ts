import { modeloPorId, opcaoPadrao, type ModeloId } from '../data/modelos'

export interface Escolha {
  modeloId: ModeloId
  opcaoId: string | null
  adicionais: readonly string[]
}

export interface Orcamento {
  precoTotal: number
  horasTotal: number
  /** "Knotless Braids · chanel" */
  descricao: string
  /** "chanel · tiara nagô" */
  detalhes: string
  /** "~5h · R$ 200" */
  estimativa: string
}

export function calcularOrcamento({ modeloId, opcaoId, adicionais }: Escolha): Orcamento {
  const modelo = modeloPorId(modeloId)
  const opcao = modelo.opcoes.find((o) => o.id === opcaoId) ?? opcaoPadrao(modelo)
  const extras = (modelo.adicionais ?? []).filter((a) => adicionais.includes(a.id))
  const precoTotal = opcao.preco + extras.reduce((soma, a) => soma + a.preco, 0)
  const horasTotal = modelo.horas
  const detalhes = [opcao.minusculo, ...extras.map((a) => a.minusculo)].join(' · ')
  return {
    precoTotal,
    horasTotal,
    descricao: `${modelo.nome} · ${detalhes}`,
    detalhes,
    estimativa: `~${horasTotal}h · R$ ${precoTotal}`,
  }
}
