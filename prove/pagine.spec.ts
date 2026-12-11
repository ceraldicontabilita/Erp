// Le tre pagine con risposte del database simulate (dati veri letti il 10/12/2026):
// nessuna lettura né scrittura sul database vero durante le prove.
import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'

const VERI = JSON.parse(readFileSync(new URL('./dati-veri.json', import.meta.url), 'utf8'))
const CHIAVE_SESSIONE = 'sb-qswbzkfyphpzivjogthe-auth-token'

const VOCI_DA_CARICARE = [
  { chiave: 'corrispettivi', pagina: 's2/corrispettivi', titolo: 'Scarica i corrispettivi XML: 12 giorni senza chiusura', gravita: 'rosso', dettaglio: '11/10, 13/10, 16/10, 20/10, 26/10, 28/10, 01/11, 27/11, 01/12, 03/12, 06/12, 09/12.' },
  { chiave: 'cedolini_mancanti', pagina: 's12/cedolini', titolo: 'Mancano le buste paga di 11/2026 (3)', gravita: 'giallo', dettaglio: 'Ceraldi Valerio, Ceraldi Vincenzo, Russo Carmine.' },
]
const COSE = { voci: [
  { chiave: 'banca_senza_f24', pagina: 's6/f24', quanti: 14, titolo: '14 pagamenti in banca senza F24', gravita: 'rosso', dettaglio: "il più alto è di 8,656.69 €: l'F24 manca in archivio o va collegato" },
  { chiave: 'tributi_importo', pagina: 's5/tributi', quanti: 31, titolo: '31 tributi con la cifra che non torna', gravita: 'giallo', dettaglio: 'differenza totale 1,450.05 €' },
  { chiave: 'unilav_da_vedere', pagina: 's11/anagrafica', quanti: 1, titolo: '1 comunicazioni di lavoro da vedere', gravita: 'info', dettaglio: '' },
] }

// estratto Nexi 9998 di ottobre 2026 (righe vere): quattro pagamenti Anthropic e uno Subito, nessuna fattura collegata
const CARTA_OTTOBRE = [
  { documento_id: 'c1a7', ordine: 1, data: '2026-10-02', descrizione: 'Anthropic San Francisco U', importo: 11.39 },
  { documento_id: 'c1a7', ordine: 2, data: '2026-10-02', descrizione: 'Anthropic San Francisco U', importo: 11.19 },
  { documento_id: 'c1a7', ordine: 3, data: '2026-10-04', descrizione: 'Anthropic San Francisco U', importo: 11.29 },
  { documento_id: 'c1a7', ordine: 4, data: '2026-10-05', descrizione: 'Anthropic San Francisco U', importo: 11.3 },
  { documento_id: 'c1a7', ordine: 5, data: '2026-10-07', descrizione: 'Subito Milano', importo: 31.6 },
]

const P = JSON.parse(readFileSync(new URL('./dati-pagine.json', import.meta.url), 'utf8'))

const NUOVE = [
  ['Fatture ricevute', '/acquisti/fatture-ricevute/fatture?mese=2026-11', /fatture? da sistemare|40 fatture/],
  ['Fatture estere', '/acquisti/fatture-ricevute/fatture-estere', /Pagata con carta aziendale/],
  ['Fatture emesse', '/vendite/fatture-emesse/fatture-emesse', /13 fatture/],
  ['Fornitori', '/acquisti/fornitori/fornitori', /fornitor/],
  ['Corrispettivi', '/vendite/chiusure-e-cassa/corrispettivi?mese=2026-11', /29 chiusure/],
  ['Da pagare', '/pagamenti/da-pagare/da-pagare', /119 fatture aperte/],
  ['F24', '/fisco/f24-e-dichiarazioni/f24', /34 versamenti/],
  ['Calendario e scadenze', '/oggi/scadenze/calendario-e-scadenze', /scadenz/],
] as const

