const NUMERO = new Intl.NumberFormat('it-IT', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  useGrouping: 'always',
})
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre']

/** 1.234,56 (senza simbolo) */
export const numero = (n: number) => NUMERO.format(n)
/** 1.234,56 € */
export const euro = (n: number) => `${NUMERO.format(n)} €`
/** aaaa-mm-gg → gg/mm/aaaa */
export const data = (s: string) => `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}`
/** aaaa-mm-gg → gg/mm */
export const giornoMese = (s: string) => `${s.slice(8, 10)}/${s.slice(5, 7)}`
/** aaaa-mm → novembre 2026 */
export const nomeMese = (m: string) => `${MESI[Number(m.slice(5, 7)) - 1]} ${m.slice(0, 4)}`

/** Mese corrente a Roma, aaaa-mm */
export function meseOggi(): string {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' }).format(new Date()).slice(0, 7)
}

/** Sposta un mese aaaa-mm di n mesi */
export function spostaMese(m: string, n: number): string {
  const d = new Date(Number(m.slice(0, 4)), Number(m.slice(5, 7)) - 1 + n, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

/** Primo giorno del mese e primo giorno del mese dopo (intervallo semiaperto) */
export function intervalloMesi(m: string, quanti = 1): { dal: string; al: string } {
  return { dal: `${m}-01`, al: `${spostaMese(m, quanti)}-01` }
}

/** Primo mese del trimestre che contiene m */
export function inizioTrimestre(m: string): string {
  const mese = Number(m.slice(5, 7))
  return `${m.slice(0, 4)}-${String(Math.floor((mese - 1) / 3) * 3 + 1).padStart(2, '0')}`
}
export const nomeTrimestre = (m: string) =>
  `${Math.floor((Number(m.slice(5, 7)) - 1) / 3) + 1}° trimestre ${m.slice(0, 4)}`
