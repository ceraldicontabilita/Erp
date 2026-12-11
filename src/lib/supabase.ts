import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

// Chiave pubblicabile: da sola non legge nulla. I permessi li decide il database (RLS e ammesso()).
export const SUPABASE_URL = 'https://qswbzkfyphpzivjogthe.supabase.co'
const CHIAVE_PUBBLICA = 'sb_publishable_8HozqKCYGdsUh2ai1Euk8g_QvlqG2ir'

export const db = createClient<Database>(SUPABASE_URL, CHIAVE_PUBBLICA, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
})

/** Rilancia l'errore di Supabase come Error, così TanStack Query mostra lo stato «errore di lettura». */
export function dati<T>(r: { data: T | null; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message)
  return r.data as T
}

/** Legge tutte le righe a pagine da 1000 (il limite del database per ogni lettura). */
export async function tutte<T>(pagina: (da: number, a: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  const out: T[] = []
  for (let da = 0; ; da += 1000) {
    const r = dati(await pagina(da, da + 999))
    out.push(...r)
    if (r.length < 1000) return out
  }
}
