// Prima nota come nei gestionali contabili (Odoo, registro di cassa; OCA l10n_it_prima_nota_cassa):
// saldo iniziale = saldo finale del periodo prima (riporto), righe con data, entrate, uscite e saldo progressivo,
// totali del periodo, saldo finale «a riportare». Il saldo progressivo lo calcola il database (viste *_libro).
import { useQuery } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { euro, giornoMese, intervalloMesi, meseOggi, nomeMese, numero, spostaMese } from '@/lib/formato'
import { dati, db } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import { FreccePeriodo } from '@/components/comuni/frecce-periodo'
import { Lettura } from '@/components/comuni/lettura'
import { Avviso } from '@/components/comuni/stato'

type Registro = 'cassa' | 'banca' | 'sumup'
type Riga = { seq: number; data: string; titolo: string; dettaglio: string | null; entrata: number; uscita: number; saldo: number; tipo?: string | null }

const REGISTRI: { id: Registro; nome: string; primoMese: string }[] = [
  { id: 'cassa', nome: 'Cassa', primoMese: '2026-01' },
  { id: 'banca', nome: 'Banca', primoMese: '2026-01' },
  { id: 'sumup', nome: 'SumUp', primoMese: '2026-08' },
]

type Ricerca = { registro: Registro; mese: string }

export const Route = createFileRoute('/_gestionale/contabilita/prima-nota/prima-nota')({
  validateSearch: (s: Record<string, unknown>): Ricerca => ({
    registro: REGISTRI.some((r) => r.id === s.registro) ? (s.registro as Registro) : 'cassa',
    mese: typeof s.mese === 'string' && /^\d{4}-\d{2}$/.test(s.mese) ? s.mese : meseOggi(),
  }),
  component: PrimaNota,
})

const TIPO_CASSA: Record<string, string> = { corrispettivi: 'Contanti del giorno (registratore)', versamento: 'Versamento in banca' }

async function libro(registro: Registro, dal: string, al: string): Promise<{ righe: Riga[]; prima: number | null }> {
  if (registro === 'cassa') {
    const [r, p] = await Promise.all([
      db.from('prima_nota_cassa_libro').select('seq,data,tipo,fornitore,dettaglio,entrata,uscita,saldo,esito').gte('data', dal).lt('data', al).order('seq'),
      db.from('prima_nota_cassa_libro').select('saldo').lt('data', dal).order('seq', { ascending: false }).limit(1),
    ])
    return {
      righe: dati(r).map((x) => ({
        seq: x.seq!, data: x.data!, tipo: x.tipo,
        titolo: x.fornitore ?? TIPO_CASSA[x.tipo ?? ''] ?? x.dettaglio ?? '',
        dettaglio: x.fornitore ? [x.dettaglio?.replace(' · contanti', ''), 'contanti', x.esito === 'dichiarato' ? 'dichiarato' : null].filter(Boolean).join(' · ') : null,
        entrata: x.entrata ?? 0, uscita: x.uscita ?? 0, saldo: x.saldo ?? 0,
      })),
      prima: dati(p)[0]?.saldo ?? null,
    }
  }
  if (registro === 'banca') {
    const [r, p] = await Promise.all([
      db.from('prima_nota_banca_libro').select('seq,data,descrizione,fornitore,fatture,entrata,uscita,saldo').gte('data', dal).lt('data', al).order('seq'),
      db.from('prima_nota_banca_libro').select('saldo').lt('data', dal).order('seq', { ascending: false }).limit(1),
    ])
    return {
      righe: dati(r).map((x) => ({
        seq: x.seq!, data: x.data!, titolo: x.fornitore ?? x.descrizione ?? '',
        dettaglio: x.fornitore ? [x.fatture, x.descrizione].filter(Boolean).join(' · ') : null,
        entrata: x.entrata ?? 0, uscita: x.uscita ?? 0, saldo: x.saldo ?? 0,
      })),
      prima: dati(p)[0]?.saldo ?? null,
    }
  }
  const [r, p] = await Promise.all([
    db.from('prima_nota_sumup_libro').select('seq,data,descrizione,dettaglio,entrata,uscita,saldo').gte('data', dal).lt('data', al).order('seq'),
    db.from('prima_nota_sumup_libro').select('saldo').lt('data', dal).order('seq', { ascending: false }).limit(1),
  ])
  return {
    righe: dati(r).map((x) => ({ seq: x.seq!, data: x.data!, titolo: x.descrizione ?? '', dettaglio: x.dettaglio, entrata: x.entrata ?? 0, uscita: x.uscita ?? 0, saldo: x.saldo ?? 0 })),
    prima: dati(p)[0]?.saldo ?? null,
  }
}

