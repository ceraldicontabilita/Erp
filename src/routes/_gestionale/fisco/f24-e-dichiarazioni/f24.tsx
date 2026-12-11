import { useQuery } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { data as fData } from '@/lib/formato'
import { dati, db, tutte } from '@/lib/supabase'
import { BarraPeriodo, Conteggio, Righe, Scelte, type Riga } from '@/components/comuni/elenco'
import { intervallo, leggiRicerca, trova, type RicercaElenco } from '@/lib/elenco'
import { Lettura } from '@/components/comuni/lettura'
import { Avviso } from '@/components/comuni/stato'
import { Button } from '@/components/ui/button'
import { Vai } from '@/components/vai'

// F24: i modelli in arrivo dalla posta (da pagare) e i versamenti fatti, con l'addebito in banca che li prova.
type Ricerca = RicercaElenco & { vista: 'versati' | 'da-pagare' }
export const Route = createFileRoute('/_gestionale/fisco/f24-e-dichiarazioni/f24')({
  validateSearch: (s: Record<string, unknown>): Ricerca => ({ ...leggiRicerca(s, undefined, 'anno'), vista: s.vista === 'da-pagare' ? 'da-pagare' : 'versati' }),
  component: F24,
})

type R = Riga & { daFare: boolean }

async function versati(dal: string, al: string): Promise<R[]> {
  const [f, b] = await Promise.all([
    tutte((da, a) => db.from('f24_elenco').select('id,data_versamento,protocollo,modello,saldo,sezioni').gte('data_versamento', dal).lt('data_versamento', al).order('data_versamento', { ascending: false }).range(da, a)),
    tutte((da, a) => db.from('f24_banca_collegati').select('f24_id,data_contabile,certezza').gte('data_contabile', dal).range(da, a)),
  ])
  const banca = new Map(b.map((x) => [x.f24_id, x]))
  return f.map((x) => {
    const m = banca.get(x.id)
    const stato = m
      ? { tono: m.certezza === 'media' ? ('giallo' as const) : ('ok' as const), testo: `In banca il ${fData(m.data_contabile ?? '')}${m.certezza === 'media' ? ' (da confermare)' : ''}` }
      : Number(x.saldo) === 0
        ? { tono: 'neutro' as const, testo: 'A saldo zero' }
        : { tono: 'giallo' as const, testo: 'Addebito in banca da trovare' }
    return {
      chiave: x.id ?? '',
      data: x.data_versamento,
      titolo: `F24${x.modello ? ` modulo ${x.modello}` : ''} · ${x.sezioni ?? ''}`,
      sotto: x.protocollo ? `Protocollo ${x.protocollo}` : 'Senza protocollo',
      importo: x.saldo,
      stato,
      daFare: stato.tono === 'giallo',
    }
  })
}

async function daPagare(): Promise<R[]> {
  const oggi = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' }).format(new Date())
  const r = dati(await db.from('f24_modelli').select('id,scadenza,saldo,personale,non_da_pagare').gte('scadenza', oggi).order('scadenza'))
  return r.map((x) => ({
    chiave: x.id,
    data: x.scadenza,
    titolo: x.personale ? 'F24 personale' : 'F24 della società',
    sotto: x.non_da_pagare ? `Non da pagare: ${x.non_da_pagare}` : 'Arrivato dalla posta: si chiude con la quietanza o con l’addebito in banca',
    importo: x.saldo,
    stato: x.non_da_pagare ? { tono: 'neutro', testo: 'Non da pagare' } : { tono: 'info', testo: `Scade il ${fData(x.scadenza ?? '')}` },
    daFare: false,
  }))
}

function F24() {
  const r = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })
  const vai = (n: Partial<Ricerca>) => navigate({ search: (p: Ricerca) => ({ ...p, ...n }), replace: true })
  const { dal, al } = intervallo(r)
  const q = useQuery({ queryKey: ['f24', r.vista, dal, al], queryFn: () => (r.vista === 'versati' ? versati(dal, al) : daPagare()) })
  const filtra = (d: R[]) => d.filter((x) => (!r.solo || x.daFare) && trova(r.cerca, x.titolo, x.sotto, x.importo))

  return (
    <>
      <h1 className='text-2xl font-bold tracking-tight lg:text-[28px]'>F24</h1>
      <div className='mt-4'>
        <Scelte valori={[{ id: 'versati', nome: 'Versati' }, { id: 'da-pagare', nome: 'Da pagare' }]} scelto={r.vista} cambia={(v) => vai({ vista: v, solo: false })} />
      </div>
      {r.vista === 'versati' && <BarraPeriodo r={r} vai={vai} segnaposto='Protocollo, sezione o importo' primoAnno={2017} />}

      {r.vista === 'versati' && q.data && q.data.some((x) => x.daFare) && (
        <Avviso tono='giallo' azione={<Button variant='outline' className='h-11 bg-carta' onClick={() => vai({ solo: !r.solo })}>{r.solo ? 'Mostra tutti' : 'Mostra solo questi'}</Button>}>
          {(() => {
            const n = q.data.filter((x) => x.daFare).length
            return `${n} ${n === 1 ? 'versamento' : 'versamenti'} senza addebito in banca collegato`
          })()}
        </Avviso>
      )}

      <Lettura q={q} vuoto={(d) => filtra(d).length === 0}>
        {(d) => {
          const righe = filtra(d)
          return (
            <>
              <Conteggio n={righe.length} parola={r.vista === 'versati' ? ['versamento', 'versamenti'] : ['modello da pagare', 'modelli da pagare']} totale={righe.reduce((t, x) => t + (x.importo ?? 0), 0)} />
              <Righe righe={righe} />
            </>
          )
        }}
      </Lettura>

      <p className='mt-5 text-[13px] text-tenue'>
        Un addebito F24 in banca senza modello in archivio vale se il Cassetto fiscale ha la quietanza con il protocollo. Vedi anche:{' '}
        <Vai percorso='/estratti-conto?conto=bpm-5462' className='font-semibold text-terracotta-scuro'>Banco BPM 5462</Vai> ·{' '}
        <Vai percorso='/oggi/scadenze/calendario-e-scadenze' className='font-semibold text-terracotta-scuro'>Calendario e scadenze</Vai>
      </p>
    </>
  )
}
