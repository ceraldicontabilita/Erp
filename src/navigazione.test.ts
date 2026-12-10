import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { NAVIGAZIONE, TUTTE_LE_PAGINE, percorsoDaVecchio } from './navigazione'

describe('navigazione.ts', () => {
  it('ha le 13 macro categorie del capitolo 1A, in ordine', () => {
    expect(NAVIGAZIONE.map((m) => m.titolo)).toEqual([
      'Oggi', 'Carica', 'Estratti conto', 'Acquisti e fornitori', 'Vendite e incassi', 'Pagamenti',
      'Prima nota e contabilità', 'Riconciliazioni', 'Fisco', 'Personale e paghe', 'Cucina e magazzino',
      'Menu e B&B', 'Archivio e impostazioni',
    ])
  })

  it('ogni pagina compare una volta sola', () => {
    const percorsi = TUTTE_LE_PAGINE.map((p) => p.percorso)
    expect(new Set(percorsi).size).toBe(percorsi.length)
    const vecchi = TUTTE_LE_PAGINE.flatMap((p) => (p.vecchio ? [p.vecchio] : []))
    expect(new Set(vecchi).size).toBe(vecchi.length)
  })

  it('contiene ogni indirizzo vecchio elencato nel capitolo 1A di PROMPT.md', () => {
    const prompt = readFileSync(new URL('../PROMPT.md', import.meta.url), 'utf8')
    const cap = prompt.slice(prompt.indexOf('### 1. Oggi'), prompt.indexOf('### Pagine tolte dal sito vecchio'))
    const attesi = [...cap.matchAll(/vecchio `#\/(s\d+\/[a-z0-9-]+)`/g)].map((m) => m[1])
    const presenti = new Set(TUTTE_LE_PAGINE.map((p) => p.vecchio))
    expect(attesi.filter((v) => !presenti.has(v))).toEqual([])
  })

  it('riscrive i link del sito vecchio', () => {
    expect(percorsoDaVecchio('#/s3/registrazioni')).toBe('/contabilita/prima-nota/prima-nota')
    expect(percorsoDaVecchio('#/s3/conti')).toBe('/estratti-conto?conto=bpm-5462')
    expect(percorsoDaVecchio('#/s5/avvisi/396164')).toBe('/fisco/cartelle-avvisi-e-rateizzi/avvisi-e-cartelle/396164')
    expect(percorsoDaVecchio('#access_token=x&type=recovery')).toBeNull()
  })
})

describe('casa delle pagine', () => {
  it('ogni pagina pronta sta nella macro categoria del suo indirizzo', () => {
    const fuori = TUTTE_LE_PAGINE.filter((p) => p.pronta && !p.percorso.startsWith(`/${p.macro.id}`))
    expect(fuori.map((p) => p.titolo)).toEqual([])
  })
})
