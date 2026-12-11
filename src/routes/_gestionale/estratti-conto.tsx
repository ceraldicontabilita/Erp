import { useQuery } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Search } from 'lucide-react'
import { SITO_ATTUALE } from '@/navigazione'
import { data as fData, euro, intervalloMesi, inizioTrimestre, meseOggi, nomeMese, nomeTrimestre, numero, spostaMese } from '@/lib/formato'
import { dati, db } from '@/lib/supabase'
import { FreccePeriodo } from '@/components/comuni/frecce-periodo'
import { Lettura } from '@/components/comuni/lettura'
import { Avviso, Stato } from '@/components/comuni/stato'
import { Button } from '@/components/ui/button'
import { Vai } from '@/components/vai'

type ContoId = 'bpm-5462' | 'nexi-9998' | 'paypal' | 'sumup'
/** Un pagamento fatto: a chi, quanto, e il documento che lo giustifica. */
type Pagamento = { data: string; a: string; importo: number; prova: string | null; manca?: 'fattura' | 'spiegazione' }

/** Conti aperti. I conti e le carte chiusi stanno nell'archivio degli estratti. */
const CONTI: { id: ContoId; nome: string; estratto?: string; automatico?: boolean }[] = [
  { id: 'bpm-5462', nome: 'Banco BPM 5462', estratto: 'conto IT13X0503403406000000005462' },
  { id: 'nexi-9998', nome: 'Carta Nexi 9998', estratto: 'carta finale 9998' },
  { id: 'paypal', nome: 'PayPal', automatico: true },
  { id: 'sumup', nome: 'SumUp', automatico: true },
]

type Ricerca = { conto: ContoId; periodo: 'mese' | 'trimestre'; mese: string; cerca: string; solo: boolean }

export const Route = createFileRoute('/_gestionale/estratti-conto')({
  validateSearch: (s: Record<string, unknown>): Ricerca => ({
    conto: CONTI.some((c) => c.id === s.conto) ? (s.conto as ContoId) : 'bpm-5462',
    periodo: s.periodo === 'trimestre' ? 'trimestre' : 'mese',
    mese: typeof s.mese === 'string' && /^\d{4}-\d{2}$/.test(s.mese) ? s.mese : spostaMese(meseOggi(), -1),
    cerca: typeof s.cerca === 'string' ? s.cerca : '',
    solo: s.solo === true || s.solo === 'true',
  }),
  component: EstrattiConto,
})

