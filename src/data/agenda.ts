// Agenda PROVISÓRIA (mock). Na próxima fase vem do painel da Thamy (/painel).
// Atendimento seg–sáb, 08h–20h. Domingo fechado.

export const HORA_ABRE = 8
export const HORA_FECHA = 20

/** Dias sem nenhum horário livre (AAAA-MM-DD). */
export const DIAS_LOTADOS: ReadonlySet<string> = new Set(['2026-11-25', '2026-11-28', '2026-12-02'])

/** Blocos ocupados por dia: [início, fim) em horas cheias. */
export const BLOCOS_OCUPADOS: Readonly<Record<string, ReadonlyArray<readonly [number, number]>>> = {
  '2026-11-23': [[15, 18]],
  '2026-11-24': [[8, 12]],
  '2026-11-27': [[10, 13]],
}

const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'] as const
export const MESES_CURTOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'] as const
const MESES_LONGOS = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
] as const

export function paraIso(ano: number, mes0: number, dia: number): string {
  return `${ano}-${String(mes0 + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
}

export function deIso(iso: string): Date {
  const [a, m, d] = iso.split('-').map(Number)
  return new Date(a!, m! - 1, d!, 12, 0, 0)
}

export function hojeIso(): string {
  const h = new Date()
  return paraIso(h.getFullYear(), h.getMonth(), h.getDate())
}

export function formatarHora(h: number): string {
  return `${String(h).padStart(2, '0')}:00`
}

/** "seg 23/11" */
export function formatarDiaCurto(iso: string): string {
  const dt = deIso(iso)
  return `${SEMANA[dt.getDay()]} ${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}`
}

/** "seg, 23 nov" */
export function formatarDiaTitulo(iso: string): string {
  const dt = deIso(iso)
  return `${SEMANA[dt.getDay()]}, ${String(dt.getDate()).padStart(2, '0')} ${MESES_CURTOS[dt.getMonth()]}`
}

/** "25/11" */
export function formatarDiaMes(iso: string): string {
  const [, mm, dd] = iso.split('-')
  return `${dd}/${mm}`
}

export function diaFechado(iso: string, hoje: string): boolean {
  return deIso(iso).getDay() === 0 || iso <= hoje
}

export function diaLotado(iso: string): boolean {
  return DIAS_LOTADOS.has(iso)
}

export function cabeNoDia(iso: string, inicio: number, duracao: number, hoje: string): boolean {
  if (diaFechado(iso, hoje) || diaLotado(iso)) return false
  const fim = inicio + duracao
  if (inicio < HORA_ABRE || fim > HORA_FECHA) return false
  return (BLOCOS_OCUPADOS[iso] ?? []).every(([a, b]) => !(inicio < b && fim > a))
}

export function horariosLivres(iso: string, duracao: number, hoje: string): number[] {
  const livres: number[] = []
  for (let h = HORA_ABRE; h < HORA_FECHA; h++) {
    if (cabeNoDia(iso, h, duracao, hoje)) livres.push(h)
  }
  return livres
}

export type EstadoDia = 'fechado' | 'lotado' | 'livre'

export interface CelulaDia {
  iso: string
  dia: number
  estado: EstadoDia
  /** Mostra "dez" em cima do dia 1 quando o mês vira dentro da grade. */
  selo?: string
}

export interface GradeMes {
  titulo: string
  /** Espaços vazios antes do primeiro dia (coluna de domingo = 0). */
  vazios: number
  dias: CelulaDia[]
}

/** Os dois meses navegáveis: o atual e o próximo. */
export function mesesNavegaveis(hoje: string): Array<{ ano: number; mes0: number }> {
  const h = deIso(hoje)
  const prox = new Date(h.getFullYear(), h.getMonth() + 1, 1, 12)
  return [
    { ano: h.getFullYear(), mes0: h.getMonth() },
    { ano: prox.getFullYear(), mes0: prox.getMonth() },
  ]
}

function estadoDoDia(iso: string, duracao: number, hoje: string): EstadoDia {
  if (diaFechado(iso, hoje)) return 'fechado'
  if (diaLotado(iso) || horariosLivres(iso, duracao, hoje).length === 0) return 'lotado'
  return 'livre'
}

/**
 * Grade de um mês. No mês atual começa na semana do primeiro dia agendável
 * e completa a última semana com os primeiros dias do mês seguinte.
 */
export function montarGradeMes(ano: number, mes0: number, duracao: number, hoje: string): GradeMes {
  const diasNoMes = new Date(ano, mes0 + 1, 0, 12).getDate()
  const h = deIso(hoje)
  const mesAtual = ano === h.getFullYear() && mes0 === h.getMonth()

  let primeiroDia = 1
  let vazios = new Date(ano, mes0, 1, 12).getDay()

  if (mesAtual) {
    const primeiroAgendavel = new Date(h.getFullYear(), h.getMonth(), h.getDate() + 1, 12)
    while (primeiroAgendavel.getDay() === 0) primeiroAgendavel.setDate(primeiroAgendavel.getDate() + 1)
    const domingoDaSemana = new Date(
      primeiroAgendavel.getFullYear(),
      primeiroAgendavel.getMonth(),
      primeiroAgendavel.getDate() - primeiroAgendavel.getDay(),
      12,
    )
    if (domingoDaSemana.getMonth() === mes0 && domingoDaSemana.getDate() > 1) {
      primeiroDia = domingoDaSemana.getDate()
      vazios = 0
    }
  }

  const dias: CelulaDia[] = []
  for (let d = primeiroDia; d <= diasNoMes; d++) {
    const iso = paraIso(ano, mes0, d)
    dias.push({ iso, dia: d, estado: estadoDoDia(iso, duracao, hoje) })
  }

  let titulo = `${MESES_LONGOS[mes0]} ${ano}`
  if (mesAtual) {
    const ultimoDiaSemana = new Date(ano, mes0, diasNoMes, 12).getDay()
    if (ultimoDiaSemana < 6) {
      const prox = new Date(ano, mes0 + 1, 1, 12)
      const proxAno = prox.getFullYear()
      const proxMes = prox.getMonth()
      for (let d = 1; d <= 6 - ultimoDiaSemana; d++) {
        const iso = paraIso(proxAno, proxMes, d)
        dias.push({
          iso,
          dia: d,
          estado: estadoDoDia(iso, duracao, hoje),
          selo: d === 1 ? MESES_CURTOS[proxMes] : undefined,
        })
      }
      titulo = proxAno === ano
        ? `${MESES_CURTOS[mes0]} – ${MESES_CURTOS[proxMes]} ${ano}`
        : `${MESES_CURTOS[mes0]} ${ano} – ${MESES_CURTOS[proxMes]} ${proxAno}`
    }
  }

  return { titulo, vazios, dias }
}
