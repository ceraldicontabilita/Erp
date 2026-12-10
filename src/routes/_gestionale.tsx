import { Outlet, createFileRoute, redirect } from '@tanstack/react-router'
import { sessione } from '@/lib/accesso'
import { SearchProvider } from '@/context/search-provider'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { BarraInBasso } from '@/components/layout/barra-in-basso'
import { BarraLaterale } from '@/components/layout/barra-laterale'
import { Testata } from '@/components/layout/testata'

export const Route = createFileRoute('/_gestionale')({
  // Senza sessione si va all'accesso. Cosa si può leggere lo decide il database (ammesso()).
  beforeLoad: async ({ location }) => {
    if (!(await sessione())) throw redirect({ to: '/accedi', search: { ritorno: location.href } })
  },
  component: Gestionale,
})

function Gestionale() {
  return (
    <SearchProvider>
      <SidebarProvider>
        <BarraLaterale />
        <SidebarInset className='min-w-0 bg-crema'>
          <Testata />
          <main id='contenuto' className='w-full max-w-[1180px] px-4 pt-4 pb-28 lg:px-6 lg:pt-6 lg:pb-12'>
            <Outlet />
          </main>
          <BarraInBasso />
        </SidebarInset>
      </SidebarProvider>
    </SearchProvider>
  )
}