function PrimaNota() {
  const s = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })
  const vai = (n: Partial<Ricerca>) => navigate({ search: (p: Ricerca) => ({ ...p, ...n }), replace: true })
  const reg = REGISTRI.find((r) => r.id === s.registro)!
  const { dal, al } = intervalloMesi(s.mese)
  const riporto = useQuery({
    queryKey: ['cassa_riporti', s.mese.slice(0, 4)],
    enabled: s.registro === 'cassa',
    queryFn: async () => dati(await db.from('cassa_riporti').select('importo').eq('anno', Number(s.mese.slice(0, 4))).is('annullato_il', null).limit(1))[0]?.importo ?? null,
  })
  const q = useQuery({ queryKey: ['prima-nota', s.registro, dal, al], queryFn: () => libro(s.registro, dal, al) })

  return (
    <>
      <h1 className='text-2xl font-bold tracking-tight lg:text-[28px]'>Prima nota</h1>
      <div className='mt-4 flex flex-wrap items-center gap-2.5'>
        <div className='inline-flex overflow-hidden rounded-lg border border-linea-forte'>
          {REGISTRI.map((r) => (
            <button key={r.id} type='button' aria-pressed={r.id === s.registro}
              onClick={() => vai({ registro: r.id, mese: s.mese < r.primoMese ? r.primoMese : s.mese })}
              className='h-11 bg-carta px-4 font-semibold aria-pressed:bg-crema-2 aria-pressed:shadow-[inset_0_-2px_var(--terracotta)]'>
              {r.nome}
            </button>
          ))}
        </div>
        <FreccePeriodo
          etichetta={nomeMese(s.mese)}
          prima={s.mese > reg.primoMese ? () => vai({ mese: spostaMese(s.mese, -1) }) : undefined}
          dopo={s.mese < meseOggi() ? () => vai({ mese: spostaMese(s.mese, 1) }) : undefined}
        />
      </div>

      <Lettura q={q} vuoto={() => false}>
        {({ righe, prima }) => {
          // Saldo iniziale = saldo finale del mese prima; a inizio anno, il riporto della cassa.
          const primaRiga = righe[0]
          const iniziale = prima ?? (primaRiga ? primaRiga.saldo - primaRiga.entrata + primaRiga.uscita : s.registro === 'cassa' ? (riporto.data ?? null) : null)
          const finale = righe.length ? righe[righe.length - 1].saldo : iniziale
          const entrate = righe.reduce((t, r) => t + r.entrata, 0)
          const uscite = righe.reduce((t, r) => t + r.uscita, 0)
          const torna = iniziale == null || finale == null || Math.round((iniziale + entrate - uscite) * 100) === Math.round(finale * 100)
          const senzaCorrispettivi = s.registro === 'cassa' && righe.length > 0 && !righe.some((r) => r.tipo === 'corrispettivi')
          const daInizioAnno = s.mese.endsWith('-01') && s.registro === 'cassa'
          return (
            <>
              {s.registro === 'cassa' && finale != null && finale < 0 && <Avviso tono='giallo'>Saldo sotto zero: manca un’entrata o un documento.</Avviso>}
              {senzaCorrispettivi && <Avviso tono='giallo'>Nessun corrispettivo caricato in questo mese: se il locale era chiuso va bene.</Avviso>}
              {!torna && <Avviso tono='rosso'>Il saldo finale non torna con saldo iniziale + entrate − uscite.</Avviso>}

              <div className='mt-3 overflow-hidden rounded-xl lg:border lg:bg-carta'>
                <div className='hidden grid-cols-[64px_minmax(0,1fr)_120px_120px_130px] gap-3 bg-crema-2 px-4 py-2.5 text-[13px] font-bold text-muto lg:grid'>
                  <span>Data</span><span>Descrizione</span><span className='text-right'>Entrate</span><span className='text-right'>Uscite</span><span className='text-right'>Saldo</span>
                </div>
                <RigaRiporto etichetta='Saldo iniziale' nota={daInizioAnno ? 'riporto al 01/01 indicato dal titolare' : `riporto da ${nomeMese(spostaMese(s.mese, -1))}`} importo={iniziale} />
                {righe.length === 0 && <p className='border-b bg-carta px-4 py-3 text-muto max-lg:mb-1.5 max-lg:rounded-xl max-lg:border'>Nessun movimento in questo mese.</p>}
                {righe.map((r) => (
                  <div key={r.seq} className='grid grid-cols-[44px_minmax(0,1fr)_auto] gap-x-3 border-b bg-carta px-3 py-2.5 max-lg:mb-1.5 max-lg:rounded-xl max-lg:border lg:grid-cols-[64px_minmax(0,1fr)_120px_120px_130px] lg:items-center lg:px-4'>
                    <span className='num row-span-2 text-[13px] text-muto lg:row-span-1 lg:text-base lg:text-inchiostro'>{giornoMese(r.data)}</span>
                    <div className='row-span-2 min-w-0 lg:row-span-1'>
                      <div className='font-semibold break-words lg:font-normal'>{r.titolo}</div>
                      {r.dettaglio && <div className='text-[13px] text-muto'>{r.dettaglio}</div>}
                    </div>
                    <span className={cn('num text-right text-verde', !r.entrata && 'max-lg:hidden')}>{r.entrata ? <><span className='lg:hidden'>+</span>{numero(r.entrata)}</> : ''}</span>
                    <span className={cn('num text-right', !r.uscita && 'max-lg:hidden')}>{r.uscita ? <><span className='lg:hidden'>−</span>{numero(r.uscita)}</> : ''}</span>
                    <span className={cn('num col-start-3 text-right text-[13px] lg:col-start-auto lg:text-base', r.saldo < 0 && 'text-rosso')}>{euro(r.saldo)}</span>
                  </div>
                ))}
                <div className='grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 border-b border-t-2 border-t-linea-forte bg-crema-2 px-3 py-2.5 max-lg:mb-1.5 max-lg:rounded-xl max-lg:border lg:grid-cols-[64px_minmax(0,1fr)_120px_120px_130px] lg:px-4'>
                  <span className='max-lg:hidden' />
                  <b>Totale del mese</b>
                  <b className='num text-right text-verde'><span className='text-[13px] font-normal text-muto lg:hidden'>entrate </span>{numero(entrate)}</b>
                  <b className='num text-right max-lg:col-start-3'><span className='text-[13px] font-normal text-muto lg:hidden'>uscite </span>{numero(uscite)}</b>
                  <span className='max-lg:hidden' />
                </div>
                <RigaRiporto etichetta='Saldo finale' nota='a riportare al mese dopo' importo={finale} />
              </div>
            </>
          )
        }}
      </Lettura>
    </>
  )
}

function RigaRiporto({ etichetta, nota, importo }: { etichetta: string; nota: string; importo: number | null }) {
  return (
    <div className='flex items-center justify-between gap-3 border-b bg-crema-2 px-3 py-2.5 max-lg:mb-1.5 max-lg:rounded-xl max-lg:border lg:grid lg:grid-cols-[64px_minmax(0,1fr)_130px] lg:px-4'>
      <span className='max-lg:hidden' />
      <span>
        <b>{etichetta}</b> <span className='text-sm text-muto'>{nota}</span>
      </span>
      <b className={cn('num text-right', importo != null && importo < 0 && 'text-rosso')}>{importo == null ? <span className='font-normal text-muto'>non disponibile</span> : euro(importo)}</b>
    </div>
  )
}
