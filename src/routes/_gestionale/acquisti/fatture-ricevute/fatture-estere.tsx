import { useQuery } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { statoAutofattura } from '@/lib/stati'
import { dati, db } from '@/lib/supabase'
import { BarraPeriodo, Conteggio, Righe } from '@/components/comuni/elenco'
import { intervallo, leggiRicerca, trova, type RicercaElenco } from '@/lib/elenco'
import { Lettura } from '@/components/comuni/lettura'
import { Avviso, type Tono } from '@/components/comuni/stato'
import { Button } from '@/components/ui/button'
import { Vai } from '@/components/vai'

// Fatture di fornitori esteri dal 2026: autofattura e pagamento aziendale (carta, PayPal, banca, SumUp).
export const Route = createFileRoute('/_gestionale/acquisti/fatture-ricevute/fatture-estere')({
  validateSearch: (s: Record<string, unknown>) => leggiRicerca(s, undefined, 'anno'),
  component: FattureEstere,
})

type Estera = { id: string; data: string | null; fornitore: string; numero: string | null; totale: number | null; valuta: string | null; auto: { tono: Tono; testo: string }; pagata: string | null; daFare: boolean }

async function leggi(dal: string, al: string): Promise<Estera[]> {
  const [c, f] = await Promise.all([
    db.from('fatture_estere_autofattura_controllo').select('documento_id,fornitore,numero,data,valuta,totale,stato_autofattura').gte('data', dal).lt('data', al).order('data', { ascending: false }),
    db.from('fatture_estere').select('documento_id,estratto_carta_id,paypal_id,movimento_id,movimento_sumup_codice,resoconto_commissioni_id,metodo_letto').gte('data', dal).lt('data', al),
  ])
  const pag = new Map(
    dati(f).map((x) => [
      x.documento_id,
      x.estratto_carta_id ? 'Pagata con carta aziendale' : x.paypal_id ? 'Pagata con PayPal aziendale' : x.movimento_id ? 'Pagata in banca'
        : x.movimento_sumup_codice || x.resoconto_commissioni_id || x.metodo_letto === 'trattenuta sui versamenti' ? 'Trattenuta da SumUp' : null,
    ]),
  )
  return dati(c).map((x) => {
    const auto = statoAutofattura(x.stato_autofattura)
    const pagata = pag.get(x.documento_id ?? '') ?? null
    return { id: x.documento_id ?? '', data: x.data, fornitore: x.fornitore ?? 'Fornitore non letto', numero: x.numero, totale: x.totale, valuta: x.valuta, auto, pagata, daFare: !pagata || auto.tono === 'giallo' || auto.tono === 'rosso' }
  })
}

function FattureEstere() {
  const r = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })
  const vai = (n: Partial<RicercaElenco>) => navigate({ search: (p: RicercaElenco) => ({ ...p, ...n }), replace: true })
  const { dal, al } = intervallo(r)
  const q = useQuery({ queryKey: ['fatture-estere', dal, al], queryFn: () => leggi(dal, al) })
  const filtra = (d: Estera[]) => d.filter((x) => (!r.solo || x.daFare) && trova(r.cerca, x.fornitore, x.numero, x.totale))

  return (
    <>
      <h1 className='text-2xl font-bold tracking-tight lg:text-[28px]'>Fatture estere</h1>
      <BarraPeriodo r={r} vai={vai} segnaposto='Fornitore, numero o importo' />

      {q.data && q.data.some((x) => x.daFare) && (
        <Avviso tono='giallo' azione={<Button variant='outline' className='h-11 bg-carta' onClick={() => vai({ solo: !r.solo })}>{r.solo ? 'Mostra tutte' : 'Mostra solo queste'}</Button>}>
          {(() => {
            const n = q.data.filter((x) => x.daFare).length
            return `${n} ${n === 1 ? 'fattura' : 'fatture'} con autofattura da emettere o pagamento da trovare`
          })()}
        </Avviso>
      )}

      <Lettura q={q} vuoto={(d) => filtra(d).length === 0}>
        {(d) => {
          const righe = filtra(d)
          return (
            <>
              <Conteggio n={righe.length} parola={['fattura', 'fatture']} />
              <Righe
                righe={righe.map((x) => ({
                  chiave: x.id,
                  data: x.data,
                  titolo: x.fornitore,
                  sotto: `Fattura ${x.numero ?? ''} · ${x.pagata ?? 'pagamento aziendale non trovato'}`,
                  importo: x.totale,
                  valuta: x.valuta,
                  stato: x.auto,
                }))}
              />
            </>
          )
        }}
      </Lettura>

      <p className='mt-5 text-[13px] text-tenue'>
        Le fatture intestate a una persona e pagate con mezzi personali non entrano qui. Vedi anche:{' '}
        <Vai percorso='/estratti-conto?conto=nexi-9998' className='font-semibold text-terracotta-scuro'>Carta Nexi 9998</Vai> ·{' '}
        <Vai percorso='/vendite/fatture-emesse/fatture-emesse' className='font-semibold text-terracotta-scuro'>Autofatture emesse</Vai>
      </p>
    </>
  )
}
