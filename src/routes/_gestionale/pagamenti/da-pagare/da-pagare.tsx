import { useQuery } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { statoFattura } from '@/lib/stati'
import { db, tutte } from '@/lib/supabase'
import { Cerca, Conteggio, Righe, Scelte } from '@/components/comuni/elenco'
import { trova } from '@/lib/elenco'
import { Lettura } from '@/components/comuni/lettura'
import { Vai } from '@/components/vai'

// Fatture ancora aperte: il database decide lo stato dal metodo del fornitore e dai pagamenti trovati.
const GRUPPI = [
  { id: 'tutte', nome: 'Tutte', stati: null },
  { id: 'banca', nome: 'Bonifico da trovare', stati: ['banca_da_collegare', 'pagata_in_parte'] },
  { id: 'decidere', nome: 'Da decidere', stati: ['misto_da_decidere', 'senza_metodo'] },
  { id: 'verificare', nome: 'Da verificare', stati: ['cassa_da_verificare', 'storico_pagata_da_verificare', 'saldo_cumulativo_documentato'] },
] as const
type Gruppo = (typeof GRUPPI)[number]['id']
type Ricerca = { gruppo: Gruppo; cerca: string }

export const Route = createFileRoute('/_gestionale/pagamenti/da-pagare/da-pagare')({
  validateSearch: (s: Record<string, unknown>): Ricerca => ({
    gruppo: GRUPPI.some((g) => g.id === s.gruppo) ? (s.gruppo as Gruppo) : 'tutte',
    cerca: typeof s.cerca === 'string' ? s.cerca : '',
  }),
  component: DaPagare,
})

function DaPagare() {
  const r = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })
  const vai = (n: Partial<Ricerca>) => navigate({ search: (p: Ricerca) => ({ ...p, ...n }), replace: true })
  const q = useQuery({
    queryKey: ['fatture_da_pagare'],
    queryFn: () => tutte((da, a) => db.from('fatture_da_pagare').select('id,numero,data,fornitore,importo,giorni,stato,metodo').order('data').range(da, a)),
  })
  const g = GRUPPI.find((x) => x.id === r.gruppo)!
  const filtra = (d: NonNullable<typeof q.data>) => d.filter((f) => (!g.stati || (g.stati as readonly string[]).includes(f.stato ?? '')) && trova(r.cerca, f.fornitore, f.numero, f.importo))

  return (
    <>
      <h1 className='text-2xl font-bold tracking-tight lg:text-[28px]'>Da pagare</h1>
      <div className='mt-4'>
        <Scelte valori={GRUPPI.map((x) => ({ id: x.id, nome: x.nome }))} scelto={r.gruppo} cambia={(v) => vai({ gruppo: v })} />
      </div>
      <div className='mt-3 flex'>
        <Cerca valore={r.cerca} cambia={(v) => vai({ cerca: v })} segnaposto='Fornitore, numero o importo' />
      </div>

      <Lettura q={q} vuoto={(d) => filtra(d).length === 0}>
        {(d) => {
          const righe = filtra(d)
          return (
            <>
              <Conteggio n={righe.length} parola={['fattura aperta', 'fatture aperte']} totale={righe.reduce((t, f) => t + (f.importo ?? 0), 0)} />
              <Righe
                righe={righe.map((f) => ({
                  chiave: f.id ?? `${f.numero}-${f.data}`,
                  data: f.data,
                  titolo: f.fornitore ?? 'Fornitore non letto',
                  sotto: `Fattura ${f.numero ?? ''}${f.giorni != null ? ` · aperta da ${f.giorni} giorni` : ''}`,
                  importo: f.importo,
                  stato: statoFattura(f.stato, f.metodo),
                }))}
              />
            </>
          )
        }}
      </Lettura>

      <p className='mt-5 text-[13px] text-tenue'>
        Vedi anche: <Vai percorso='/acquisti/fornitori/fornitori' className='font-semibold text-terracotta-scuro'>Fornitori</Vai> (cassa o banca) ·{' '}
        <Vai percorso='/estratti-conto' className='font-semibold text-terracotta-scuro'>Estratti conto</Vai>
      </p>
    </>
  )
}
