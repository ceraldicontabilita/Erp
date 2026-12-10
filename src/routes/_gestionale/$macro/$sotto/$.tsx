import { createFileRoute, notFound } from '@tanstack/react-router'
import { ExternalLink } from 'lucide-react'
import { TUTTE_LE_PAGINE, indirizzoSitoAttuale } from '@/navigazione'
import { Vai } from '@/components/vai'

// Indirizzo di una pagina non ancora rifatta (arriva anche dai link salvati del sito vecchio).
export const Route = createFileRoute('/_gestionale/$macro/$sotto/$')({
  loader: ({ location }) => {
    const p = TUTTE_LE_PAGINE.find((x) => !x.pronta && x.percorso === location.pathname.replace(/\/[A-Za-z0-9]{5,25}$/, '').replace(/\/$/, '')) ??
      TUTTE_LE_PAGINE.find((x) => !x.pronta && location.pathname.startsWith(x.percorso))
    if (!p) throw notFound()
    return { titolo: p.titolo, macro: p.macro.id, link: indirizzoSitoAttuale(p) }
  },
  component: NelSitoAttuale,
})

function NelSitoAttuale() {
  const p = Route.useLoaderData()
  return (
    <div className='max-w-xl'>
      <h1 className='text-2xl font-bold tracking-tight'>{p.titolo}</h1>
      <p className='mt-2 text-muto'>Questa pagina non è ancora nel sito nuovo. Si apre nel sito attuale, che lavora sullo stesso database.</p>
      <div className='mt-4 flex flex-wrap gap-2'>
        <a href={p.link} target='_blank' rel='noopener' className='inline-flex h-11 items-center gap-2 rounded-lg bg-terracotta px-4 font-semibold text-white'>
          Apri nel sito attuale <ExternalLink className='size-4' />
        </a>
        <Vai percorso={`/${p.macro}`} className='inline-flex h-11 items-center rounded-lg border border-linea-forte bg-carta px-4 font-semibold'>
          Torna alla sezione
        </Vai>
      </div>
    </div>
  )
}