/** Giorno prima di una data aaaa-mm-gg */
function ultimoGiorno(al: string): string {
  const d = new Date(`${al}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() - 1)
  return d.toISOString().slice(0, 10)
}

// L'addebito F24 dell'estratto («I24 AGENZIA ENTRATE … DATA INCASSO 16/11/2026 …») si legge come «Agenzia delle Entrate · F24 del 16/11/2026».
export function aChi(descrizione: string): string {
  const f24 = /^(i24 agenzia entrate|f24 telematico)/i.test(descrizione)
  if (!f24) return descrizione
  const g = /data incasso (\d{2}\/\d{2}\/\d{4})/i.exec(descrizione)
  return `Agenzia delle Entrate · F24${g ? ` del ${g[1]}` : ''}`
}

async function pagamenti(conto: ContoId, dal: string, al: string): Promise<Pagamento[]> {
  if (conto === 'bpm-5462') {
    const c = await db.from('conti').select('id').like('iban', '%5462').maybeSingle()
    if (c.error) throw new Error(c.error.message)
    if (!c.data) throw new Error('Conto Banco BPM 5462 non trovato')
    const contoId = c.data.id
    const [m, s, q, l] = await Promise.all([
      db.from('movimenti_banca').select('id,data_contabile,importo,descrizione,riga').eq('conto_id', contoId).lt('importo', 0).gte('data_contabile', dal).lt('data_contabile', al).order('data_contabile').order('riga'),
      db.from('banca_movimenti_spiegati').select('id,spiegazione').gte('data_contabile', dal).lt('data_contabile', al),
      // F24 pagato: basta la quietanza del Cassetto con il protocollo dell'Agenzia (decisione del titolare, 11/12/2026)
      db.from('f24_banca_quietanze_cassetto').select('movimento_id,protocollo,data_versamento,ravvedimento').gte('data_contabile', dal).lt('data_contabile', al),
      // quale fattura paga il movimento, e a chi
      db.from('prima_nota_banca_libro').select('movimento_id,fornitore,fatture').gte('data', dal).lt('data', al).not('fatture', 'is', null),
    ])
    const fatture = new Map(dati(l).map((x) => [x.movimento_id, `Fattura ${x.fatture}${x.fornitore ? ` · ${x.fornitore}` : ''}`]))
    const spieg = new Map(dati(s).map((x) => [x.id, x.spiegazione]))
    const quietanze = new Map(dati(q).map((x) => [x.movimento_id, x]))
    return dati(m).map((r) => {
      const qt = quietanze.get(r.id)
      const prova = qt
        ? `F24 pagato · quietanza ${qt.protocollo ?? ''}${qt.ravvedimento ? ' · con ravvedimento (sanzioni e interessi)' : ''}`
        : (fatture.get(r.id) ?? spieg.get(r.id) ?? null)
      return { data: r.data_contabile, a: aChi(r.descrizione), importo: -r.importo, prova, manca: prova ? undefined : 'spiegazione' }
    })
  }
  if (conto === 'nexi-9998') {
    // sull'estratto della carta un importo positivo è una spesa; la fattura (estera) è legata alla riga dell'estratto
    const r = dati(await db.from('carte_movimenti').select('documento_id,ordine,data,descrizione,importo').eq('carta', '9998').gt('importo', 0).gte('data', dal).lt('data', al).order('data').order('ordine'))
    const docs = [...new Set(r.map((x) => x.documento_id))]
    const fe = docs.length ? dati(await db.from('fatture_estere').select('fornitore,numero,estratto_carta_id,estratto_carta_riga').in('estratto_carta_id', docs)) : []
    const fattura = new Map(fe.map((f) => [`${f.estratto_carta_id}|${f.estratto_carta_riga}`, `Fattura ${f.numero ?? ''} · ${f.fornitore ?? ''}`]))
    return r.map((x) => {
      const prova = fattura.get(`${x.documento_id}|${x.ordine}`) ?? null
      return { data: x.data, a: x.descrizione, importo: x.importo, prova, manca: prova ? undefined : 'fattura' }
    })
  }
  if (conto === 'paypal') {
    // le ricariche dalla banca verso PayPal non sono pagamenti: si mostrano solo i pagamenti fatti
    const r = dati(await db.from('paypal_movimenti').select('transaction_id,data,tipo,controparte,netto,documento_id').lt('netto', 0).gte('data', dal).lt('data', al).order('data'))
    const ids = r.map((x) => x.transaction_id)
    const fe = ids.length ? dati(await db.from('fatture_estere').select('fornitore,numero,paypal_id').in('paypal_id', ids)) : []
    const fattura = new Map(fe.map((f) => [f.paypal_id, `Fattura ${f.numero ?? ''} · ${f.fornitore ?? ''}`]))
    return r.map((x) => {
      const prova = fattura.get(x.transaction_id) ?? (x.documento_id ? 'Documento collegato' : null)
      return { data: x.data, a: x.controparte ?? x.tipo ?? 'Pagamento PayPal', importo: -x.netto, prova, manca: prova ? undefined : 'fattura' }
    })
  }
  const r = dati(await db.from('movimenti_sumup').select('data,riferimento,importo').lt('importo', 0).gte('data', dal).lt('data', al).order('data'))
  return r.map((x) => ({ data: x.data, a: x.riferimento, importo: -x.importo, prova: null }))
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
  const q = useQuery({ queryKey: ['estratti-pagamenti', s.conto, dal, al], queryFn: () => pagamenti(s.conto, dal, al) })

  const fine = conto.estratto ? coperture.data?.get(conto.estratto) : undefined
  const testo = s.cerca.trim().toLowerCase()
  const filtra = (r: Pagamento[]) =>
    r.filter((x) => (!s.solo || x.manca) && (!testo || x.a.toLowerCase().includes(testo) || (x.prova ?? '').toLowerCase().includes(testo) || numero(x.importo).includes(testo) || String(x.importo).includes(testo.replace(',', '.'))))

  return (
    <>
      <h1 className='text-2xl font-bold tracking-tight lg:text-[28px]'>Estratti conto</h1>

      <div className='mt-4 flex gap-1.5 overflow-x-auto pb-0.5'>
        {CONTI.map((c) => (
          <button key={c.id} type='button' aria-pressed={c.id === s.conto} onClick={() => vai({ conto: c.id, cerca: '', solo: false })}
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

      <p className='mt-3'>
        {conto.automatico ? (
          <Stato tono='ok'>Arriva da solo ogni ora</Stato>
        ) : fine ? (
          <Stato tono={fine >= ultimoGiorno(al) ? 'ok' : ultimoGiorno(al) >= oggi ? 'neutro' : 'giallo'}>Caricato fino al {fData(fine)}</Stato>
        ) : coperture.isPending ? null : (
          <Stato tono='giallo'>Nessun estratto caricato</Stato>
        )}
      </p>

      {q.data && q.data.some((p) => p.manca) && (
        <Avviso
          tono='giallo'
          azione={
            <Button variant='outline' className='h-11 bg-carta' onClick={() => vai({ solo: !s.solo })}>
              {s.solo ? 'Mostra tutti' : 'Mostra solo questi'}
            </Button>
          }
        >
          {(() => {
            const n = q.data.filter((p) => p.manca).length
            const f = q.data.some((p) => p.manca === 'fattura')
            return `${n} ${n === 1 ? 'pagamento' : 'pagamenti'} senza ${f ? 'fattura' : 'spiegazione'}`
          })()}
        </Avviso>
      )}

      <Lettura q={q} vuoto={(d) => filtra(d).length === 0}>
        {(d) => {
          const righe = filtra(d)
          const totale = righe.reduce((t, r) => t + r.importo, 0)
          return (
            <>
              <p className='mt-3 mb-2 text-sm text-muto'>
                {righe.length} {righe.length === 1 ? 'pagamento' : 'pagamenti'} · <span className='num'>{euro(totale)}</span>
              </p>
              <div className='overflow-hidden rounded-xl border bg-carta'>
                {righe.map((r, i) => (
                  <div key={i} className='grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-0.5 border-b px-3 py-2.5 last:border-b-0 lg:grid-cols-[104px_minmax(0,1fr)_120px] lg:items-center lg:px-4'>
                    <span className='num text-[13px] text-muto lg:text-base lg:text-inchiostro'>{fData(r.data)}</span>
                    <span className='num text-right lg:order-3'>{numero(r.importo)} €</span>
                    <div className='col-span-2 min-w-0 lg:order-2 lg:col-span-1'>
                      <div className='font-semibold break-words lg:font-normal'>{r.a}</div>
                      {r.prova ? (
                        <div className='text-[13px] text-muto'>{r.prova}</div>
                      ) : r.manca ? (
                        <a href={`${SITO_ATTUALE}#/${r.manca === 'fattura' ? 's2/estere' : 's3/collegare'}`} target='_blank' rel='noopener' className='mt-1 inline-block'>
                          <Stato tono='giallo'>{r.manca === 'fattura' ? 'Senza fattura' : 'Da spiegare'}</Stato>
                        </a>
                      ) : null}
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
