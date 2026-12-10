import type { QueryClient } from '@tanstack/react-query'
import { Outlet, createRootRouteWithContext, redirect } from '@tanstack/react-router'
import { percorsoDaVecchio } from '@/navigazione'

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // I link salvati del sito vecchio (#/s3/conti, #/s5/avvisi/396164) si riscrivono da soli.
  beforeLoad: () => {
    const nuovo = percorsoDaVecchio(window.location.hash)
    if (nuovo) {
      window.history.replaceState(null, '', nuovo)
      throw redirect({ href: nuovo, replace: true })
    }
  },
  component: () => <Outlet />,
  notFoundComponent: () => (
    <main className='mx-auto max-w-xl p-6'>
      <h1 className='text-2xl font-bold'>Pagina non trovata</h1>
      <p className='mt-2 text-muto'>
        Questo indirizzo non esiste. <a className='font-semibold text-terracotta-scuro' href='/oggi'>Torna a Oggi</a>
      </p>
    </main>
  ),
})
