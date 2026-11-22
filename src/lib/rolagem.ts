export function reduzMovimento(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

/** Rola até o elemento ficar a `margem` px do topo da tela. */
export function rolarAte(el: Element | null, margem = 16): void {
  if (!el) return
  const top = window.scrollY + el.getBoundingClientRect().top - margem
  window.scrollTo({ top: Math.max(0, top), behavior: reduzMovimento() ? 'auto' : 'smooth' })
}

/** Rola o mínimo para mostrar de `topo` até `fundo`, sem esconder o topo. */
export function rolarOSuficiente(topo: Element | null, fundo: Element | null, margem = 16): void {
  if (!topo) return
  const rTopo = topo.getBoundingClientRect()
  const rFundo = (fundo ?? topo).getBoundingClientRect()
  const vh = window.innerHeight
  let delta = 0
  if (rFundo.bottom > vh - margem) {
    delta = rFundo.bottom - (vh - margem)
    if (rTopo.top - delta < margem) delta = Math.max(0, rTopo.top - margem)
  } else if (rTopo.top < margem) {
    delta = rTopo.top - margem
  }
  if (Math.abs(delta) > 2) window.scrollBy({ top: delta, behavior: reduzMovimento() ? 'auto' : 'smooth' })
}

/** Roda depois que o React pintou a atualização. */
export function depoisDoRender(fn: () => void): void {
  requestAnimationFrame(() => requestAnimationFrame(fn))
}
