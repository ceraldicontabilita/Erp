import { useQuery } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import type { Voce } from '@/lib/database.types'
import { giornoMese, numero } from '@/lib/formato'
import { dati, db, tutte } from '@/lib/supabase'
import { BarraPeriodo, Conteggio, Righe } from '@/components/comuni/elenco'
import { intervallo, leggiRicerca, trova, type RicercaElenco } from '@/lib/elenco'
import { Lettura } from '@/components/comuni/lettura'
import { Avviso } from '@/components/comuni/stato'
import { Button } from '@/components/ui/button'
import { Vai } from '@/components/vai'
import { SITO_ATTUALE } from '@/navigazione'

// Chiusure giornaliere del registratore, dagli XML dei corrispettivi. Un giorno chiuso non si stima mai.
export const Route = createFileRoute('/_gestionale/vendite/chiusure-e-cassa/corrispettivi')({
  validateSearch: (s: Record<string, unknown>) => leggiRicerca(s),
  component: Corrispettivi,
})

function Corrispettivi() {
  const r = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })
  const vai = (n: Partial<RicercaElenco>) => navigate({ search: (p: RicercaElenco) => ({ ...p, ...n }), replace: true })
  const { dal, al } = intervallo(r)
  const q = useQuery({
    queryKey: ['corrispettivi', dal, al],
    queryFn: () => tutte((da, a) => db.from('corrispettivi').select('id,data,progressivo,rilevato_il,venduto,pagato_contanti,pagato_elettronico').gte('data', dal).lt('data', al).order('data', { ascending: false }).range(da, a)),
  })
  // Giorni senza chiusura: lo dice il database (esclude i giorni chiusi col giorno dopo e quelli di chiusura del locale).
  const mancano = useQuery({ queryKey: ['da_caricare'], queryFn: async () => dati(await db.rpc('da_caricare')) as unknown as Voce[] })
  const voce = mancano.data?.find((v) => v.chiave === 'corrispettivi')

  return (
    <>
      <h1 className='text-2xl font-bold tracking-tight lg:text-[28px]'>Corrispettivi</h1>
      <BarraPeriodo r={r} vai={vai} segnaposto='Giorno, numero o importo' />

      {voce && (
        <Avviso tono='giallo' azione={<Button asChild variant='outline' className='h-11 bg-carta'><a href={`${SITO_ATTUALE}#/s1/importa`} target='_blank' rel='noopener'>Carica gli XML</a></Button>}>
          {voce.titolo}: {voce.dettaglio.split('.')[0]}
        </Avviso>
      )}

      <Lettura q={q} vuoto={(d) => d.filter((c) => trova(r.cerca, c.data, c.progressivo, c.venduto)).length === 0}>
        {(d) => {
          const righe = d.filter((c) => trova(r.cerca, c.data, c.progressivo, c.venduto))
          return (
            <>
              <Conteggio n={righe.length} parola={['chiusura', 'chiusure']} totale={righe.reduce((t, c) => t + (c.venduto ?? 0), 0)} />
              <Righe
                righe={righe.map((c) => {
                  const giorno = c.rilevato_il ? new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' }).format(new Date(c.rilevato_il)) : null
                  return {
                    chiave: c.id,
                    data: c.data,
                    titolo: `Chiusura n. ${c.progressivo ?? '—'}`,
                    sotto: `contanti ${numero(c.pagato_contanti ?? 0)} € · carte ${numero(c.pagato_elettronico ?? 0)} €`,
                    importo: c.venduto,
                    stato: giorno && giorno !== c.data ? { tono: 'info' as const, testo: `Chiusa il ${giornoMese(giorno)}` } : null,
                  }
                })}
              />
            </>
          )
        }}
      </Lettura>

      <p className='mt-5 text-[13px] text-tenue'>
        Vedi anche: <Vai percorso='/contabilita/prima-nota/prima-nota' className='font-semibold text-terracotta-scuro'>Prima nota cassa</Vai> ·{' '}
        <Vai percorso='/vendite/fatture-emesse/fatture-emesse' className='font-semibold text-terracotta-scuro'>Fatture emesse</Vai>
      </p>
    </>
  )
}
