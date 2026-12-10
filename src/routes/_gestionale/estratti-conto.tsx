import { useQuery } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Search } from 'lucide-react'
import { SITO_ATTUALE } from '@/navigazione'
import { data as fData, euro, intervalloMesi, inizioTrimestre, meseOggi, nomeMese, nomeTrimestre, numero, spostaMese } from '@/lib/formato'
import { dati, db } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import { FreccePeriodo } from '@/components/comuni/frecce-periodo'
import { Lettura } from '@/components/comuni/lettura'
import { Stato } from '@/components/comuni/stato'
import { Vai } from '@/components/vai'

type ContoId = 'bpm-5462' | 'nexi-9998' | 'paypal' | 'sumup'
type Riga = { data: string; descrizione: string; importo: number; spiegazione?: string | null }

/** Conti aperti. I conti e le carte chiusi stanno nell'archivio degli estratti. */
const CONTI: { id: ContoId; nome: string; estratto?: string; automatico?: boolean }[] = [
  { id: 'bpm-5462', nome: 'Banco BPM 5462', estratto: 'conto IT13X0503403406000000005462' },
  { id: 'nexi-9998', nome: 'Carta Nexi 9998', estratto: 'carta finale 9998' },
  { id: 'paypal', nome: 'PayPal', automatico: true },
  { id: 'sumup', nome: 'SumUp', automatico: true },
]

type Ricerca = { conto: ContoId; periodo: 'mese' | 'trimestre'; mese: string; cerca: string }

export const Route = createFileRoute('/_gestionale/estratti-conto')({
  validateSearch: (s: Record<string, unknown>): Ricerca => ({
    conto: CONTI.some((c) => c.id === s.conto) ? (s.conto as ContoId) : 'bpm-5462',
    periodo: s.periodo === 'trimestre' ? 'trimestre' : 'mese',
    mese: typeof s.mese === 'string' && /^\d{4}-\d{2}$/.test(s.mese) ? s.mese : spostaMese(meseOggi(), -1),
    cerca: typeof s.cerca === 'string' ? s.cerca : '',
  }),
  component: EstrattiConto,
})

