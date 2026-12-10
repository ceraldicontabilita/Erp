# Lavori aperti

Ogni voce si riverifica sul database prima di usarla.

1. **Promemoria estratto Nexi (e altri documenti portati dal titolare)** — cap. 1B «Documenti che porta il titolare». Serve la tabella `promemoria_documenti` letta da `da_caricare_interna()`: è una modifica al database, si fa solo col sì del titolare. Oggi l'estratto Nexi 9998 di novembre 2026 manca e nessun avviso lo dice; la pagina Estratti conto mostra solo «Caricato fino al 31/10/2026».
2. **Testi di `cose_da_guardare()` con numeri all'inglese** («8,656.69 €», «1,450.05 €»): si corregge nella funzione del database, non nel sito.
3. **Motore di importazione nel sito nuovo** (cap. 4): oggi «Carica» apre Importa del sito attuale.
4. **Ogni riga si apre sul suo originale** (cap. 11): in Estratti conto e Prima nota le righe non aprono ancora fattura, corrispettivo o estratto. Serve il visualizzatore della fattura (`fattura-xml` + `FoglioStileAssoSoftware.xsl`) e i collegamenti per riga.
5. **Pagine d'ingresso con il numero per sotto categoria** (cap. 1A): ora elencano le pagine; i numeri arrivano con le pagine di ogni area.
6. **Cerca ovunque**: trova le pagine; fornitori, fatture, estratti e movimenti si aggiungono con le loro pagine.
7. **Tipi del database completi**: `src/lib/database.types.ts` copre solo ciò che il sito legge oggi; la generazione completa (`supabase gen types`) richiede il token del progetto nei segreti del repository.
8. **Pacchetto principale da 570 kB** (170 kB compressi): dividere supabase-js e Radix in pacchetti separati.
9. **Render**: il sito nuovo è in anteprima su un servizio separato (`erp-anteprima`, file `render.yaml`), con un indirizzo di prova per ogni pull request. Ogni modifica unita aggiunge una voce in `src/novita.ts`. Quando il sito copre le pagine, il titolare cambia repository, comando di build (`npm ci && npm run build`), cartella pubblicata (`dist`) e aggiunge la riscrittura di tutti gli indirizzi verso `index.html` (cap. 1).
10. **Fatture Anthropic di fine settembre e ottobre 2026** (10/12/2026): le 44 fatture già in archivio sono state rilette (39 del 2026 ora in Fatture estere, 5 del 2025 restano fuori per la regola «registri dal 2026»). Quelle del 30/09, 02/10, 04/10 e 05/10 (carta Nexi 9998) non sono in archivio: arrivano da invoice+statements@mail.anthropic.com, che non è tra i mittenti letti dalla posta.
11. **F24 pagati senza modello in archivio** (10/12/2026, decisione del titolare): vale la quietanza del Cassetto fiscale con il protocollo dell'Agenzia delle Entrate; il modello non si inventa; sanzioni e interessi da ravvedimento si leggono dai codici tributo. Migrazione pronta in `supabase/migrations/20261210232000_f24_quietanze_cassetto_spiegano_banca.sql`, da applicare col sì del titolare: spiega i 4 addebiti del 18/11/2026. Restano 10 addebiti 2017–2020 «19 Imposte e Tasse» senza quietanza con protocollo nel Cassetto.
