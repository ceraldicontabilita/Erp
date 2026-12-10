import { useEffect, useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { eRecuperoPassword } from '@/lib/accesso'
import { db } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export const Route = createFileRoute('/accedi')({
  validateSearch: (s: Record<string, unknown>) => ({
    ritorno: typeof s.ritorno === 'string' ? s.ritorno : undefined,
  }),
  component: Accedi,
})

type Modo = 'accedi' | 'dimenticata' | 'nuova'

function Accedi() {
  const navigate = useNavigate()
  const { ritorno } = Route.useSearch()
  const [modo, setModo] = useState<Modo>(eRecuperoPassword() ? 'nuova' : 'accedi')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [messaggio, setMessaggio] = useState<{ tipo: 'ok' | 'errore'; testo: string } | null>(null)
  const [attesa, setAttesa] = useState(false)

  useEffect(() => {
    const { data } = db.auth.onAuthStateChange((evento) => {
      if (evento === 'PASSWORD_RECOVERY') setModo('nuova')
    })
    return () => data.subscription.unsubscribe()
  }, [])

  async function invia(e: React.FormEvent) {
    e.preventDefault()
    setAttesa(true)
    setMessaggio(null)
    try {
      if (modo === 'accedi') {
        const { error } = await db.auth.signInWithPassword({ email, password })
        if (error) throw error
        navigate({ href: ritorno && ritorno.startsWith('/') ? ritorno : '/oggi', replace: true })
      } else if (modo === 'dimenticata') {
        const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/accedi` })
        if (error) throw error
        setMessaggio({ tipo: 'ok', testo: 'Ti ho mandato il link per scegliere una nuova password. Controlla la posta.' })
      } else {
        const { error } = await db.auth.updateUser({ password })
        if (error) throw error
        navigate({ to: '/oggi', replace: true })
      }
    } catch (err) {
      const testo = err instanceof Error ? err.message : 'Operazione non riuscita'
      setMessaggio({
        tipo: 'errore',
        testo: /invalid login/i.test(testo) ? 'Email o password non corrette.' : testo,
      })
    } finally {
      setAttesa(false)
    }
  }

  const titolo = { accedi: 'Accedi al gestionale', dimenticata: 'Password dimenticata', nuova: 'Scegli la nuova password' }[modo]

  return (
    <main className='grid min-h-svh place-items-center p-4'>
      <form onSubmit={invia} className='w-full max-w-sm rounded-xl border bg-carta p-6'>
        <div className='mb-5 flex items-center gap-3'>
          <span className='grid size-10 place-items-center rounded-lg bg-terracotta font-extrabold text-white'>C</span>
          <div className='leading-tight'>
            <div className='font-bold'>ImpresaSemplice</div>
            <div className='text-sm text-muto'>Ceraldi Group</div>
          </div>
        </div>
        <h1 className='mb-4 text-xl font-bold'>{titolo}</h1>
        {modo !== 'nuova' && (
          <div className='mb-3 grid gap-1.5'>
            <Label htmlFor='email'>Email</Label>
            <Input id='email' type='email' autoComplete='email' required value={email} onChange={(e) => setEmail(e.target.value)} className='h-11' />
          </div>
        )}
        {modo !== 'dimenticata' && (
          <div className='mb-4 grid gap-1.5'>
            <Label htmlFor='password'>{modo === 'nuova' ? 'Nuova password' : 'Password'}</Label>
            <Input id='password' type='password' autoComplete={modo === 'nuova' ? 'new-password' : 'current-password'} required minLength={modo === 'nuova' ? 8 : undefined} value={password} onChange={(e) => setPassword(e.target.value)} className='h-11' />
          </div>
        )}
        {messaggio && (
          <p role='status' className={messaggio.tipo === 'ok' ? 'mb-3 text-sm text-verde' : 'mb-3 text-sm text-rosso-testo'}>
            {messaggio.testo}
          </p>
        )}
        <Button type='submit' disabled={attesa} className='h-11 w-full text-base'>
          {modo === 'accedi' ? 'Entra' : modo === 'dimenticata' ? 'Mandami il link' : 'Salva la password'}
        </Button>
        {modo !== 'nuova' && (
          <button type='button' className='mt-4 min-h-11 w-full text-sm font-semibold text-terracotta-scuro' onClick={() => { setModo(modo === 'accedi' ? 'dimenticata' : 'accedi'); setMessaggio(null) }}>
            {modo === 'accedi' ? 'Password dimenticata?' : 'Torna all’accesso'}
          </button>
        )}
      </form>
    </main>
  )
}
