import { db } from './supabase'

/** Sessione del titolare, letta dal browser (Supabase Auth). */
export async function sessione() {
  const { data } = await db.auth.getSession()
  return data.session
}

/** Il link di recupero della password arriva con type=recovery nell'indirizzo. */
export function eRecuperoPassword(): boolean {
  const h = window.location.hash + window.location.search
  return /type=recovery/.test(h)
}
