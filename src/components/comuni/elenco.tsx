import { Search } from 'lucide-react'
import { data as fData, meseOggi, numero, spostaMese } from '@/lib/formato'
import { intervallo, type RicercaElenco } from '@/lib/elenco'
import { FreccePeriodo } from '@/components/comuni/frecce-periodo'
import { Stato, type Tono } from '@/components/comuni/stato'
import { cn } from '@/lib/utils'

/** Una riga d'elenco: data, chi, cosa, quanto e lo stato in parole. */
export type Riga = {
  chiave: string
  data?: string | null
  titolo: string
  sotto?: string | null
  importo?: number | null
  valuta?: string | null
  stato?: { tono: Tono; testo: string } | null
}

/** Righe impilate su telefono e tablet, a colonne da 1024 px. */
export function Righe({ righe }: { righe: Riga[] }) {
  return (
    <div className='overflow-hidden rounded-xl border bg-carta'>
      {righe.map((r) => (
        <div key={r.chiave} className='grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-0.5 border-b px-3 py-2.5 last:border-b-0 lg:grid-cols-[104px_minmax(0,1fr)_auto_130px] lg:items-center lg:px-4'>
          <span className='num text-[13px] text-muto lg:text-base lg:text-inchiostro'>{r.data ? fData(r.data) : '—'}</span>
          <span className='num text-right lg:order-4'>
            {r.importo == null ? '' : `${numero(r.importo)} ${r.valuta && r.valuta !== 'EUR' ? r.valuta : '€'}`}
          </span>
          <div className='col-span-2 min-w-0 lg:order-2 lg:col-span-1'>
            <div className='font-semibold break-words lg:font-normal'>{r.titolo}</div>
            {r.sotto && <div className='text-[13px] break-words text-muto'>{r.sotto}</div>}
          </div>
          <div className='col-span-2 lg:order-3 lg:col-span-1 lg:text-right'>{r.stato && <Stato tono={r.stato.tono}>{r.stato.testo}</Stato>}</div>
        </div>
      ))}
    </div>
  )
}

/** Casella di ricerca a tutta riga. */
export function Cerca({ valore, cambia, segnaposto }: { valore: string; cambia: (v: string) => void; segnaposto: string }) {
  return (
    <label className='flex h-11 min-w-48 flex-1 items-center gap-2 rounded-lg border border-linea-forte bg-carta px-3'>
      <Search className='size-4 text-muto' />
      <input type='search' value={valore} onChange={(e) => cambia(e.target.value)} placeholder={segnaposto} className='w-full bg-transparent outline-none' />
    </label>
  )
}

/** Pastiglie di scelta, tutte visibili. */
export function Scelte<T extends string>({ valori, scelto, cambia }: { valori: { id: T; nome: string }[]; scelto: T; cambia: (v: T) => void }) {
  return (
    <div className='flex gap-1.5 overflow-x-auto pb-0.5'>
      {valori.map((v) => (
        <button key={v.id} type='button' aria-pressed={v.id === scelto} onClick={() => cambia(v.id)}
          className={cn('h-11 flex-none rounded-full border border-linea-forte bg-carta px-4 font-semibold aria-pressed:border-inchiostro aria-pressed:bg-inchiostro aria-pressed:text-white')}>
          {v.nome}
        </button>
      ))}
    </div>
  )
}

/** «N righe · totale» sopra l'elenco. */
export function Conteggio({ n, parola, totale }: { n: number; parola: [string, string]; totale?: number }) {
  return (
    <p className='mt-3 mb-2 text-sm text-muto'>
      {n} {n === 1 ? parola[0] : parola[1]}
      {totale != null && <> · <span className='num'>{numero(totale)} €</span></>}
    </p>
  )
}

/** Testo normalizzato per la ricerca: minuscole, senza accenti. */
/** Mese/Anno, frecce e ricerca. */
export function BarraPeriodo({ r, vai, segnaposto, primoAnno = 2026 }: { r: RicercaElenco; vai: (n: Partial<RicercaElenco>) => void; segnaposto: string; primoAnno?: number }) {
  const passo = r.periodo === 'anno' ? 12 : 1
  const ultimo = meseOggi()
  const prima = spostaMese(r.mese, -passo)
  const dopo = spostaMese(r.mese, passo)
  return (
    <div className='mt-3 flex flex-wrap items-center gap-2.5'>
      <div className='inline-flex overflow-hidden rounded-lg border border-linea-forte'>
        {(['mese', 'anno'] as const).map((p) => (
          <button key={p} type='button' aria-pressed={r.periodo === p} onClick={() => vai({ periodo: p })}
            className='h-11 bg-carta px-4 font-semibold aria-pressed:bg-crema-2 aria-pressed:shadow-[inset_0_-2px_var(--terracotta)]'>
            {p === 'mese' ? 'Mese' : 'Anno'}
          </button>
        ))}
      </div>
      <FreccePeriodo
        etichetta={intervallo(r).etichetta}
        prima={Number(prima.slice(0, 4)) >= primoAnno ? () => vai({ mese: prima }) : undefined}
        dopo={dopo.slice(0, r.periodo === 'anno' ? 4 : 7) <= ultimo.slice(0, r.periodo === 'anno' ? 4 : 7) ? () => vai({ mese: dopo }) : undefined}
      />
      <Cerca valore={r.cerca} cambia={(v) => vai({ cerca: v })} segnaposto={segnaposto} />
    </div>
  )
}
