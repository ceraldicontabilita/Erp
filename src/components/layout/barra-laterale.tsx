import { useLocation } from '@tanstack/react-router'
import { NAVIGAZIONE, macroDelPercorso, percorsoMacro, percorsoSotto } from '@/navigazione'
import { cn } from '@/lib/utils'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { Vai } from '@/components/vai'
import { attivo } from '@/lib/percorso'

export function BarraLaterale() {
  const { pathname, search } = useLocation()
  const { setOpenMobile } = useSidebar()
  const corrente = macroDelPercorso(pathname)
  return (
    <Sidebar collapsible='offcanvas'>
      <SidebarHeader>
        <div className='flex items-center gap-2.5 px-2 pt-2 pb-2'>
          <span className='grid size-9 place-items-center rounded-lg bg-terracotta font-extrabold text-white'>C</span>
          <div className='leading-tight'>
            <div className='font-bold'>ImpresaSemplice</div>
            <div className='text-[13px] text-muto'>Ceraldi Group</div>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {NAVIGAZIONE.map((macro) => {
              const aperta = corrente?.id === macro.id
              return (
                <SidebarMenuItem key={macro.id}>
                  <SidebarMenuButton
                    asChild
                    isActive={aperta}
                    className={cn(
                      'h-11 text-[15px] font-semibold data-[active=true]:shadow-[inset_3px_0_var(--terracotta)]',
                      macro.area === 'salvia' ? '[&>svg]:text-salvia' : '[&>svg]:text-terracotta'
                    )}
                  >
                    <Vai percorso={percorsoMacro(macro)} onClick={() => setOpenMobile(false)}>
                      <macro.icona />
                      <span>{macro.titolo}</span>
                    </Vai>
                  </SidebarMenuButton>
                  {aperta && (
                    <SidebarMenuSub>
                      {macro.sotto.map((s) => {
                        const dest = percorsoSotto(macro, s)
                        return (
                          <SidebarMenuSubItem key={s.titolo}>
                            <SidebarMenuSubButton asChild isActive={dest !== `/${macro.id}` && attivo(dest, pathname, search as Record<string, unknown>)} className='h-10 text-[14px]'>
                              <Vai percorso={dest} onClick={() => setOpenMobile(false)}>
                                <span>{s.titolo}</span>
                              </Vai>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        )
                      })}
                    </SidebarMenuSub>
                  )}
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
