import { createFileRoute, notFound } from '@tanstack/react-router'
import { ExternalLink } from 'lucide-react'
import { NAVIGAZIONE, indirizzoSitoAttuale } from '@/navigazione'
import { Vai } from '@/components/vai'

// Pagina d'ingresso di una macro categoria: una carta per sotto categoria, con le sue pagine.
// Le pagine non ancora rifatte si aprono nel sito attuale, che usa lo stesso database.
export const Route = createFileRoute('/_gestionale/$macro')({
  loader: ({ params }) => {
    const macro = NAVIGAZIONE.find((m) => m.id === params.macro)
    if (!macro) throw notFound()
    return macro.id
  },
  component: Ingresso,
})

function Ingresso() {
  const id = Route.useLoaderData()
  const macro = NAVIGAZIONE.find((m) => m.id === id)!
  return (
    <>
      <h1 className='text-2xl font-bold tracking-tight lg:text-[28px]'>{macro.titolo}</h1>
      <p className='mt-1 mb-4 text-muto'>{macro.frase}</p>
      <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
        {macro.sotto.map((s) => (
          <section key={s.titolo} className='rounded-xl border bg-carta p-4'>
            <h2 className='mb-2 font-bold'>{s.titolo}</h2>
            <ul className='grid gap-1'>
              {s.pagine.map((p) => (
                <li key={p.titolo}>
                  {p.pronta ? (
                    <Vai percorso={p.percorso} className='flex min-h-11 items-center font-semibold text-terracotta-scuro'>
                      {p.titolo}
                    </Vai>
                  ) : (
                    <a href={indirizzoSitoAttuale(p)} target='_blank' rel='noopener' className='flex min-h-11 items-center justify-between gap-2 text-inchiostro'>
                      <span>{p.titolo}</span>
                      <span className='inline-flex items-center gap-1 text-[13px] text-tenue'>
                        sito attuale <ExternalLink className='size-3.5' />
                      </span>
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