async function preparaPagina(page: Page) {
  const sessione = { access_token: 'prova', refresh_token: 'prova', token_type: 'bearer', expires_in: 3600, expires_at: 4102444800, user: { id: 'u', aud: 'authenticated', role: 'authenticated', email: 'titolare@esempio.it', app_metadata: {}, user_metadata: {}, created_at: '2026-01-01' } }
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [CHIAVE_SESSIONE, JSON.stringify(sessione)])
  await page.route('**/qswbzkfyphpzivjogthe.supabase.co/**', async (route) => {
    const u = new URL(route.request().url())
    const p = u.pathname
    const q = u.searchParams
    const json = (b: unknown) => route.fulfill({ contentType: 'application/json', body: JSON.stringify(b) })
    if (p.endsWith('/rpc/da_caricare')) return json(VOCI_DA_CARICARE)
    if (p.endsWith('/rpc/cose_da_guardare')) return json(COSE)
    if (p.endsWith('/calendario_scadenze') && q.get('scadenza')) return json([{ scadenza: '2026-12-16', titolo: "Ritenute d'acconto 1040 di novembre", importo: 210, origine: 'Tributi', pagina: null }, { scadenza: '2026-12-24', titolo: 'Rata 51 del mutuo', importo: 512.17, origine: 'Mutui', pagina: null }, { scadenza: '2026-12-16', titolo: 'IVA del mese', importo: null, origine: 'Calendario fiscale', pagina: null }])
    if (p.endsWith('/prima_nota_cassa_libro')) {
      const dal = (q.getAll('data').find((x) => x.startsWith('gte.')) ?? '').slice(4)
      const lt = (q.getAll('data').find((x) => x.startsWith('lt.')) ?? '').slice(3)
      if (q.get('limit') === '1') return json(VERI.cassa.filter((r: { data: string }) => r.data < lt).slice(-1).map((r: { saldo: number }) => ({ saldo: r.saldo })))
      return json(VERI.cassa.filter((r: { data: string }) => r.data >= dal && r.data < lt))
    }
    if (p.endsWith('/cassa_riporti')) return json([{ importo: 3500 }])
    if (p.endsWith('/conti')) return json({ id: 'bpm' })
    if (p.endsWith('/movimenti_banca')) return json(VERI.movimenti.filter((r: { data_contabile: string; importo: number }) => r.data_contabile.startsWith('2026-11') && r.importo < 0))
    if (p.endsWith('/carte_movimenti')) return json(CARTA_OTTOBRE)
    if (p.endsWith('/fatture_estere') && !q.get('select')?.includes('metodo_letto')) return json([])
    if (p.endsWith('/fatture_pagamento_controllo')) return json(P.fatture)
    if (p.endsWith('/fatture_estere_autofattura_controllo')) return json(P.estere_c)
    if (p.endsWith('/fatture_estere') && q.get('select')?.includes('metodo_letto')) return json(P.estere_f)
    if (p.endsWith('/fatture_emesse')) return json(P.emesse)
    if (p.endsWith('/fornitori_scheda')) return json(P.fornitori)
    if (p.endsWith('/corrispettivi')) return json(P.corr)
    if (p.endsWith('/fatture_da_pagare')) return json(P.dapagare)
    if (p.endsWith('/f24_elenco')) return json(P.f24)
    if (p.endsWith('/f24_banca_collegati')) return json(P.f24b)
    if (p.endsWith('/f24_modelli')) return json(P.modelli)
    if (p.endsWith('/calendario_scadenze') && !q.get('scadenza')) return json(P.cal)
    if (p.endsWith('/banca_movimenti_spiegati')) return json(VERI.spiegati)
    if (p.endsWith('/prima_nota_banca_libro')) return json([{ movimento_id: VERI.movimenti.find((r: { descrizione: string }) => r.descrizione.includes('0208770012')).id, fornitore: 'KIMBO S.P.A.', fatture: '0070035603' }])
    if (p.endsWith('/f24_banca_quietanze_cassetto')) return json([
      { movimento_id: 1071, protocollo: '26111613594255850/000001', data_versamento: '2026-11-16', ravvedimento: true },
      { movimento_id: 1072, protocollo: '26111613594255850/000002', data_versamento: '2026-11-16', ravvedimento: true },
      { movimento_id: 1073, protocollo: '26111612394735024/000004', data_versamento: '2026-11-16', ravvedimento: false },
      { movimento_id: 1074, protocollo: '26111613594255850/000003', data_versamento: '2026-11-16', ravvedimento: false },
    ])
    if (p.endsWith('/estratti_documenti')) return json([{ conto: 'conto IT13X0503403406000000005462', al: '2026-11-30' }, { conto: 'carta finale 9998', al: '2026-10-31' }])
    return json([])
  })
}

async function senzaScorrimentoLaterale(page: Page) {
  const largo = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(largo).toBeLessThanOrEqual(0)
}

