import type { NavigateOptions } from '@tanstack/react-router'

/** Trasforma un percorso con ricerca («/estratti-conto?conto=paypal») nelle opzioni del router. */
export function opzioniPercorso(percorso: string): NavigateOptions {
  const [to, query] = percorso.split('?')
  const search = Object.fromEntries(new URLSearchParams(query ?? ''))
  return { to, search } as NavigateOptions
}

/** Il percorso attuale coincide con quello della voce di menu (stesso indirizzo e stessi filtri dichiarati). */
export function attivo(percorso: string, pathname: string, search: Record<string, unknown>): boolean {
  const [to, query] = percorso.split('?')
  if (to !== pathname) return false
  const voluti = new URLSearchParams(query ?? '')
  for (const [k, v] of voluti) if (String(search[k] ?? '') !== v) return false
  return true
}
