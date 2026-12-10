import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { data } from '@/lib/formato'
import { dati, db } from '@/lib/supabase'
import { Lettura } from '@/components/comuni/lettura'
import { Stato } from '@/components/comuni/stato'
import { Vai } from '@/components/vai'

export const Route = createFileRoute('/_gestionale/estratti-conto_/archivio')({ component: Archivio })

// Conti e carte chiusi ed estratti POS storici: solo consultazione, nessun avviso di estratto mancante.
const CHIUSI: { conto: string; nome: string }[] = [
  { conto: 'conto IT08U0503403406000000005627', nome: 'Banco BPM 5627' },
  { conto: 'conto IT02L0100503400000000003192', nome: 'BNL 3192' },
  { conto: 'conto IT54M0100503400000000052380', nome: 'BNL 2380' },
  { conto: 'carta finale 7620', nome: 'Carta Nexi 7620' },
  { conto: 'carta 11005282568', nome: 'Carta 11005282568' },
  { conto: 'incassi POS', nome: 'Estratti POS' },
]

function Archivio() {
  const q = useQuery({
    queryKey: ['estratti_documenti', 'chiusi'],
    queryFn: async () => {
      const r = dati(await db.from('estratti_documenti').select('conto,dal,al').in('conto', CHIUSI.map((c) => c.conto)))
      return CHIUSI.map((c) => {
        const mie = r.filter((x) => x.conto === c.conto)
        const dal = mie.map((x) => x.dal ?? '').filter(Boolean).sort()[0]
        const al = mie.map((x) => x.al ?? '').filter(Boolean).sort().at(-1)
        return { ...c, dal, al }
      })
    },
  })
  return (
    <>
      <h1 className='text-2xl font-bold tracking-tight lg:text-[28px]'>Archivio degli estratti</h1>
      <p className='mt-1 mb-4 text-muto'>Conti e carte chiusi ed estratti POS storici. Non generano avvisi.</p>
      <Lettura q={q} vuoto={(d) => d.length === 0}>
        {(d) => (
          <div className='overflow-hidden rounded-xl border bg-carta'>
            {d.map((c) => (
              <div key={c.conto} className='grid min-h-13 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b px-4 py-2 last:border-b-0'>
                <div>
                  <div className='font-semibold'>{c.nome}</div>
                  <div className='num text-sm text-muto'>{c.dal && c.al ? `${data(c.dal)} – ${data(c.al)}` : 'periodo non indicato'}</div>
                </div>
                <Stato tono='neutro'>Chiuso</Stato>
              </div>
            ))}
          </div>
        )}
      </Lettura>
      <p className='mt-5 text-[13px] text-tenue'>
        <Vai percorso='/estratti-conto' className='font-semibold text-terracotta-scuro'>Torna agli estratti dei conti aperti</Vai>
      </p>
    </>
  )
}
