import { cn } from '@/lib/utils'

export type Tono = 'rosso' | 'giallo' | 'info' | 'ok' | 'neutro'

const COLORI: Record<Tono, string> = {
  rosso: 'text-rosso-testo bg-rosso-chiaro border-rosso-linea',
  giallo: 'text-giallo bg-giallo-chiaro border-giallo-linea',
  info: 'text-info bg-info-chiaro border-info-linea',
  ok: 'text-verde bg-verde-chiaro border-verde-linea',
  neutro: 'text-muto bg-crema-2 border-linea',
}

/** Stato con parola e colore, mai solo colore. */
export function Stato({ tono, children, className }: { tono: Tono; children: React.ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[13px] font-bold whitespace-nowrap', COLORI[tono], className)}>
      <span aria-hidden className='size-2 rounded-full bg-current' />
      {children}
    </span>
  )
}

/** Riga d'avviso: compare solo quando c'è qualcosa da fare o da controllare. */
export function Avviso({ tono, children, azione }: { tono: Tono; children: React.ReactNode; azione?: React.ReactNode }) {
  return (
    <div role='status' className={cn('mt-3 flex min-h-13 flex-wrap items-center justify-between gap-3 rounded-xl border py-2 pr-2 pl-3.5 font-semibold', COLORI[tono])}>
      <span>{children}</span>
      {azione}
    </div>
  )
}
