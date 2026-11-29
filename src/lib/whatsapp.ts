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

/** WhatsApp da Thamy: +55 81 99788-2472. `VITE_WHATSAPP_NUMBER` sobrescreve (ex.: testes). */
const NUMERO_THAMY = '5581997882472'
const numero = (import.meta.env.VITE_WHATSAPP_NUMBER || NUMERO_THAMY).replace(/\D/g, '')

export function linkWhatsapp(mensagem: string): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`
}

/** Abre o WhatsApp da Thamy com a mensagem pronta. */
export function enviarPedido(pedido: Pedido): void {
  window.open(linkWhatsapp(montarMensagem(pedido)), '_blank', 'noopener')
}
