import { useNavigate } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { NAVIGAZIONE, indirizzoSitoAttuale } from '@/navigazione'
import { opzioniPercorso } from '@/lib/percorso'
import { useSearch } from '@/context/search-provider'
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'

// Cerca ovunque: per ora le pagine; fornitori, fatture e movimenti si aggiungono con le loro pagine.
export function CommandMenu() {
  const navigate = useNavigate()
  const { open, setOpen } = useSearch()
  return (
    <CommandDialog open={open} onOpenChange={setOpen} title='Cerca ovunque' description='Cerca una pagina del gestionale'>
      <CommandInput placeholder='Cerca una pagina: estratto, Nexi, prima nota…' />
      <CommandList>
        <CommandEmpty>Nessuna pagina trovata.</CommandEmpty>
        {NAVIGAZIONE.map((macro) => (
          <CommandGroup key={macro.id} heading={macro.titolo}>
            {macro.sotto.flatMap((sotto) =>
              sotto.pagine.map((p) => (
                <CommandItem
                  key={`${macro.id}-${p.percorso}-${p.titolo}`}
                  value={`${macro.titolo} ${sotto.titolo} ${p.titolo}`}
                  onSelect={() => {
                    setOpen(false)
                    if (p.pronta) navigate(opzioniPercorso(p.percorso))
                    else window.open(indirizzoSitoAttuale(p), '_blank', 'noopener')
                  }}
                  className='min-h-11'
                >
                  <ArrowRight className='size-3 text-muto' />
                  <span>{p.titolo}</span>
                  <span className='ms-auto text-xs text-tenue'>{p.pronta ? sotto.titolo : 'sito attuale'}</span>
                </CommandItem>
              ))
            )}
          </CommandGroup>
        ))}
      </CommandList>
    </CommandDialog>
  )
}
