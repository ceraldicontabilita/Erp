import { useLocation } from '@tanstack/react-router'
import { Search, Upload } from 'lucide-react'
import { TUTTE_LE_PAGINE, macroDelPercorso } from '@/navigazione'
import { useSearch } from '@/context/search-provider'
import { Button } from '@/components/ui/button'
import { apriCarica } from './carica'

export function Testata() {
  const { pathname } = useLocation()
  const { setOpen } = useSearch()
  const macro = macroDelPercorso(pathname)
  const pagina = TUTTE_LE_PAGINE.find((p) => p.percorso.split('?')[0] === pathname && p.percorso !== `/${macro?.id}`)
  return (
    <header className='sticky top-0 z-10 flex items-center gap-3 border-b bg-crema/95 px-4 py-2.5 backdrop-blur lg:px-6'>
      <div className='min-w-0 flex-1 truncate text-sm text-muto'>
        {macro && pagina ? (
          <>
            {macro.titolo} › <b className='text-inchiostro'>{pagina.titolo}</b>
          </>
        ) : (
          <b className='text-inchiostro'>{macro?.titolo}</b>
        )}
      </div>
      <button
        type='button'
        onClick={() => setOpen(true)}
        aria-label='Cerca ovunque'
        className='flex h-11 w-11 items-center justify-center gap-2 rounded-lg border border-linea-forte bg-carta text-muto lg:w-64 lg:justify-start lg:px-3'
      >
        <Search className='size-5' />
        <span className='hidden lg:inline'>Cerca ovunque</span>
        <kbd className='ms-auto hidden rounded border px-1.5 text-xs lg:inline'>Ctrl K</kbd>
      </button>
      <Button onClick={apriCarica} className='hidden h-11 px-4 text-base lg:inline-flex'>
        <Upload className='size-5' /> Carica
      </Button>
    </header>
  )
}
