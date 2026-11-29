import { formatarDiaCurto, formatarHora } from '../data/agenda'
import type { Orcamento } from './preco'

export interface Pedido {
  nome: string
  /** Cores que a cliente quer (texto livre). */
  cores?: string
  orcamento: Orcamento
  diaIso: string
  inicio: number
}

function codigoPedido(): string {
  return `BB${String(Date.now() % 10000).padStart(4, '0')}`
}

export function montarMensagem({ nome, cores, orcamento, diaIso, inicio }: Pedido): string {
  return [
    `Oi, Thamy! Quero agendar minha trança (Pedido #${codigoPedido()}):`,
    `- Nome: ${nome}`,
    `- Modelo: ${orcamento.descricao}`,
    ...(cores ? [`- Cores: ${cores}`] : []),
    `- Dia/Horário: ${formatarDiaCurto(diaIso)} · ${formatarHora(inicio)}–${formatarHora(inicio + orcamento.horasTotal)}`,
    `- Estimativa: ${orcamento.estimativa}`,
  ].join('\n')
}

/** Abre o WhatsApp da Thamy com a mensagem pronta. Sem número configurado, mostra a mensagem num alerta. */
export function enviarPedido(pedido: Pedido): void {
  const mensagem = montarMensagem(pedido)
  const numero = (import.meta.env.VITE_WHATSAPP_NUMBER ?? '').replace(/\D/g, '')
  if (!numero) {
    window.alert(mensagem)
    return
  }
  window.open(`https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`, '_blank', 'noopener')
}
