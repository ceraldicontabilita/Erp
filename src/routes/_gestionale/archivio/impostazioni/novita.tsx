import { createFileRoute } from '@tanstack/react-router'
import { data } from '@/lib/formato'
import { NOVITA } from '@/novita'

export const Route = createFileRoute('/_gestionale/archivio/impostazioni/novita')({ component: Novita })

function Novita() {
  return (
    <>
      <h1 className='text-2xl font-bold tracking-tight lg:text-[28px]'>Novità del sito nuovo</h1>
      <p className='mt-1 mb-4 text-muto'>Cosa cambia, dalla modifica più recente.</p>
      <ol className='grid gap-3'>
        {NOVITA.map((n) => (
          <li key={n.data + n.titolo} className='rounded-xl border bg-carta p-4'>
            <div className='num text-sm text-muto'>{data(n.data)}</div>
            <h2 className='mt-0.5 font-bold'>{n.titolo}</h2>
            <ul className='mt-2 list-disc ps-5 text-[15px]'>
              {n.righe.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </>
  )
}
