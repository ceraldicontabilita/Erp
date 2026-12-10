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
