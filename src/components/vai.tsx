import { Link } from '@tanstack/react-router'
import { opzioniPercorso } from '@/lib/percorso'

/** Collegamento interno da un percorso scritto in navigazione.ts. */
export function Vai({ percorso, className, children, onClick }: { percorso: string; className?: string; children: React.ReactNode; onClick?: () => void }) {
  const o = opzioniPercorso(percorso)
  return (
    <Link to={o.to as string} search={o.search as never} className={className} onClick={onClick}>
      {children}
    </Link>
  )
}
