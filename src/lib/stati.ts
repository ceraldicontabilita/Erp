import type { Tono } from '@/components/comuni/stato'

/** Stato di pagamento di una fattura ricevuta, in parole del titolare. Giallo = c'è qualcosa da fare. */
export const STATO_FATTURA: Record<string, { tono: Tono; testo: string }> = {
  pagata_in_banca: { tono: 'ok', testo: 'Pagata in banca' },
  pagata_dichiarata: { tono: 'ok', testo: 'Pagata' },
  pagata_contanti: { tono: 'ok', testo: 'Pagata in contanti' },
  pagata_differenza_minima: { tono: 'ok', testo: 'Pagata (centesimi di differenza)' },
  pagata_carta_personale: { tono: 'info', testo: 'Pagata con carta personale' },
  compensata_nota_credito: { tono: 'ok', testo: 'Chiusa da nota di credito' },
  saldo_cumulativo_documentato: { tono: 'ok', testo: 'Pagata con bonifico cumulativo' },
  non_da_pagare: { tono: 'neutro', testo: 'Non si paga' },
  pagata_in_parte: { tono: 'giallo', testo: 'Pagata in parte' },
  banca_da_collegare: { tono: 'giallo', testo: 'Bonifico da trovare' },
  misto_da_decidere: { tono: 'giallo', testo: 'Cassa o banca: da decidere' },
  senza_metodo: { tono: 'giallo', testo: 'Manca cassa o banca' },
  cassa_da_verificare: { tono: 'giallo', testo: 'Cassa da verificare' },
  storico_pagata_da_verificare: { tono: 'giallo', testo: 'Pagamento da verificare' },
}

export const statoFattura = (s: string | null, metodo?: string | null) => {
  const x = (s && STATO_FATTURA[s]) || { tono: 'neutro' as Tono, testo: s ?? 'Stato non letto' }
  return s === 'pagata_dichiarata' && metodo === 'cassa' ? { ...x, testo: 'Pagata in cassa' } : x
}

/** Autofattura di una fattura estera. */
export const statoAutofattura = (s: string | null): { tono: Tono; testo: string } => {
  if (!s) return { tono: 'neutro', testo: 'Stato non letto' }
  if (s === 'emessa nei termini') return { tono: 'ok', testo: 'Autofattura emessa' }
  if (s === 'emessa in ritardo') return { tono: 'info', testo: 'Autofattura emessa in ritardo' }
  if (s === 'non dovuta') return { tono: 'neutro', testo: 'Autofattura non dovuta' }
  if (s.startsWith('scaduta')) return { tono: 'rosso', testo: 'Autofattura scaduta: da emettere' }
  if (s === 'da emettere') return { tono: 'giallo', testo: 'Autofattura da emettere' }
  return { tono: 'giallo', testo: s.charAt(0).toUpperCase() + s.slice(1) }
}
