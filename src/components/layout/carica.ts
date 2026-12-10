import { SITO_ATTUALE } from '@/navigazione'

// Il motore unico di importazione (cap. 4) nel sito nuovo non è ancora costruito:
// «Carica» apre la pagina Importa del sito attuale, che usa lo stesso database.
export const INDIRIZZO_CARICA = `${SITO_ATTUALE}#/s1/importa`
export function apriCarica() {
  window.open(INDIRIZZO_CARICA, '_blank', 'noopener')
}