test('Oggi', async ({ page }, info) => {
  await preparaPagina(page)
  await page.goto('/oggi')
  await expect(page.getByText('Scarica i corrispettivi XML: 12 giorni senza chiusura')).toBeVisible()
  await expect(page.getByText('14 pagamenti in banca senza F24')).toBeVisible()
  await expect(page.getByText('1 comunicazioni di lavoro da vedere')).toHaveCount(0)
  await expect(page.getByText('importo non indicato')).toBeVisible()
  await senzaScorrimentoLaterale(page)
  await page.screenshot({ path: `prove/foto/oggi-${info.project.name}.png`, fullPage: true })
})

test('Estratti conto', async ({ page }, info) => {
  await preparaPagina(page)
  await page.goto('/estratti-conto?conto=bpm-5462&mese=2026-11')
  await expect(page.getByText('Caricato fino al 30/11/2026')).toBeVisible()
  // solo i pagamenti fatti, niente entrate
  await expect(page.getByText('32 pagamenti')).toBeVisible()
  // gli F24 del 18/11 sono pagati: li prova la quietanza del Cassetto con il protocollo
  await expect(page.getByText('3 pagamenti senza spiegazione')).toBeVisible()
  await expect(page.getByText('Agenzia delle Entrate · F24 del 16/11/2026')).toHaveCount(4)
  await expect(page.getByText(/quietanza 26111613594255850\/000001 · con ravvedimento/)).toBeVisible()
  await page.getByPlaceholder('Cerca testo o importo').fill('assegno')
  await expect(page.getByText('6 pagamenti')).toBeVisible()
  await expect(page.getByText('Fattura 0070035603 · KIMBO S.P.A.')).toBeVisible()
  await senzaScorrimentoLaterale(page)
  await page.screenshot({ path: `prove/foto/estratti-${info.project.name}.png`, fullPage: true })
})

test('Estratti conto: la carta Nexi avvisa dei pagamenti senza fattura', async ({ page }) => {
  await preparaPagina(page)
  await page.goto('/estratti-conto?conto=nexi-9998&mese=2026-10')
  await expect(page.getByText('5 pagamenti senza fattura')).toBeVisible()
  await expect(page.getByText('Senza fattura', { exact: true })).toHaveCount(5)
  await expect(page.getByText('76,77 €')).toBeVisible()
})

test('Prima nota cassa: saldo iniziale, totali e saldo finale', async ({ page }, info) => {
  await preparaPagina(page)
  await page.goto('/contabilita/prima-nota/prima-nota?registro=cassa&mese=2026-11')
  // riporto = saldo finale di ottobre letto dal libro, finale = ultimo saldo di novembre (−756,22 €)
  await expect(page.getByText('-1.625,55 €').first()).toBeVisible()
  await expect(page.getByText('-756,22 €').last()).toBeVisible()
  await expect(page.getByText('24.241,07')).toBeVisible()
  await expect(page.getByText('23.381,24')).toBeVisible()
  await expect(page.getByText('Il saldo finale non torna')).toHaveCount(0)
  await senzaScorrimentoLaterale(page)
  await page.screenshot({ path: `prove/foto/prima-nota-${info.project.name}.png`, fullPage: true })
})

test('i link salvati del sito vecchio si riscrivono', async ({ page }) => {
  await preparaPagina(page)
  await page.goto('/#/s3/registrazioni')
  await expect(page).toHaveURL(/\/contabilita\/prima-nota\/prima-nota/)
})

test('senza sessione si va all’accesso', async ({ page }) => {
  await page.goto('/oggi')
  await expect(page.getByRole('heading', { name: 'Accedi al gestionale' })).toBeVisible()
  await senzaScorrimentoLaterale(page)
})

for (const [titolo, indirizzo, atteso] of NUOVE) {
  test(`pagina ${titolo}`, async ({ page }, info) => {
    await preparaPagina(page)
    await page.goto(indirizzo)
    await expect(page.getByRole('heading', { level: 1, name: titolo })).toBeVisible()
    await expect(page.getByText(atteso).first()).toBeVisible()
    await expect(page.getByText('Lettura non riuscita')).toHaveCount(0)
    await senzaScorrimentoLaterale(page)
    await page.screenshot({ path: `prove/foto/${titolo.replace(/ /g, '-').toLowerCase()}-${info.project.name}.png`, fullPage: true })
  })
}
