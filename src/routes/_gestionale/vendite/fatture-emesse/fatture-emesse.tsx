import { useQuery } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { statoAutofattura } from '@/lib/stati'
import { dati, db } from '@/lib/supabase'
import { BarraPeriodo, Conteggio, Righe, Scelte } from '@/components/comuni/elenco'
import { intervallo, leggiRicerca, trova, type RicercaElenco } from '@/lib/elenco'
import { Lettura } from '@/components/comuni/lettura'
import { Avviso, type Tono } from '@/components/comuni/stato'
import { Button } from '@/components/ui/button'
import { Vai } from '@/components/vai'

// Fatture emesse ai clienti (lette dagli originali, sola lettura) e autofatture per le fatture estere.
type Ricerca = RicercaElenco & { tipo: 'clienti' | 'autofatture' }
export const Route = createFileRoute('/_gestionale/vendite/fatture-emesse/fatture-emesse')({
  validateSearch: (s: Record<string, unknown>): Ricerca => ({ ...leggiRicerca(s, undefined, 'anno'), tipo: s.tipo === 'autofatture' ? 'autofatture' : 'clienti' }),
  component: FattureEmesse,
})

type Emessa = { id: string; data: string | null; titolo: string; sotto: string; importo: number | null; stato: { tono: Tono; testo: string }; daFare: boolean }

async function leggi(tipo: Ricerca['tipo'], dal: string, al: string): Promise<Emessa[]> {
  if (tipo === 'clienti') {
    const r = dati(await db.from('fatture_emesse').select('id,numero,data,cessionario_nome,importo_totale,nei_corrispettivi').gte('data', dal).lt('data', al).order('data', { ascending: false }))
    return r.map((f) => ({
      id: String(f.id),
      data: f.data,
      titolo: f.cessionario_nome ?? 'Cliente non letto',
      sotto: `Fattura ${f.numero}`,
      importo: f.importo_totale,
      // Una fattura emessa può essere già dentro lo scontrino del giorno: lo decide il titolare (cap. 9A.4).
      stato: f.nei_corrispettivi === true ? { tono: 'neutro', testo: 'Già nei corrispettivi' } : f.nei_corrispettivi === false ? { tono: 'ok', testo: 'In più dei corrispettivi' } : { tono: 'giallo', testo: 'Nei corrispettivi? Da decidere' },
      daFare: f.nei_corrispettivi == null,
    }))
  }
  const r = dati(await db.from('fatture_emesse_autofatture').select('autofattura_id,numero,data,tipo_documento,fornitore,fattura_estera_numero,totale,fattura_estera_totale,stato_autofattura,stato_xml').gte('data', dal).lt('data', al).order('data', { ascending: false }))
  return r.map((a, i) => ({
    id: `${a.autofattura_id ?? 'x'}-${a.numero}-${i}`,
    data: a.data,
    titolo: a.fornitore ?? 'Fornitore non letto',
    sotto: `Autofattura ${a.tipo_documento ?? ''} ${a.numero ?? ''}${a.fattura_estera_numero ? ` · per la fattura ${a.fattura_estera_numero}` : ''}${a.stato_xml === 'XML da caricare' ? ' · XML dello SdI da caricare' : ''}`,
    importo: a.totale ?? a.fattura_estera_totale,
    stato: statoAutofattura(a.stato_autofattura),
    daFare: a.stato_xml === 'XML da caricare',
  }))
}

function FattureEmesse() {
  const r = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })
  const vai = (n: Partial<Ricerca>) => navigate({ search: (p: Ricerca) => ({ ...p, ...n }), replace: true })
  const { dal, al } = intervallo(r)
  const q = useQuery({ queryKey: ['fatture-emesse', r.tipo, dal, al], queryFn: () => leggi(r.tipo, dal, al) })
  const filtra = (d: Emessa[]) => d.filter((x) => (!r.solo || x.daFare) && trova(r.cerca, x.titolo, x.sotto, x.importo))

  return (
    <>
      <h1 className='text-2xl font-bold tracking-tight lg:text-[28px]'>Fatture emesse</h1>
      <div className='mt-4'>
        <Scelte valori={[{ id: 'clienti', nome: 'Ai clienti' }, { id: 'autofatture', nome: 'Autofatture' }]} scelto={r.tipo} cambia={(t) => vai({ tipo: t, solo: false })} />
      </div>
      <BarraPeriodo r={r} vai={vai} segnaposto='Cliente, numero o importo' />

      {q.data && q.data.some((x) => x.daFare) && (
        <Avviso tono='giallo' azione={<Button variant='outline' className='h-11 bg-carta' onClick={() => vai({ solo: !r.solo })}>{r.solo ? 'Mostra tutte' : 'Mostra solo queste'}</Button>}>
          {(() => {
            const n = q.data.filter((x) => x.daFare).length
            return r.tipo === 'clienti' ? `${n} ${n === 1 ? 'fattura' : 'fatture'}: già nei corrispettivi o in più? Da decidere` : `${n} ${n === 1 ? 'autofattura' : 'autofatture'} senza XML dello SdI`
          })()}
        </Avviso>
      )}

      <Lettura q={q} vuoto={(d) => filtra(d).length === 0}>
        {(d) => {
          const righe = filtra(d)
          return (
            <>
              <Conteggio n={righe.length} parola={r.tipo === 'clienti' ? ['fattura', 'fatture'] : ['autofattura', 'autofatture']} totale={righe.reduce((t, x) => t + (x.importo ?? 0), 0)} />
              <Righe righe={righe.map((x) => ({ chiave: x.id, data: x.data, titolo: x.titolo, sotto: x.sotto, importo: x.importo, stato: x.stato }))} />
            </>
          )
        }}
      </Lettura>

      <p className='mt-5 text-[13px] text-tenue'>
        Vedi anche: <Vai percorso='/acquisti/fatture-ricevute/fatture-estere' className='font-semibold text-terracotta-scuro'>Fatture estere</Vai> ·{' '}
        <Vai percorso='/vendite/chiusure-e-cassa/corrispettivi' className='font-semibold text-terracotta-scuro'>Corrispettivi</Vai>
      </p>
    </>
  )
}
