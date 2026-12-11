import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { SITO_ATTUALE, TUTTE_LE_PAGINE } from '@/navigazione'
import type { Voce } from '@/lib/database.types'
import { euro, giornoMese } from '@/lib/formato'
import { dati, db } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import { Lettura } from '@/components/comuni/lettura'
import { Stato } from '@/components/comuni/stato'
import { Vai } from '@/components/vai'

export const Route = createFileRoute('/_gestionale/oggi/')({ component: Oggi })

const PAROLA = { rosso: 'Da fare', giallo: 'Da controllare', info: 'Da sapere' } as const

function oggiRoma(spostaGiorni = 0) {
  const d = new Date(Date.now() + spostaGiorni * 86_400_000)
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' }).format(d)
}

/** Dove si risolve una voce: la pagina nel sito nuovo se è pronta, altrimenti la stessa nel sito attuale. */
function Destinazione({ pagina, children }: { pagina: string; children: React.ReactNode }) {
  const p = TUTTE_LE_PAGINE.find((x) => x.vecchio === pagina)
  const classe = 'inline-flex h-11 items-center justify-center rounded-lg border border-linea-forte bg-carta px-4 font-semibold hover:border-inchiostro'
  if (p?.pronta) return <Vai percorso={p.percorso} className={classe}>{children}</Vai>
  return (
    <a href={`${SITO_ATTUALE}#/${pagina}`} target='_blank' rel='noopener' className={classe}>
      {children}
    </a>
  )
}

function Elenco({ voci, bottone }: { voci: Voce[]; bottone: string }) {
  return (
    <div className='overflow-hidden rounded-xl border bg-carta'>
      {voci.map((v) => (
        <div
          key={v.chiave}
          className={cn(
            'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-l-4 px-3 py-2.5 last:border-b-0 lg:grid-cols-[136px_minmax(0,1fr)_auto] lg:border-l-0 lg:px-4 lg:py-3.5',
            v.gravita === 'rosso' ? 'border-l-rosso' : v.gravita === 'giallo' ? 'border-l-giallo-linea' : 'border-l-transparent'
          )}
        >
          <Stato tono={v.gravita} className='hidden justify-self-start lg:inline-flex'>
            {PAROLA[v.gravita]}
          </Stato>
          <div className='min-w-0'>
            <div className='leading-snug font-bold'>{v.titolo}</div>
            <div className='mt-0.5 text-sm text-muto'>{v.dettaglio}</div>
          </div>
          <Destinazione pagina={v.pagina}>{bottone}</Destinazione>
        </div>
      ))}
    </div>
  )
}

function Oggi() {
  const daCaricare = useQuery({
    queryKey: ['da_caricare'],
    queryFn: async () => dati(await db.rpc('da_caricare')) as unknown as Voce[],
  })
  const cose = useQuery({
    queryKey: ['cose_da_guardare'],
    queryFn: async () => (dati(await db.rpc('cose_da_guardare')) as unknown as { voci: Voce[] }).voci,
  })
  const scadenze = useQuery({
    queryKey: ['calendario_scadenze', 'prossimi-15'],
    queryFn: async () =>
      dati(
        await db
          .from('calendario_scadenze')
          .select('scadenza,titolo,importo,origine,pagina')
          .gte('scadenza', oggiRoma())
          .lte('scadenza', oggiRoma(15))
          .order('scadenza')
      ),
  })

  return (
    <>
      <h1 className='text-2xl font-bold tracking-tight lg:text-[28px]'>Oggi</h1>

      <h2 className='mt-6 mb-2 text-lg font-bold'>Da caricare</h2>
      <Lettura q={daCaricare} vuoto={(d) => d.length === 0}>
        {(d) => <Elenco voci={d} bottone='Carica' />}
      </Lettura>

      <h2 className='mt-6 mb-2 text-lg font-bold'>Da fare</h2>
      <Lettura q={cose} vuoto={(d) => d.filter((v) => v.gravita !== 'info').length === 0}>
        {(d) => <Elenco voci={d.filter((v) => v.gravita !== 'info')} bottone='Apri' />}
      </Lettura>

      <h2 className='mt-6 mb-2 text-lg font-bold'>
        Scadenze <small className='ms-1 text-sm font-medium text-muto'>prossimi 15 giorni</small>
      </h2>
      <Lettura q={scadenze} vuoto={(d) => d.length === 0}>
        {(d) => (
          <div className='overflow-hidden rounded-xl border bg-carta'>
            {d.map((s, i) => (
              <div key={i} className='grid min-h-12 grid-cols-[52px_minmax(0,1fr)_auto] items-center gap-3 border-b px-4 py-2 last:border-b-0'>
                <span className='num'>{s.scadenza ? giornoMese(s.scadenza) : ''}</span>
                <span>{s.titolo}</span>
                <span className='num text-right'>
                  {s.importo == null ? <span className='text-sm text-muto'>importo non indicato</span> : euro(s.importo)}
                </span>
              </div>
            ))}
          </div>
        )}
      </Lettura>
    </>
  )
}
