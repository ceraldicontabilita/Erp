import { useQuery } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { data as fData } from '@/lib/formato'
import { db, tutte } from '@/lib/supabase'
import { Cerca, Conteggio, Righe } from '@/components/comuni/elenco'
import { trova } from '@/lib/elenco'
import { Lettura } from '@/components/comuni/lettura'
import { Avviso, type Tono } from '@/components/comuni/stato'
import { Button } from '@/components/ui/button'
import { Vai } from '@/components/vai'

// Anagrafica unica dei fornitori: metodo di pagamento deciso dal titolare, magazzino e lotti.
type Ricerca = { cerca: string; solo: boolean; tutti: boolean }
export const Route = createFileRoute('/_gestionale/acquisti/fornitori/fornitori')({
  validateSearch: (s: Record<string, unknown>): Ricerca => ({ cerca: typeof s.cerca === 'string' ? s.cerca : '', solo: s.solo === true || s.solo === 'true', tutti: s.tutti === true || s.tutti === 'true' }),
  component: Fornitori,
})

const METODO: Record<string, { tono: Tono; testo: string }> = {
  cassa: { tono: 'ok', testo: 'Paga in cassa' },
  banca: { tono: 'ok', testo: 'Paga in banca' },
  misto: { tono: 'info', testo: 'Cassa e banca' },
  'non si paga': { tono: 'neutro', testo: 'Non si paga' },
}

function Fornitori() {
  const r = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })
  const vai = (n: Partial<Ricerca>) => navigate({ search: (p: Ricerca) => ({ ...p, ...n }), replace: true })
  const q = useQuery({
    queryKey: ['fornitori'],
    queryFn: () => tutte((da, a) => db.from('fornitori_scheda').select('soggetto_id,denominazione,partita_iva,metodo,cessato,escluso_magazzino,lotti_stato,ultima_fattura,n_fatture,mancanti').order('denominazione').range(da, a)),
  })
  // Di base: chi ha fatture dal 2026. «Tutti» mostra anche i fornitori solo storici.
  const attivo = (f: { ultima_fattura: string | null }) => (f.ultima_fattura ?? '') >= '2026-01-01'
  const daFare = (f: { metodo: string | null; cessato: boolean | null }) => !f.cessato && !f.metodo
  const filtra = (d: NonNullable<typeof q.data>) => d.filter((f) => (r.tutti || attivo(f)) && (!r.solo || daFare(f)) && trova(r.cerca, f.denominazione, f.partita_iva))

  return (
    <>
      <h1 className='text-2xl font-bold tracking-tight lg:text-[28px]'>Fornitori</h1>
      <div className='mt-3 flex flex-wrap items-center gap-2.5'>
        <div className='inline-flex overflow-hidden rounded-lg border border-linea-forte'>
          {[false, true].map((t) => (
            <button key={String(t)} type='button' aria-pressed={r.tutti === t} onClick={() => vai({ tutti: t })} className='h-11 bg-carta px-4 font-semibold aria-pressed:bg-crema-2 aria-pressed:shadow-[inset_0_-2px_var(--terracotta)]'>
              {t ? 'Tutti' : 'Con fatture 2026'}
            </button>
          ))}
        </div>
        <Cerca valore={r.cerca} cambia={(v) => vai({ cerca: v })} segnaposto='Nome o partita IVA' />
      </div>

      {q.data && q.data.some((f) => attivo(f) && daFare(f)) && (
        <Avviso tono='giallo' azione={<Button variant='outline' className='h-11 bg-carta' onClick={() => vai({ solo: !r.solo })}>{r.solo ? 'Mostra tutti' : 'Mostra solo questi'}</Button>}>
          {(() => {
            const n = q.data.filter((f) => attivo(f) && daFare(f)).length
            return `${n} ${n === 1 ? 'fornitore' : 'fornitori'} senza «cassa o banca»`
          })()}
        </Avviso>
      )}

      <Lettura q={q} vuoto={(d) => filtra(d).length === 0}>
        {(d) => {
          const righe = filtra(d)
          return (
            <>
              <Conteggio n={righe.length} parola={['fornitore', 'fornitori']} />
              <Righe
                righe={righe.map((f) => ({
                  chiave: f.soggetto_id ?? f.denominazione ?? '',
                  data: f.ultima_fattura,
                  titolo: f.denominazione ?? 'Nome non letto',
                  sotto: [
                    `${f.n_fatture ?? 0} ${f.n_fatture === 1 ? 'fattura' : 'fatture'}${f.ultima_fattura ? `, l’ultima del ${fData(f.ultima_fattura)}` : ''}`,
                    f.escluso_magazzino === false ? 'merce: entra in magazzino' : f.escluso_magazzino ? 'non è merce' : null,
                    f.mancanti?.length ? `manca: ${f.mancanti.join(', ')}` : null,
                  ].filter(Boolean).join(' · '),
                  stato: f.cessato ? { tono: 'neutro' as Tono, testo: 'Cessato' } : (f.metodo && METODO[f.metodo]) || { tono: 'giallo' as Tono, testo: 'Manca cassa o banca' },
                }))}
              />
            </>
          )
        }}
      </Lettura>

      <p className='mt-5 text-[13px] text-tenue'>
        Vedi anche: <Vai percorso='/acquisti/fatture-ricevute/fatture' className='font-semibold text-terracotta-scuro'>Fatture ricevute</Vai> ·{' '}
        <Vai percorso='/pagamenti/da-pagare/da-pagare' className='font-semibold text-terracotta-scuro'>Da pagare</Vai>
      </p>
    </>
  )
}
