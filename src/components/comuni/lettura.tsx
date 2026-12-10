import type { UseQueryResult } from '@tanstack/react-query'
import { Skeleton } from '@/components/ui/skeleton'

/** I tre casi sempre distinti: in caricamento, errore di lettura, zero vero. */
export function Lettura<T>({
  q,
  vuoto,
  children,
}: {
  q: UseQueryResult<T>
  vuoto: (d: T) => boolean
  children: (d: T) => React.ReactNode
}) {
  if (q.isPending)
    return (
      <div aria-busy className='grid gap-2'>
        <Skeleton className='h-12 w-full bg-crema-2' />
        <Skeleton className='h-12 w-full bg-crema-2' />
        <Skeleton className='h-12 w-full bg-crema-2' />
      </div>
    )
  if (q.isError)
    return (
      <div role='alert' className='rounded-xl border border-rosso-linea bg-rosso-chiaro p-4 text-rosso-testo'>
        <b>Lettura non riuscita.</b> {q.error instanceof Error ? q.error.message : ''}{' '}
        <button type='button' className='ms-1 min-h-11 font-semibold underline' onClick={() => q.refetch()}>
          Riprova
        </button>
      </div>
    )
  if (vuoto(q.data as T)) return <p className='rounded-xl border bg-carta p-4 text-muto'>Nessun dato per questo periodo.</p>
  return <>{children(q.data as T)}</>
}