/** Giorno prima di una data aaaa-mm-gg */
function ultimoGiorno(al: string): string {
  const d = new Date(`${al}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() - 1)
  return d.toISOString().slice(0, 10)
}

async function movimenti(conto: ContoId, dal: string, al: string): Promise<Riga[]> {
  if (conto === 'bpm-5462') {
    const c = await db.from('conti').select('id').like('iban', '%5462').maybeSingle()
    if (c.error) throw new Error(c.error.message)
    if (!c.data) throw new Error('Conto Banco BPM 5462 non trovato')
    const contoId = c.data.id
    const [m, s] = await Promise.all([
      db.from('movimenti_banca').select('id,data_contabile,importo,descrizione,riga').eq('conto_id', contoId).gte('data_contabile', dal).lt('data_contabile', al).order('data_contabile').order('riga'),
      db.from('banca_movimenti_spiegati').select('id,spiegazione').gte('data_contabile', dal).lt('data_contabile', al),
    ])
    const spieg = new Map(dati(s).map((x) => [x.id, x.spiegazione]))
    return dati(m).map((r) => ({ data: r.data_contabile, descrizione: r.descrizione, importo: r.importo, spiegazione: spieg.get(r.id) ?? null }))
  }
  if (conto === 'nexi-9998') {
    const r = dati(await db.from('carte_movimenti').select('data,descrizione,importo,ordine').eq('carta', '9998').gte('data', dal).lt('data', al).order('data').order('ordine'))
    return r.map((x) => ({ data: x.data, descrizione: x.descrizione, importo: x.importo }))
  }
  if (conto === 'paypal') {
    const r = dati(await db.from('paypal_movimenti').select('data,tipo,controparte,netto').gte('data', dal).lt('data', al).order('data'))
    return r.map((x) => ({ data: x.data, descrizione: [x.controparte, x.tipo].filter(Boolean).join(' · '), importo: x.netto }))
  }
  const r = dati(await db.from('movimenti_sumup').select('data,riferimento,importo').gte('data', dal).lt('data', al).order('data'))
  return r.map((x) => ({ data: x.data, descrizione: x.riferimento, importo: x.importo }))
}

function EstrattiConto() {
  const s = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })
  const vai = (n: Partial<Ricerca>) => navigate({ search: (p: Ricerca) => ({ ...p, ...n }), replace: true })
  const conto = CONTI.find((c) => c.id === s.conto)!
  const primo = s.periodo === 'trimestre' ? inizioTrimestre(s.mese) : s.mese
  const passo = s.periodo === 'trimestre' ? 3 : 1
  const { dal, al } = intervalloMesi(primo, passo)
  const ultimoMese = meseOggi()
  const oggi = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' }).format(new Date())

  // Fin dove arrivano gli estratti caricati, per ogni conto con estratto (dato letto, non calcolato).
  const coperture = useQuery({
    queryKey: ['estratti_documenti', 'copertura'],
    queryFn: async () => {
      const r = dati(await db.from('estratti_documenti').select('conto,al').in('conto', CONTI.flatMap((c) => (c.estratto ? [c.estratto] : []))))
      const m = new Map<string, string>()
      for (const x of r) if (x.conto && x.al && (!m.get(x.conto) || x.al > m.get(x.conto)!)) m.set(x.conto, x.al)
      return m
    },
  })
  const q = useQuery({ queryKey: ['estratti-movimenti', s.conto, dal, al], queryFn: () => movimenti(s.conto, dal, al) })

  const fine = conto.estratto ? coperture.data?.get(conto.estratto) : undefined
  const testo = s.cerca.trim().toLowerCase()
  const filtra = (r: Riga[]) =>
    testo ? r.filter((x) => x.descrizione.toLowerCase().includes(testo) || numero(Math.abs(x.importo)).includes(testo) || String(Math.abs(x.importo)).includes(testo.replace(',', '.'))) : r

  return (
    <>
      <h1 className='text-2xl font-bold tracking-tight lg:text-[28px]'>Estratti conto</h1>

      <div className='mt-4 flex gap-1.5 overflow-x-auto pb-0.5'>
        {CONTI.map((c) => (
          <button key={c.id} type='button' aria-pressed={c.id === s.conto} onClick={() => vai({ conto: c.id, cerca: '' })}
            className='h-11 flex-none rounded-full border border-linea-forte bg-carta px-4 font-semibold aria-pressed:border-inchiostro aria-pressed:bg-inchiostro aria-pressed:text-white'>
            {c.nome}
          </button>
        ))}
      </div>

      <div className='mt-3 flex flex-wrap items-center gap-2.5'>
        <div className='inline-flex overflow-hidden rounded-lg border border-linea-forte'>
          {(['mese', 'trimestre'] as const).map((p) => (
            <button key={p} type='button' aria-pressed={s.periodo === p} onClick={() => vai({ periodo: p })}
              className='h-11 bg-carta px-4 font-semibold aria-pressed:bg-crema-2 aria-pressed:shadow-[inset_0_-2px_var(--terracotta)]'>
              {p === 'mese' ? 'Mese' : 'Trimestre'}
            </button>
          ))}
        </div>
        <FreccePeriodo
          etichetta={s.periodo === 'trimestre' ? nomeTrimestre(primo) : nomeMese(primo)}
          prima={() => vai({ mese: spostaMese(primo, -passo) })}
          dopo={spostaMese(primo, passo) <= ultimoMese ? () => vai({ mese: spostaMese(primo, passo) }) : undefined}
        />
        <label className='flex h-11 min-w-48 flex-1 items-center gap-2 rounded-lg border border-linea-forte bg-carta px-3'>
          <Search className='size-4 text-muto' />
          <input type='search' value={s.cerca} onChange={(e) => vai({ cerca: e.target.value })} placeholder='Cerca testo o importo' className='w-full bg-transparent outline-none' />
        </label>
      </div>

      <p className='mt-3 mb-2'>
        {conto.automatico ? (
          <Stato tono='ok'>Arriva da solo ogni ora</Stato>
        ) : fine ? (
          <Stato tono={fine >= ultimoGiorno(al) ? 'ok' : ultimoGiorno(al) >= oggi ? 'neutro' : 'giallo'}>Caricato fino al {fData(fine)}</Stato>
        ) : coperture.isPending ? null : (
          <Stato tono='giallo'>Nessun estratto caricato</Stato>
        )}
      </p>

      <Lettura q={q} vuoto={(d) => filtra(d).length === 0}>
        {(d) => {
          const righe = filtra(d)
          const entrate = righe.filter((r) => r.importo > 0).reduce((t, r) => t + r.importo, 0)
          const uscite = righe.filter((r) => r.importo < 0).reduce((t, r) => t + r.importo, 0)
          return (
            <>
              <p className='mb-2 text-sm text-muto'>
                {righe.length} movimenti · entrate <span className='num'>{euro(entrate)}</span> · uscite <span className='num'>{euro(uscite)}</span>
              </p>
              <div className='overflow-hidden rounded-xl border bg-carta'>
                {righe.map((r, i) => (
                  <div key={i} className='grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-0.5 border-b px-3 py-2.5 last:border-b-0 lg:grid-cols-[104px_minmax(0,1fr)_140px] lg:items-center lg:px-4'>
                    <span className='num text-[13px] text-muto lg:text-base lg:text-inchiostro'>{fData(r.data)}</span>
                    <span className={cn('num text-right lg:order-3', r.importo > 0 && 'text-verde')}>
                      {r.importo > 0 ? '+' : ''}
                      {numero(r.importo)} €
                    </span>
                    <div className='col-span-2 min-w-0 lg:col-span-1 lg:order-2'>
                      <div className='font-semibold break-words lg:font-normal'>{r.descrizione}</div>
                      {s.conto === 'bpm-5462' &&
                        (r.spiegazione ? (
                          <div className='text-[13px] text-muto'>{r.spiegazione}</div>
                        ) : (
                          <a href={`${SITO_ATTUALE}#/s3/collegare`} target='_blank' rel='noopener' className='mt-1 inline-block'>
                            <Stato tono='giallo'>Da spiegare</Stato>
                          </a>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )
        }}
      </Lettura>

      <p className='mt-5 text-[13px] text-tenue'>
        Conti chiusi (BPM 5627, BNL 3192, BNL 2380) e vecchie carte:{' '}
        <Vai percorso='/estratti-conto/archivio' className='font-semibold text-terracotta-scuro'>apri l’archivio</Vai>
      </p>
    </>
  )
}
