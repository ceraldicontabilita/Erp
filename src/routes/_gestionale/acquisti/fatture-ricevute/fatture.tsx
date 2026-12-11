import { useQuery } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { statoFattura } from '@/lib/stati'
import { db, tutte } from '@/lib/supabase'
import { BarraPeriodo, Conteggio, Righe } from '@/components/comuni/elenco'
import { intervallo, leggiRicerca, trova, type RicercaElenco } from '@/lib/elenco'
import { Lettura } from '@/components/comuni/lettura'
import { Avviso } from '@/components/comuni/stato'
import { Button } from '@/components/ui/button'
import { Vai } from '@/components/vai'

// Fatture ricevute dal 2026 (i registri partono da lì) con lo stato del pagamento deciso dal database.
export const Route = createFileRoute('/_gestionale/acquisti/fatture-ricevute/fatture')({
  validateSearch: (s: Record<string, unknown>) => leggiRicerca(s),
  component: Fatture,
})

function Fatture() {
  const r = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })
  const vai = (n: Partial<RicercaElenco>) => navigate({ search: (p: RicercaElenco) => ({ ...p, ...n }), replace: true })
  const { dal, al } = intervallo(r)

  const q = useQuery({
    queryKey: ['fatture-ricevute', dal, al],
    queryFn: () =>
      tutte((da, a) =>
        db.from('fatture_pagamento_controllo').select('id,numero,data,denominazione,totale,metodo,stato').gte('data', dal).lt('data', al).order('data', { ascending: false }).order('numero').range(da, a),
      ),
  })

  const filtra = (d: NonNullable<typeof q.data>) =>
    d.filter((f) => (!r.solo || statoFattura(f.stato, f.metodo).tono === 'giallo') && trova(r.cerca, f.denominazione, f.numero, f.totale))

  return (
    <>
      <h1 className='text-2xl font-bold tracking-tight lg:text-[28px]'>Fatture ricevute</h1>
      <BarraPeriodo r={r} vai={vai} segnaposto='Fornitore, numero o importo' />

      {q.data && q.data.some((f) => statoFattura(f.stato, f.metodo).tono === 'giallo') && (
        <Avviso tono='giallo' azione={<Button variant='outline' className='h-11 bg-carta' onClick={() => vai({ solo: !r.solo })}>{r.solo ? 'Mostra tutte' : 'Mostra solo queste'}</Button>}>
          {(() => {
            const n = q.data.filter((f) => statoFattura(f.stato, f.metodo).tono === 'giallo').length
            return `${n} ${n === 1 ? 'fattura da sistemare' : 'fatture da sistemare'}: pagamento da trovare o da decidere`
          })()}
        </Avviso>
      )}

      <Lettura q={q} vuoto={(d) => filtra(d).length === 0}>
        {(d) => {
          const righe = filtra(d)
          return (
            <>
              <Conteggio n={righe.length} parola={['fattura', 'fatture']} totale={righe.reduce((t, f) => t + (f.totale ?? 0), 0)} />
              <Righe
                righe={righe.map((f) => ({
                  chiave: f.id ?? `${f.numero}-${f.data}`,
                  data: f.data,
                  titolo: f.denominazione ?? 'Fornitore non letto',
                  sotto: `Fattura ${f.numero ?? ''}`,
                  importo: f.totale,
                  stato: statoFattura(f.stato, f.metodo),
                }))}
              />
            </>
          )
        }}
      </Lettura>

      <p className='mt-5 text-[13px] text-tenue'>
        Vedi anche: <Vai percorso='/pagamenti/da-pagare/da-pagare' className='font-semibold text-terracotta-scuro'>Da pagare</Vai> ·{' '}
        <Vai percorso='/acquisti/fatture-ricevute/fatture-estere' className='font-semibold text-terracotta-scuro'>Fatture estere</Vai> ·{' '}
        <Vai percorso='/acquisti/fornitori/fornitori' className='font-semibold text-terracotta-scuro'>Fornitori</Vai>
      </p>
    </>
  )
}
