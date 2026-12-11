import { useQuery } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { db, tutte } from '@/lib/supabase'
import { Cerca, Conteggio, Righe, Scelte } from '@/components/comuni/elenco'
import { trova } from '@/lib/elenco'
import { Lettura } from '@/components/comuni/lettura'
import type { Tono } from '@/components/comuni/stato'
import { Vai } from '@/components/vai'

// Tutte le scadenze in un elenco: tributi, calendario fiscale, rate dei mutui, avvisi. Lette dal database.
const ORIGINI = ['Tutte', 'Tributi', 'Calendario fiscale', 'Mutui', 'Avvisi'] as const
type Origine = (typeof ORIGINI)[number]
type Ricerca = { origine: Origine; cerca: string; passate: boolean }

export const Route = createFileRoute('/_gestionale/oggi/scadenze/calendario-e-scadenze')({
  validateSearch: (s: Record<string, unknown>): Ricerca => ({
    origine: ORIGINI.includes(s.origine as Origine) ? (s.origine as Origine) : 'Tutte',
    cerca: typeof s.cerca === 'string' ? s.cerca : '',
    passate: s.passate === true || s.passate === 'true',
  }),
  component: Calendario,
})

function Calendario() {
  const r = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })
  const vai = (n: Partial<Ricerca>) => navigate({ search: (p: Ricerca) => ({ ...p, ...n }), replace: true })
  const oggi = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' }).format(new Date())
  const q = useQuery({
    queryKey: ['calendario_scadenze', 'tutte'],
    queryFn: () => tutte((da, a) => db.from('calendario_scadenze').select('origine,scadenza,titolo,importo,dettaglio,stato,giorni').order('scadenza').range(da, a)),
  })
  const filtra = (d: NonNullable<typeof q.data>) =>
    d.filter((x) => (r.passate ? (x.scadenza ?? '') < oggi : (x.scadenza ?? '') >= oggi) && (r.origine === 'Tutte' || x.origine === r.origine) && trova(r.cerca, x.titolo, x.dettaglio, x.importo))

  return (
    <>
      <h1 className='text-2xl font-bold tracking-tight lg:text-[28px]'>Calendario e scadenze</h1>
      <div className='mt-4'>
        <Scelte valori={ORIGINI.map((o) => ({ id: o, nome: o }))} scelto={r.origine} cambia={(v) => vai({ origine: v })} />
      </div>
      <div className='mt-3 flex flex-wrap items-center gap-2.5'>
        <div className='inline-flex overflow-hidden rounded-lg border border-linea-forte'>
          {[false, true].map((p) => (
            <button key={String(p)} type='button' aria-pressed={r.passate === p} onClick={() => vai({ passate: p })} className='h-11 bg-carta px-4 font-semibold aria-pressed:bg-crema-2 aria-pressed:shadow-[inset_0_-2px_var(--terracotta)]'>
              {p ? 'Passate' : 'Da oggi in poi'}
            </button>
          ))}
        </div>
        <Cerca valore={r.cerca} cambia={(v) => vai({ cerca: v })} segnaposto='Cosa o importo' />
      </div>

      <Lettura q={q} vuoto={(d) => filtra(d).length === 0}>
        {(d) => {
          const righe = r.passate ? filtra(d).reverse() : filtra(d)
          return (
            <>
              <Conteggio n={righe.length} parola={['scadenza', 'scadenze']} />
              <Righe
                righe={righe.map((x, i) => {
                  const g = x.giorni ?? 0
                  const tono: Tono = x.stato && /pagat|fatt|chius/i.test(x.stato) ? 'ok' : !r.passate && g <= 5 ? 'giallo' : 'neutro'
                  return {
                    chiave: `${x.scadenza}-${x.titolo}-${i}`,
                    data: x.scadenza,
                    titolo: x.titolo ?? '',
                    sotto: [x.origine, x.dettaglio].filter(Boolean).join(' · '),
                    importo: x.importo,
                    stato: x.stato ? { tono, testo: x.stato } : !r.passate ? { tono, testo: g === 0 ? 'Oggi' : `Tra ${g} giorni` } : null,
                  }
                })}
              />
            </>
          )
        }}
      </Lettura>

      <p className='mt-5 text-[13px] text-tenue'>
        Vedi anche: <Vai percorso='/fisco/f24-e-dichiarazioni/f24?vista=da-pagare' className='font-semibold text-terracotta-scuro'>F24 da pagare</Vai> ·{' '}
        <Vai percorso='/oggi' className='font-semibold text-terracotta-scuro'>Oggi</Vai>
      </p>
    </>
  )
}
