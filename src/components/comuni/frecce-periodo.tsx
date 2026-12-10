import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function FreccePeriodo({ etichetta, prima, dopo }: { etichetta: string; prima?: () => void; dopo?: () => void }) {
  return (
    <div className='inline-flex items-center gap-2'>
      <Button variant='outline' className='size-11 bg-carta' aria-label='Periodo prima' onClick={prima} disabled={!prima}>
        <ChevronLeft />
      </Button>
      <b className='min-w-40 text-center'>{etichetta}</b>
      <Button variant='outline' className='size-11 bg-carta' aria-label='Periodo dopo' onClick={dopo} disabled={!dopo}>
        <ChevronRight />
      </Button>
    </div>
  )
}
