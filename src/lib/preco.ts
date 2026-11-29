import { modeloPorId, opcaoPadrao, type ModeloId } from '../data/modelos'

export interface Escolha {
  modeloId: ModeloId
  opcaoId: string | null
  adicionais: readonly string[]
  /** Escolha de cada grupo (id do grupo -> id da opção). Grupo ausente usa a primeira opção. */
  grupos?: Readonly<Record<string, string>>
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

export function calcularOrcamento({ modeloId, opcaoId, adicionais, grupos = {} }: Escolha): Orcamento {
  const modelo = modeloPorId(modeloId)
  const opcao = modelo.opcoes.find((o) => o.id === opcaoId) ?? opcaoPadrao(modelo)
  const extras = (modelo.adicionais ?? []).filter((a) => adicionais.includes(a.id))
  const escolhas = (modelo.grupos ?? []).map((g) => ({
    escolhida: g.opcoes.find((o) => o.id === grupos[g.id]) ?? g.opcoes[0]!,
    padrao: g.opcoes[0]!,
  }))
  const fixo = escolhas.find((e) => e.escolhida.precoFixo != null)?.escolhida.precoFixo
  const precoTotal =
    fixo ??
    opcao.preco +
      extras.reduce((soma, a) => soma + a.preco, 0) +
      escolhas.reduce((soma, e) => soma + (e.escolhida.delta ?? 0), 0)
  const horasTotal = modelo.horas
  // Só entra no resumo o que foge do padrão de cada grupo ("sem cachos" e "material incluso" ficam de fora).
  const naoPadrao = escolhas.filter((e) => e.escolhida !== e.padrao).map((e) => e.escolhida.minusculo)
  const detalhes = [opcao.minusculo, ...extras.map((a) => a.minusculo), ...naoPadrao].join(' · ')
  return {
    precoTotal,
    horasTotal,
    descricao: `${modelo.nome} · ${detalhes}`,
    detalhes,
    estimativa: `~${horasTotal}h · R$ ${precoTotal}`,
  }
}
