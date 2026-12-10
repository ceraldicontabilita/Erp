import { useLocation } from '@tanstack/react-router'
import { MoreHorizontal, Upload } from 'lucide-react'
import { BARRA_IN_BASSO, NAVIGAZIONE, macroDelPercorso, percorsoMacro } from '@/navigazione'
import { cn } from '@/lib/utils'
import { useSidebar } from '@/components/ui/sidebar'
import { Vai } from '@/components/vai'
import { apriCarica } from './carica'

const NOMI_BREVI: Record<string, string> = { 'estratti-conto': 'Estratti' }

/** Su telefono e tablet il menu diventa una barra in basso con le macro più usate e «Altro». */
export function BarraInBasso() {
  const { pathname } = useLocation()
  const { setOpenMobile } = useSidebar()
  const corrente = macroDelPercorso(pathname)?.id
  const voce = 'flex min-h-15 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-xs font-semibold text-muto'
  return (
    <nav aria-label='Menu rapido' className='fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t bg-carta pb-[env(safe-area-inset-bottom)] lg:hidden'>
      {BARRA_IN_BASSO.map((id) => {
        const macro = NAVIGAZIONE.find((m) => m.id === id)!
        if (id === 'carica')
          return (
            <button key={id} type='button' onClick={apriCarica} className={voce}>
              <Upload className='size-7 rounded-lg bg-terracotta p-1 text-white' />
              Carica
            </button>
          )
        return (
          <Vai key={id} percorso={percorsoMacro(macro)} className={cn(voce, corrente === id && 'text-terracotta-scuro')}>
            <macro.icona className='size-5' />
            {NOMI_BREVI[id] ?? macro.titolo}
          </Vai>
        )
      })}
      <button type='button' onClick={() => setOpenMobile(true)} className={voce}>
        <MoreHorizontal className='size-5' />
        Altro
      </button>
    </nav>
  )
}
