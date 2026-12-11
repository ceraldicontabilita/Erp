import { intervalloMesi, meseOggi, nomeMese, numero } from '@/lib/formato'

const piano = (x: string) => x.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')

/** Vero se il testo cercato compare in uno dei campi (minuscole, senza accenti; importi come «1.234,56» o «1234.56»). */
export function trova(testo: string, ...campi: (string | number | null | undefined)[]) {
  const t = piano(testo.trim())
  if (!t) return true
  return campi.some((c) => {
    if (c == null) return false
    if (typeof c === 'number') return numero(c).includes(t) || String(c).includes(t.replace(',', '.'))
    return piano(c).includes(t)
  })
}

/** Ricerca comune degli elenchi: mese o anno, testo, «solo da sistemare». Vive nell'indirizzo, così un link porta già filtrato. */
export type RicercaElenco = { periodo: 'mese' | 'anno'; mese: string; cerca: string; solo: boolean }

export function leggiRicerca(s: Record<string, unknown>, mese = meseOggi(), periodo: 'mese' | 'anno' = 'mese'): RicercaElenco {
  return {
    periodo: s.periodo === 'anno' ? 'anno' : s.periodo === 'mese' ? 'mese' : periodo,
    mese: typeof s.mese === 'string' && /^\d{4}-\d{2}$/.test(s.mese) ? s.mese : mese,
    cerca: typeof s.cerca === 'string' ? s.cerca : '',
    solo: s.solo === true || s.solo === 'true',
  }
}

export function intervallo(r: RicercaElenco): { dal: string; al: string; etichetta: string } {
  if (r.periodo === 'anno') {
    const a = Number(r.mese.slice(0, 4))
    return { dal: `${a}-01-01`, al: `${a + 1}-01-01`, etichetta: `Anno ${a}` }
  }
  return { ...intervalloMesi(r.mese), etichetta: nomeMese(r.mese) }
}

