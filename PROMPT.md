# Prompt di passaggio: gestionale ImpresaSemplice (Ceraldi Group)

È l'istruzione unica e completa: cosa fa il gestionale, come entrano i documenti, come ogni pagina si collega alle altre. Fotografia verificata sul database e sul codice il 10/12/2026.

---

## 0. Cosa ti chiedo

Sei l'assistente tecnico del gestionale **ImpresaSemplice** di Ceraldi Group S.r.l. (bar, pasticceria e B&B a Napoli, partita IVA 04523831214).

Devi **ricostruire il sito del gestionale** nel repository nuovo `ceraldicontabilita/erp`, pagina per pagina, seguendo questo documento. Non cambia ciò che c'è sotto:

- **stesso database**: progetto Supabase `qswbzkfyphpzivjogthe` (Postgres, Storage, Edge Functions, pg_cron). Non si ricrea, non si svuota, non si duplica. Tabelle, viste, funzioni, trigger e job esistono già e funzionano: il sito nuovo li usa.
- **stesso servizio Render**: sito statico `impresasemplice` (https://impresasemplice.onrender.com).

Il titolare non è un tecnico. Con lui valgono queste regole:

1. Scrivi in italiano, frasi brevi, risultati operativi. Niente nomi di tabelle da giudicare: il debug e la scelta spettano a te.
2. Prima di fargli una domanda verifica il dato **sul database di oggi**. Mai domande basate su note vecchie.
3. Una domanda alla volta, solo se la risposta la sa soltanto lui (un fatto aziendale, una decisione).
4. Non inventare: il dato mancante non è zero. Se non lo sai, lo verifichi o dici che non è verificato.
5. Eliminazioni, pagamenti, invii e pubblicazioni: solo con il suo sì esplicito, detto in chat.
6. Tieni il codice pulito: niente codice commentato, logiche superate o pagine morte.

**Le cose fondamentali (valgono per tutto il documento; il dettaglio è nei capitoli indicati):**

1. **Il database resta quello che c'è.** Non si ricrea e non si copiano i dati altrove. Il sito lo legge e lo scrive solo con le funzioni esistenti. Le regole di calcolo stanno nel database: non si riscrivono, si usano (cap. 2, 3, 6, 9A). Se un dato nel database è sbagliato, si corregge nel database, mai nel sito.
2. **Le pagine sono relazionali.** Ogni numero, nome o riga si apre sul dato da cui nasce, e da lì si risale a documento originale, fattura, pagamento, lotto. Una pagina non ha dati suoi: legge e collega quelli del database (cap. 11).
3. **Dal lotto all'etichetta.** Se si crea un lotto da una ricetta, si stampa su foglio 80 × 290 mm con, per ogni ingrediente, nome canonico, fornitore, numero e data della fattura usata (cap. 12, «Etichetta del lotto prodotto»).
4. **Ogni parte si chiude con una prova** scritta nel capitolo (per esempio: produrre una ricetta di prova e controllare l'etichetta contro il magazzino; saldo cassa nuovo = vecchio al centesimo).

Questo documento è l'unica istruzione: non esistono altri prompt da affiancare. Se qualcosa non è scritto qui, non è deciso: si verifica sul database o si chiede al titolare.

## 1. Con cosa si costruisce il sito nuovo

| Pezzo | Scelta | Perché |
| --- | --- | --- |
| Linguaggio | **TypeScript** (controllo rigoroso dei tipi) | gli errori su nomi di colonne e funzioni escono prima della pubblicazione |
| Interfaccia | **React** | componenti riusabili: una sola tabella, una sola carta dei numeri, un solo visualizzatore di originali per tutte le pagine |
| Costruzione | **Vite** | ogni pagina è un file a parte caricato solo quando serve: l'apertura non scarica tutto il gestionale |
| Dati | client ufficiale `@supabase/supabase-js` con i **tipi generati dal database** | il codice conosce lo schema vero |
| Letture | TanStack Query | cache, ricarica e stati «in caricamento / errore / vuoto» uguali ovunque |
| Base del sito | **shadcn-admin** (`satnaing/shadcn-admin`, licenza MIT): Vite + TypeScript + componenti shadcn/ui + TanStack Router, solo come impalcatura | menu laterale, ricerca, componenti accessibili già pronti. **La grafica non si usa** (capitolo 1A) |
| Navigazione | TanStack Router (quello della base), un indirizzo per pagina e per filtro, menu scritto in un solo file (capitolo 1A) | i collegamenti del capitolo 11 sono veri indirizzi, condivisibili |
| Stile | Tailwind (richiesto dalla base) con i **colori e i caratteri del design system esistente** (crema, inchiostro, terracotta; salvia per Personale, Cucina, Menu e B&B), mappati sulle variabili della base | niente secondo design system; la grafica della base non resta |
| Prove | Vitest per la logica, Playwright per le pagine a 390, 768 e 1280 px | |

Regole del sito nuovo:

- **La logica dei dati resta nel database.** Il sito legge viste e funzioni e scrive solo attraverso le funzioni canoniche (RPC). Niente calcoli contabili nel browser, niente SQL costruito nel sito.
- Una cartella per area (ERP, HR, Lotti, Menu, B&B), un file per pagina, componenti comuni in una cartella sola.
- Nessuna chiave segreta nel codice: nel sito sta solo la chiave pubblicabile di Supabase; i permessi li decide il database (RLS e `ammesso()`).
- Ogni modifica passa da un ramo e da una pull request con i controlli verdi.

**Render**: il servizio resta lo stesso, cambiano tre impostazioni che deve fare il titolare nel pannello quando il sito nuovo è pronto: repository collegato (`ceraldicontabilita/erp`), comando di build (`npm ci && npm run build`), cartella pubblicata (`dist`). Serve anche la regola di riscrittura di tutti gli indirizzi verso `index.html`. Niente pubblicazioni tra le 07:00 e le 09:00 ora di Roma.

**Indirizzi che non possono cambiare**: le pagine esterne oggi in uso hanno link e QR già distribuiti (`albergatore.html`, `ospite.html`, `banco.html`, `portale.html`, `magazzino.html`, `carta.html`, `archivio-originali.html`). Devono continuare ad aprirsi agli stessi indirizzi, con gli stessi parametri.

**Passaggio senza fermo**: il sito attuale resta in linea finché quello nuovo non copre le stesse pagine. Si pubblica il nuovo solo dopo il collaudo del titolare.

## 1A. Struttura del gestionale: macro categorie e sotto categorie

Il sito vecchio è cresciuto per sezioni tecniche (`s1`, `s2`, … `s22`): tre sezioni si chiamano «Collaboratori e paghe», gli estratti conto sono sparsi in quattro pagine, le riconciliazioni in tre sezioni. Il titolare non trova le cose. Nel sito nuovo il menu si costruisce **per ciò che il titolare vuole fare o trovare**, non per come è fatto il codice.

### Regole della struttura

1. **13 macro categorie** nel menu laterale, in questo ordine e con questi nomi (ogni pagina qui sotto riporta il suo indirizzo vecchio). Ognuna ha una **pagina d'ingresso** con una carta per ogni sotto categoria: titolo, un numero che conta qualcosa (da fare, da controllare, ultimo dato caricato) e il pulsante per entrare.
2. **Al massimo 3 clic** da qualunque punto a qualunque pagina: macro categoria → sotto categoria → pagina.
3. **Ogni pagina ha una sola casa.** Se serve anche altrove, compare nel riquadro «Vedi anche» con un collegamento. Mai due pagine uguali in posti diversi (nel sito vecchio `PagoPA` era in due sezioni: resta solo in Fisco › Cartelle, avvisi e rateizzi).
4. **Cerca ovunque** (Ctrl+K e icona in alto): trova pagine, fornitori, fatture, estratti, movimenti, documenti. Cercare «estratto» o «Nexi» porta alla sezione Estratti conto.
5. **Pulsante «Carica» sempre visibile** in alto, su ogni pagina: apre il motore di importazione (capitolo 4).
6. **Il menu è scritto in un solo file** (`navigazione.ts`): macro categoria, sotto categoria, pagina, indirizzo, icona, chi la vede. Il menu, la pagina d'ingresso, la ricerca e i «Vedi anche» lo leggono da lì. Una pagina che non è in quel file non esiste. Una prova automatica controlla che ogni pagina del sito compaia nel file una volta sola.
7. **Nomi in parole del titolare.** Niente sigle tecniche nei titoli. Nel menu: «Estratti conto», non «Estratti_documenti»; «Da collegare», non «Banca collegamenti».
8. **Indirizzi nuovi leggibili**, nella forma `/macro/sotto/pagina` (esempio `/estratti-conto/carte`). Gli indirizzi vecchi `#/sN/…` si riscrivono da soli verso quelli nuovi (ogni pagina qui sotto riporta il suo indirizzo vecchio): link salvati, note e promemoria non si rompono.
9. **Le pagine esterne non stanno nel menu** del gestionale (albergatore, ospite, banco, portale, carta): hanno il loro indirizzo e un solo collegamento da «Menu e B&B» e da «Personale e paghe».

### Estratti conto: la sezione che il titolare cercava

Qualunque estratto sta qui, qualunque sia la fonte. Dati letti il 10/12/2026 da `estratti_documenti`:

| Fonte | Contenuto oggi | Dove nel menu |
| --- | --- | --- |
| Conti correnti | Banco BPM 5462 (27 estratti, fino al 30/11/2026), Banco BPM 5627 (10, chiuso, fino al 31/12/2023), BNL 3192 (14, fino al 31/12/2023), BNL 2380 (3, 2019) | Estratti conto › Conti correnti |
| Carte di credito | estratti carta (finale 7620 fino al 31/01/2026, finale 9998 dal 01/03/2026, carta 11005282568 chiusa nel 2022) e «estratto carta con documenti» fatto dal gestionale | Estratti conto › Carte di credito |
| PayPal | estratti PayPal e «estratto con fatture» fatto dal gestionale, fino al 30/11/2026 | Estratti conto › PayPal |
| SumUp | resoconti del giorno (dal 03/08/2026), del mese e del mese con accrediti in banca | Estratti conto › SumUp |
| POS | estratti POS storici fino al 20/11/2024 | Estratti conto › POS |

Ogni scheda (un conto, una carta, PayPal, SumUp) mostra: ultimo estratto caricato; periodo coperto senza buchi; **quadratura** (saldo iniziale + movimenti = saldo finale, e il saldo iniziale è il finale del precedente); mesi mancanti con il pulsante «Carica»; l'elenco dei movimenti. Un conto chiuso (BPM 5627, BNL) è segnato «chiuso» e non genera avvisi di estratto mancante. In cima alla sezione la pagina «Tutti gli estratti e tutti i movimenti» cerca per testo, importo e data su tutti i conti insieme. Ogni movimento si apre sull'originale (capitolo 11). Quadratura e ricerca leggono le viste che già esistono: nessun calcolo nel browser.

Le «riconciliazioni» (collegare un movimento al documento che lo spiega) non stanno qui: stanno in Riconciliazioni. Da ogni movimento senza spiegazione parte il collegamento diretto.

### Le 13 macro categorie

Per ogni pagina: titolo e indirizzo vecchio (utile come riferimento per le schede dell'appendice).

### 1. Oggi (`/oggi`)

Cosa serve adesso: da caricare, da decidere, da controllare, scadenze.

| Sotto categoria | Pagine (indirizzo nuovo) |
| --- | --- |
| Il quadro del giorno | **Cose da guardare** (vecchio `#/s1/cose-da-guardare`); **Dashboard** (vecchio `#/s1/dashboard`); **Alert** (vecchio `#/s1/alert`) |
| Scadenze | **Calendario e scadenze** (vecchio `#/s6/calendario`) |

### 2. Carica (`/carica`)

Un solo posto per far entrare documenti: file, posta, inserimento a mano.

| Sotto categoria | Pagine (indirizzo nuovo) |
| --- | --- |
| Importa documenti | **Importa** (vecchio `#/s1/importa`) |
| Inserisci a mano | **Inserisci** (vecchio `#/s1/inserisci`) |
| Posta | **Posta in arrivo** (vecchio `#/s2/posta`); **Posta da leggere** (vecchio `#/s2/posta-parole`); **Mittenti email attendibili** (vecchio `#/s10/mittenti`) |

### 3. Estratti conto (`/estratti-conto`)

Qualunque estratto, di qualunque conto o carta, in un posto solo. Ogni conto ha la sua scheda: ultimo estratto, periodo coperto, quadratura, mesi mancanti.

| Sotto categoria | Pagine (indirizzo nuovo) |
| --- | --- |
| Tutti gli estratti e tutti i movimenti | **Estratti** (vecchio `#/s3/estratti-tutti`) |
| Conti correnti (Banco BPM 5462 e 5627, BNL 3192 e 2380) | **Conti** (vecchio `#/s3/conti`) |
| Carte di credito (estratti Nexi e carte chiuse) | _pagina nuova: stessa vista degli estratti (`estratti_documenti`), filtrata per questo tipo di conto_ |
| PayPal | **PayPal** (vecchio `#/s3/paypal`) |
| SumUp (resoconti del giorno e del mese, accrediti) | _pagina nuova: stessa vista degli estratti (`estratti_documenti`), filtrata per questo tipo di conto_ |
| POS (estratti storici) | _pagina nuova: stessa vista degli estratti (`estratti_documenti`), filtrata per questo tipo di conto_ |

### 4. Acquisti e fornitori (`/acquisti`)

Tutto ciò che si compra: fatture, fornitori, prezzi, noleggi.

| Sotto categoria | Pagine (indirizzo nuovo) |
| --- | --- |
| Fatture ricevute | **Fatture** (vecchio `#/s2/fatture`); **Fatture estere** (vecchio `#/s2/estere`) |
| Fornitori | **Fornitori** (vecchio `#/s2/fornitori`) |
| Prezzi e listini | **Righe acquisti** (vecchio `#/s2/righeacquisti`); **Listini fornitori** (vecchio `#/s2/listini`); **Cataloghi fornitori** (vecchio `#/s14/cataloghi`); **Confronto prezzi** (vecchio `#/s14/comparatore`) |
| Noleggi e veicoli | **Fascicoli noleggio** (vecchio `#/s8/fascicoli-noleggio`); **Auto e conducenti** (vecchio `#/s8/auto-e-conducenti`); **Verbali dei noleggi** (vecchio `#/s8/verbali-dei-noleggi`); **Costi dei noleggi** (vecchio `#/s8/costi-dei-noleggi`) |

### 5. Vendite e incassi (`/vendite`)

Tutto ciò che si incassa: chiusure di cassa, POS, fatture emesse, banco.

| Sotto categoria | Pagine (indirizzo nuovo) |
| --- | --- |
| Chiusure e cassa | **Corrispettivi** (vecchio `#/s2/corrispettivi`); **Cassa** (vecchio `#/s3/cassa`); **Coerenza POS** (vecchio `#/s3/coerenza`) |
| Fatture emesse | **Fatture emesse** (vecchio `#/s2/emesse`) |
| Banco e pasticceria | **Banco e vendite** (vecchio `#/s14/banco`); **Cassa pasticceria** (vecchio `#/s14/cassa-pasticceria`) |

### 6. Pagamenti (`/pagamenti`)

Ciò che si deve pagare e come: scadenze, bonifici, assegni, carte personali.

| Sotto categoria | Pagine (indirizzo nuovo) |
| --- | --- |
| Da pagare | **Da pagare** (vecchio `#/s3/pagare`); **Previsione di cassa** (vecchio `#/s3/previsione`) |
| Bonifici | **Bonifici** (vecchio `#/s3/bonifici`); **Distinta bonifici** (vecchio `#/s3/distinta-bonifici`) |
| Assegni | **Assegni** (vecchio `#/s3/assegni`); **Carnet** (vecchio `#/s3/carnet`); **Registro assegni** (vecchio `#/s3/registro-assegni`) |
| Carte personali | **Carte personali** (vecchio `#/s3/cartepers`) |

### 7. Prima nota e contabilità (`/contabilita`)

I libri: prima nota, partita doppia, bilanci, mutui, soci, pacchetto per il commercialista.

| Sotto categoria | Pagine (indirizzo nuovo) |
| --- | --- |
| Prima nota | **Prima nota** (vecchio `#/s3/registrazioni`); **Verifica prima nota** (vecchio `#/s3/verificapn`) |
| Scritture e bilanci | **Partita doppia** (vecchio `#/s3/partita-doppia`); **Piano dei conti** (vecchio `#/s4/piano-dei-conti`); **Bilancio** (vecchio `#/s4/bilancio`); **Finanziaria** (vecchio `#/s4/finanziaria`); **Controllo mensile** (vecchio `#/s4/controllomese`); **Analitiche** (vecchio `#/s4/analitiche`) |
| Mutui, finanziamenti e soci | **Mutui e finanziamenti** (vecchio `#/s4/beni`); **Dividendi ai soci** (vecchio `#/s4/dividendi`) |
| Per il commercialista | **Pacchetto commercialista** (vecchio `#/s3/pacchetto`) |

### 8. Riconciliazioni (`/riconciliazioni`)

Tutte le quadrature in un posto solo: ciò che non torna e cosa manca.

| Sotto categoria | Pagine (indirizzo nuovo) |
| --- | --- |
| Banca | **Da collegare** (vecchio `#/s3/collegare`); **Riconciliazione banca** (vecchio `#/s3/riconc`); **Regole banca** (vecchio `#/s3/regole-banca`) |
| Documenti | **Riconciliazione: documenti** (vecchio `#/s3/riconc-documenti`) |
| Stipendi | **Riconciliazione: stipendi** (vecchio `#/s3/riconc-stipendi`); **Riconciliazione pagamenti** (vecchio `#/s22/riconciliazione-pagamenti`) |
| Estratti | **Verifica estratti** (vecchio `#/s22/verifica-estratti`); **Riconciliazione estratti** (vecchio `#/s22/riconciliazione-estratti`); **Prove bancarie** (vecchio `#/s22/prove-bancarie`); **Acquisizioni bancarie** (vecchio `#/s22/acquisizioni-bancarie`) |

### 9. Fisco (`/fisco`)

Tributi, cartelle, avvisi bonari, rateizzi, rottamazioni, F24, IVA, INPS, ritenute.

| Sotto categoria | Pagine (indirizzo nuovo) |
| --- | --- |
| Tributi | **Tributi** (vecchio `#/s5/tributi`) |
| Cartelle, avvisi e rateizzi | **Avvisi e cartelle** (vecchio `#/s5/avvisi`); **PagoPA** (vecchio `#/s5/pagopa`); **Atti amministrativi** (vecchio `#/s2/atti`) |
| F24 e dichiarazioni | **F24** (vecchio `#/s6/f24`); **770 e dichiarazioni** (vecchio `#/s6/770`); **IVA** (vecchio `#/s6/iva`); **INPS** (vecchio `#/s6/inps`); **Ritenute** (vecchio `#/s6/ritenute`) |

### 10. Personale e paghe (`/personale`)

Persone, presenze, paghe e controlli del personale.

| Sotto categoria | Pagine (indirizzo nuovo) |
| --- | --- |
| Persone | **Anagrafica** (vecchio `#/s11/anagrafica`); **Documenti personali** (vecchio `#/s11/documenti-personali`); **Assunzione e contratti** (vecchio `#/s11/contratti`); **Missioni** (vecchio `#/s11/missioni`) |
| Presenze | **Foglio presenze** (vecchio `#/s11/presenze`); **Turni** (vecchio `#/s11/turni`); **Ferie e permessi** (vecchio `#/s11/ferie`); **Timbrature** (vecchio `#/s11/timbrature`) |
| Paghe | **Fascicolo paghe** (vecchio `#/s12/fascicolo-paghe`); **Paghe (netti)** (vecchio `#/s12/cedolini`); **13ª e 14ª** (vecchio `#/s12/tredicesima`); **TFR** (vecchio `#/s12/tfr`); **Calcola F24** (vecchio `#/s12/calcola-f24`); **Riepilogo salari** (vecchio `#/s22/riepilogo-salari`) |
| Controlli del personale | **Pannello di controllo** (vecchio `#/s22/pannello-hr`); **Da controllare** (vecchio `#/s22/da-controllare`); **Diagnostica** (vecchio `#/s22/diagnostica-hr`); **Rapporti finanziari** (vecchio `#/s22/rapporti-finanziari`); **Consulente** (vecchio `#/s22/consulente`); **Documenti azienda** (vecchio `#/s22/documenti-azienda`); **Impostazioni** (vecchio `#/s22/impostazioni-hr`) |
| Portale dei collaboratori (indirizzo esterno) | **Portale collaboratori** (vecchio `#/s13/portale-collaboratori`) |

### 11. Cucina e magazzino (`/cucina`)

Magazzino, ricette, produzione, lotti e HACCP.

| Sotto categoria | Pagine (indirizzo nuovo) |
| --- | --- |
| Magazzino | **Fornitori e dizionario** (vecchio `#/s14/associa`); **Magazzino** (vecchio `#/s14/magazzino`); **Carico merci** (vecchio `#/s14/ricezione`); **Scorte minime** (vecchio `#/s14/scorte`); **Lavagna magazzino** (vecchio `#/s14/lavagna`); **Ordini** (vecchio `#/s14/ordini`); **Richieste da ordinare** (vecchio `#/s14/richieste`) |
| Ricette e produzione | **Ricettario** (vecchio `#/s14/ricette`); **Produzione** (vecchio `#/s14/produzione`); **Costi acquistati** (vecchio `#/s14/costiacq`) |
| Registri e controlli | **Libro allergeni** (vecchio `#/s15/allergeni`); **HACCP** (vecchio `#/s15/haccp`); **Lotti e archivio** (vecchio `#/s15/archivio`); **Smaltimenti** (vecchio `#/s15/smaltimenti`); **Etichette** (vecchio `#/s15/etichette`); **Impostazioni HACCP** (vecchio `#/s16/impostazioni-haccp`) |
| Reparti (tablet) | **Home reparti** (vecchio `#/s17/home-reparti`) |

### 12. Menu e B&B (`/menu-bb`)

Il menu del locale e le colazioni per gli alberghi.

| Sotto categoria | Pagine (indirizzo nuovo) |
| --- | --- |
| Menu | **Catalogo** (vecchio `#/s18/prodotti`); **Carta e QR** (vecchio `#/s18/carta`); **Ordini del locale** (vecchio `#/s18/ordini-locale`) |
| B&B: area del titolare | **Strutture** (vecchio `#/s19/strutture`); **Camere** (vecchio `#/s19/camere`); **Offerte** (vecchio `#/s19/offerte`); **Ordini del giorno** (vecchio `#/s19/ordini-del-giorno`); **Ricariche** (vecchio `#/s19/ricariche`); **Incassi** (vecchio `#/s19/incassi`); **Banco** (vecchio `#/s19/banco`); **Impostazioni** (vecchio `#/s19/impostazioni-bb`) |
| B&B: pagine esterne (albergatore e ospite) | **Area dell'albergatore** (vecchio `#/s20/area-albergatore`); **Pagine dell'ospite** (vecchio `#/s21/pagine-ospite`) |

### 13. Archivio e impostazioni (`/archivio`)

Cercare qualunque documento, controlli e impostazioni del sistema.

| Sotto categoria | Pagine (indirizzo nuovo) |
| --- | --- |
| Archivio | **Archivio** (vecchio `#/s2/archivio`); **Scheda protocollo** (vecchio `#/s2/protocollo`) |
| Controlli | **Controlli e consulente** (vecchio `#/s9/controlli-e-consulente`) |
| Impostazioni | **Utenti e accessi** (vecchio `#/s10/utenti`); **Collegamenti** (vecchio `#/s10/collegamenti`); **Sistema** (vecchio `#/s10/sistema`); **Da dove arrivano i dati** (vecchio `#/s10/fonti-dati`) |

### Pagine tolte dal sito vecchio

Non si ricostruiscono: `s4/previsioni` e `s7/vecchie-voci-fiscali` (segnaposto senza dati), `s14/archivio-dolce` (porta già alle ricette), `s3/pagopa` (doppione di `s5/pagopa`), il pannello «stato» e il pannello «esterno» (nessuna tabella chiamata).

### Come è fatta ogni pagina d'ingresso

- Titolo e una riga che dice a cosa serve.
- Una carta per sotto categoria: nome, **un numero** (quante cose da fare o da controllare; per gli estratti: mesi mancanti), pulsante «Apri».
- In alto a destra il pulsante «Carica» e la ricerca.
- Sotto, «Cosa è cambiato di recente» (ultimi documenti entrati in quell'area, con link all'originale).
- Nessun testo tecnico, nessuna tabella lunga: l'elenco completo sta nella pagina interna.

### Grafica

La grafica **non** è quella della base grafica scelta: il titolare non la vuole. Della base si usa solo l'impalcatura (menu laterale che si chiude su tablet, ricerca, componenti accessibili). Tutto il resto è del gestionale:

- colori e tipo di carattere del design system esistente: sfondo crema, testo inchiostro, accento terracotta; salvia per le aree Personale, Cucina e Menu e B&B;
- menu laterale **chiaro** (crema), voci grandi, una icona semplice per macro categoria, sotto categorie che si aprono sotto la voce;
- tabelle sobrie: riga alta almeno 44 px, importi allineati a destra con le migliaia, stato con parola e colore (mai solo colore);
- pulsante principale sempre terracotta, uno solo per schermata;
- tablet e telefono: il menu diventa una barra in basso con le macro categorie più usate (Oggi, Carica, Estratti conto, Pagamenti) e «Altro»;
- prima di costruire altre pagine, **un'anteprima su tre schermate** (Oggi, Estratti conto, una tabella) da far vedere al titolare: se non gli piace si cambia lì, non dopo 126 pagine.

## 1B. Cose che il sito fa oltre alle pagine (non dimenticarle)

Le pagine dell'appendice non bastano: nel sito attuale ci sono comportamenti e file che non stanno in nessuna scheda. Se non li ricostruisci, il sito nuovo funziona a metà. Ricavati dal codice (`src/js`, `public/`, `android-cassa/`) e dal database il 10/12/2026.

### Accesso e permessi

- **Accesso del titolare**: Supabase Auth con email e password. Il pulsante «Esci» chiude la sessione.
- **Password dimenticata**: il sito manda il link di recupero per email (`resetPasswordForEmail`, ritorno all'indirizzo del sito). Quando si apre un indirizzo con `type=recovery` il sito mostra la schermata «nuova password» invece del gestionale. Va rifatto uguale.
- **Chi è ammesso**: l'elenco `utenti_ammessi` (oggi 1 utente) e la funzione `ammesso()`, che confronta l'email del token. Le funzioni del database e le Edge Functions con «utente ammesso» controllano questo. Il sito non decide i permessi: li decide il database.
- **Pagine esterne con PIN, ciascuna col suo accesso**: albergatore (PIN scelto dall'albergatore, sessione di 30 minuti dall'ultimo uso), banco B&B da tablet (PIN del banco deciso dal titolare, sessione di 10 ore, 5 errori = blocco di 15 minuti), portale collaboratori (PIN personale preso dall'Anagrafica, errori in `portale_pin_errori`), magazzino da tablet (PIN dell'operatore, `magazzino_pin_errori`; la lavagna dei prodotti da prendere si vede senza accesso). Tirocini usa email e password del gestionale.

### Indirizzi diretti alle pratiche

Un link nella forma `#/s5/avvisi/396164` apre la scheda giusta ed evidenzia la riga con quel codice (codice di 5-25 lettere o cifre, solo lettura, mai scritto nell'HTML se non come testo). Le schede che lo accettano: Avvisi e cartelle, Tributi, PagoPA, F24, INPS, Verbali dei noleggi. Nel sito nuovo diventa `/fisco/cartelle-avvisi-e-rateizzi/396164` e simili; i link vecchi si riscrivono (capitolo 1A). Se il codice non esiste compare «Nessuna pratica con codice …».

### Liste lunghe: copia nel browser

Fatture, movimenti e altre liste che crescono si scaricano intere la prima volta e poi si rilegge solo la coda recente (colonna data). La copia sta nel browser (IndexedDB `impresasemplice`, magazzino `liste`), non è un dato riservato, si riscarica tutta dopo 30 giorni, e a ogni apertura si rileggono le righe segnate in `liste_modifiche` (la scrivono i trigger sulle tabelle). Il sito nuovo deve dare lo stesso effetto: apertura veloce e dati sempre aggiornati.

### Visualizzatore della fattura

La fattura si apre dall'XML originale: la Edge Function `fattura-xml` (richiede la sessione del titolare) restituisce l'XML verificato in Storage e il browser lo trasforma con il foglio di stile `FoglioStileAssoSoftware.xsl` (formato ASSO, largo circa 900 px, si apre a schermo intero con scorrimento laterale). Se l'XML non è di quel formato si mostra una tabella dei campi. Il file `.xsl` va portato nel sito nuovo.

### Pagine e file pubblici che mancavano nel capitolo 1

| File | Cosa fa | Note |
| --- | --- | --- |
| `cassa-dipendente.html` + `cassa-dipendente.js` | **Cassa pasticceria da tablet** per i dipendenti, senza gestionale intorno. Costruita con gli stessi moduli della pagina «Cassa pasticceria» (`00-antebase`, `08z-trasporto-epson`, `09b-cassa-pasticceria`) | indirizzo condiviso: non cambia |
| App Android **Cassa Ceraldi 4.4** (`android-cassa/`, `CassaCeraldi.apk` e `.zip` in `public/`) | stampa il conto **non fiscale** sulla stampante di rete Epson TM-T20III: prova in ordine ePOS sulle porte 8008 (HTTP) e 8043 (HTTPS), poi 80, 443 e 9100 (ESC/POS) e ricorda quella che funziona; «Cerca stampante» scansiona la rete wifi, oppure IP scritto a mano (il foglio si stampa tenendo premuto FEED all'accensione). Tablet e stampante nella stessa rete | **va tenuta funzionante**. La firma della 4.x è nuova: le versioni 2.0 e 3.0 vanno disinstallate. Il modulo `08z-trasporto-epson` e `09-stampa-diretta-sulla-epson…` non si riscrivono: si portano com'erano |
| `hr-tirocini.html` + `hr-tirocini.js` | **Tirocini**: crea e apre il fascicolo di un tirocinio (persona in Anagrafica, date, ente promotore, tutor), allegati e accessi | accesso con email e password del gestionale; tabelle `hr_tirocini`, `hr_tirocini_allegati`, `hr_tirocini_accessi`; link di ritorno a «Assunzione e contratti» |
| `archivio-originali.html` + `.js` + `.css` | archivio degli originali: caricamento (`fatture-carica`) e apertura dei file in Storage | pagina esterna, resta |
| `albergatore.html`, `ospite.html`, `banco.html`, `portale.html`, `magazzino.html`, `carta.html` | pagine esterne già nel capitolo 1 | `portali.css` è il loro stile comune |
| `privacy.html`, `cookie.html` | informativa e cookie della carta dei clienti: **nessuno script, font o immagine da altri siti**, solo la scelta griglia/elenco | collegate da `carta.html`; il testo è del titolare, non si riscrive |
| `sw.js` + immagini `albergatore-192.png`, `albergatore-512.png` | la pagina dell'albergatore si installa sulla schermata Home (manifest creato dalla pagina, perché l'indirizzo contiene la struttura). Service worker minimo: **nessuna cache dei dati**, credito e QR vengono sempre dal server | non aggiungere cache |
| `archivio_dolce.json`, `mappa-pagine.json` | dati statici del sito vecchio | `mappa-pagine.json` è prodotto da `strumenti/genera_mappa_gestionale.js`; il sito nuovo genera il proprio |

### Cose che nel database sono spente e restano spente

- **Pagamenti PayPal del borsellino B&B**: la Edge Function `bb-ricarica-paypal` lavora **solo in sandbox** (`api-m.sandbox.paypal.com`). Vale solo la ricarica con carta (SumUp) o con bonifico/contanti. Non collegarla alla produzione senza il sì del titolare.
- **Satispay**: esistono `satispay_chiusure_giornaliere` e `satispay_mesi`, ma il job `leggi-satispay` è spento. Non è un registro di Prima Nota.
- **Job spenti** (29 su 64): sono i vecchi giri di lettura di Drive, ordinamento di Drive, censimento, B&B in attesa. Si riaccendono solo con il sì del titolare. L'elenco è nell'Appendice C.
- **Google Drive**: la lettura passa dalle Edge Functions `drive-*` (account di servizio, sola lettura). Il sito nuovo non scrive su Drive.

### Repository vecchio: cosa contiene oltre al sito

`supabase/migrations` (storia dello schema: archivio), `supabase/functions` (sorgenti delle Edge Functions: **da copiare nel repository nuovo**, sono 46 e coincidono con quelle pubblicate), `strumenti/` (lettori in Python dei cedolini e dei bilanci, script di Google Apps Script per Drive), `tests/` (prove SQL e prove paghe), `docs/` (regole, HANDOFF e fogli di riconciliazione in Excel), `piani/` (pagine di piano in HTML, solo consultazione). Non si cancella nulla del repository vecchio.

### Documenti che porta il titolare: promemoria il 5 del mese dopo

Alcune fonti non hanno un collegamento automatico: il gestionale non può andare a prenderle, le porta il titolare. Per queste serve un **promemoria**, altrimenti il buco si scopre mesi dopo. Verificato sul database il 10/12/2026: oggi «Da caricare» (`da_caricare()` → `privato.da_caricare_interna()`) ricorda solo sei cose (estratto della banca, corrispettivi, cedolini mancanti, fatture del Cassetto mancanti, fatture estere senza pagamento, posta ferma). **Non ricorda l'estratto della carta Nexi** e le altre fonti qui sotto.

Cosa non si scarica da solo e cosa sì:

| Fonte | Come entra oggi | Serve il promemoria? |
| --- | --- | --- |
| Estratto carta **Nexi** | PDF caricato dal titolare. Il job `estratto-nexi-mensile` (il 20) **non scarica**: crea il PDF «Estratto carte Nexi con documenti» partendo dall'estratto già caricato; se non c'è scrive «nessun estratto con chiusura nel mese» e non fa niente | **sì**, il 5 del mese successivo |
| Estratto conto **Banco BPM** (e altri conti) | PDF dalla posta o caricamento diretto in Estratti | sì: esiste già la voce `estratto_banca` (rossa se i movimenti non arrivano all'ultimo giorno del mese); va estesa a ogni conto aperto |
| Resoconto mensile **SumUp** | resoconti originali per posta; le transazioni arrivano dall'API ogni ora | sì: se il resoconto del mese precedente non è arrivato |
| **PayPal** | API ogni ora; il PDF mensile lo genera il gestionale il 5 | **no** download. Serve solo un controllo: se il 6 il PDF del mese precedente non esiste, voce gialla |
| Fatture ricevute del **Cassetto fiscale** | elenco scaricato dal portale dell'Agenzia | già c'è (`fatture_cassetto_mancanti`) |
| **Cedolini** e lista buste paga dello studio | posta o caricamento | già c'è (`cedolini_mancanti`) |
| **Corrispettivi** | XML del registratore | già c'è (`corrispettivi`) |
| Estratti e quietanze del **portale della Riscossione** | scaricati dal portale | sì, con giorno deciso col titolare |
| F24 (modelli e quietanze) | studio e Entratel, per posta | già coperti dal calendario scadenze |

Regola da costruire:

1. Una tabella `promemoria_documenti` (fonte, tipo di periodo, giorno del mese in cui scatta, controllo che dice se il documento del periodo c'è). Prima si scrive nell'albero (capitolo 8).
2. `da_caricare_interna()` la legge: dal giorno indicato, se il documento del periodo precedente manca, compare una voce **rossa** in «Da caricare» e in «Oggi», con il pulsante «Carica» che apre il motore di importazione già posizionato su quel tipo.
3. Giorno di partenza: **il 5 del mese successivo** (richiesta del titolare). Ogni voce nuova si aggiunge qui, non nel codice del sito.
4. Quando il documento entra, la voce sparisce da sola. Mai promemoria per conti chiusi (BPM 5627, BNL) o carte chiuse.
5. Il sito non invia mai email o messaggi da solo: il promemoria si vede in «Oggi» e in «Da caricare».

---

## 2. Cosa esiste già e non si rifà

| Pezzo | Dove sta | Cosa farne |
| --- | --- | --- |
| Database | Supabase, progetto `qswbzkfyphpzivjogthe` | si usa così com'è. Lo schema vero si legge dal database (`information_schema`), non da un file |
| Edge Functions | pubblicate su Supabase (posta, PayPal, SumUp, caricamenti, portali) | restano in servizio. Il sorgente si legge da Supabase; se ne modifichi una, salva il sorgente in `supabase/functions/` del repository nuovo |
| Job a orario | `cron.job` nel database | restano. Un job non si cancella: si spegne con `active = false` |
| Originali | Supabase Storage, bucket privato `archivio-originali` | ogni file ha la sua impronta SHA-256. Google Drive serve solo a recuperare vecchi originali mancanti |
| Storia dello schema | repository vecchio `ceraldicontabilita/ImpresaSemplice`, cartella `supabase/migrations` | è archivio: non si riesegue nulla. Le modifiche nuove allo schema si applicano al database e si salvano in `supabase/migrations/` del repository nuovo, con il numero di versione assegnato dal database |
| Regole complete del titolare | repository vecchio, `docs/AGENT_RULES.md` | da consultare per dominio quando serve il dettaglio. Le parti che parlano del vecchio codice del sito non valgono più; valgono le regole sui dati |
| Sito vecchio | repository vecchio | serve solo come riferimento per vedere cosa fa una pagina oggi. Non si copia il codice |

Nel repository nuovo la documentazione è **questo documento** (`PROMPT.md`), più una scheda per ogni pagina costruita. Non si creano documenti di stato, audit o roadmap: i lavori aperti stanno in un solo file `LAVORI_APERTI.md`, breve, e ogni voce si riverifica sul database prima di usarla.

## 3. Principi che reggono tutto

- **Un fatto, una fonte, un solo scrittore.** Prima di creare un lettore, una tabella o una funzione si cerca quella che esiste e si corregge quella.
- **Catena dei fatti**: documento → fatto (fattura, cedolino, F24) → obbligo → pagamento → prova → riconciliazione. Sono cose diverse: una fattura non è un pagamento, una ricevuta non è un movimento di banca, un F24 predisposto non è addebitato.
- **Ogni numero ha il suo originale**, apribile dalla copia verificata in Storage.
- **Letture idempotenti**: rileggere lo stesso file non duplica (impronta SHA-256 unica in `documenti`).
- **L'IA propone, non scrive fatti contabili.**
- **Dichiarazione ≠ prova**: ciò che il titolare dichiara resta etichettato come dichiarato finché non arriva la prova.
- **Riconciliazione mai forzata**: importo al centesimo, identità coerente. Mai per solo importo. Se i candidati sono più di uno si mostra «da verificare».

## 4. Il motore di importazione dei documenti

È **uno solo**. Ogni documento entra dalla stessa porta e popola tutte le pagine collegate. Non si costruisce un secondo lettore, un secondo archivio o una seconda tabella per lo stesso dato.

**I sette passi, uguali per ogni documento**

1. **Ingresso**: caricamento dal sito, allegato di posta, connettore (PayPal, SumUp) o elenco del Cassetto fiscale.
2. **Archivio**: l'originale va in Supabase Storage (`archivio-originali`) e in `documenti` con la sua impronta SHA-256. Stessa impronta = stesso file: non si carica due volte.
3. **Riconoscimento dal contenuto**: tipo, intestatario, periodo e importi si leggono dal testo o dall'immagine. **Mai dal nome del file.**
4. **Lettura con il lettore del tipo** e scrittura nelle tabelle del dominio, una volta sola.
5. **Collegamenti automatici**: il fatto si lega al soggetto (fornitore, persona, ente), al documento e, se la prova c'è, al pagamento.
6. **Effetti a valle**: scheda fornitore, lotti e magazzino, partitari, scadenze, avvisi.
7. **Controllo**: ciò che manca o resta dubbio compare in «Cose da guardare» e «Da caricare», con la pagina dove risolverlo.

La matrice viva del motore è la tabella **`fonti_dati`** del database (pagina «Da dove arrivano i dati»): per ogni dato dice da dove arriva, da cosa si legge, quali job lo leggono, in quali tabelle va, quali pagine alimenta e come si associa. **Va letta dal database prima di toccare un flusso** e aggiornata quando un flusso cambia. Qui sotto la sintesi al 10/12/2026.

| Documento | Da dove arriva | Dove viene scritto | Pagine che alimenta | Come si collega |
| --- | --- | --- | --- | --- |
| Fattura ricevuta (XML, P7M, ZIP) | caricamento, posta | `documenti`, `soggetti`, `fatture`, `fatture_righe`, `fatture_iva`, `fatture_scadenze` | Fatture, Fornitori, Da collegare, Da pagare, Righe acquisti, IVA, Lotti e magazzino | fornitore per partita IVA; metodo di pagamento dalla scheda fornitore; pagamento cercato in banca, cassa, assegni, PayPal, carta |
| Fattura emessa (XML) | caricamento, posta | `documenti`, `fatture` (verso emessa), decisioni | Fatture emesse, Cassa | alla chiusura del registratore per numero di scontrino e matricola |
| Fattura estera (PDF) | posta | `fatture_estere`, `fatture_estere_autofatture` | Fatture estere, Pacchetto commercialista | pagamento cercato in PayPal, carta, SumUp e banca; autofattura dall'XML o dichiarata |
| Corrispettivi (XML del registratore) | caricamento, posta | `corrispettivi`, `corrispettivi_iva` | Corrispettivi, Cassa, Coerenza POS, Prima nota cassa | una chiusura = data + matricola + progressivo; contanti in cassa, elettronico contro POS |
| Estratto conto BPM e liste movimenti | caricamento, posta | `estratti`, `movimenti_banca` | Conti, Estratti, Prima nota banca, Riconciliazione, Da collegare | ogni movimento si spiega con fattura, F24, assegno, stipendio, addebito diretto, giroconto o regola |
| Estratto carta Nexi (PDF) | **caricato dal titolare** (Nexi non ha un collegamento automatico: il gestionale non può scaricarlo) | estratti e movimenti della carta | Estratti, Riconciliazione | l'addebito mensile in banca si chiude con l'estratto; le singole spese con le fatture |
| PayPal | API ogni ora, estratto mensile | `paypal_movimenti`, `paypal_estratti` | Estratti, Fatture estere, Da collegare | fattura = pagamento PayPal = addebito in banca |
| SumUp (POS e conto) | API ogni ora, resoconti | `incassi_pos_giornalieri`, `movimenti_sumup`, versamenti e bonifici | Coerenza POS, Cassa, Prima nota SumUp | incassato contro corrispettivo del giorno e accredito; uscite = bonifici a fornitori e persone o giroconti |
| Assegni | registrati dal titolare con foto | `assegni`, `assegni_carnet`, `assegni_fatture` | Registro assegni, Carnet | all'addebito in banca per numero completo; alla fattura del fornitore |
| F24, quietanze, ricevute | posta (studio), Cassetto fiscale | `f24_modelli`, `f24_modelli_righe`, `f24_unici`, `f24_deleghe`, `f24_copie`, `f24_movimenti` | F24, Tributi, Calendario, Pacchetto commercialista | quietanza = pagato; addebito in banca legato solo se uguale al saldo |
| Cartelle, avvisi, verbali, PagoPA | posta, PEC, portale Riscossione | `cartelle_righe`, `riscossione_*`, `verbali_letti`, pagamenti PagoPA | Avvisi e cartelle, PagoPA, Verbali, Tributi | per numero completo, codice avviso o IUV e importo |
| Piani di rateizzazione | lettera di accoglimento | `riscossione_rateizzi`, `riscossione_rate` | Avvisi e cartelle › Rateizzi, Calendario | ogni rata al suo pagamento, solo con il documento |
| Cedolini ed elenco buste | studio paghe (posta, caricamento) | `cedolini`, voci e ratei, `partitario_stipendi` | Cedolini, Fascicolo paghe, Foglio presenze, Portale | persona per codice fiscale; dare nel partitario |
| UNILAV e recessi | posta | `unilav_letti`, `rapporti_periodi`, eventi | Anagrafica, Portale | per codice fiscale scritto nel documento |
| Posta | Gmail (mittenti attendibili, parole chiave) | `posta_messaggi`, `posta_allegati` | Posta in arrivo, Posta da leggere | ogni tipo di allegato va al suo lettore |
| Elenco fatture del Cassetto | file dell'Agenzia delle Entrate | `cassetto_fatture_ricevute` | Da caricare, Fatture (archivio) | per partita IVA + numero + data |
| Produzioni, prelievi, consegne | tablet con PIN, banco, QR | `produzioni`, `magazzino_movimenti`, `banco_consumi` | Lotti, Magazzino, Vendite al banco, Ordini | FIFO sui lotti; chiavi delle righe di origine |

**Ingressi attivi oggi**

1. **Caricamento dal sito** (pagine Importa, Fatture, Estratti, Paghe, Archivio originali): fatture e corrispettivi in XML, P7M o ZIP; estratti conto PDF e liste movimenti dell'home banking; buste paga.
2. **Posta** (job `posta-leggi`, `posta-storage-ingressi`, `posta-parole`): gli allegati finiscono in Storage e nella coda `posta_storage_inbox`; i lettori già esistenti li leggono. Dalla posta entrano fatture estere (PDF), buste paga dello studio, F24, verbali.
3. **Connettori**: PayPal (`paypal-sync`, `leggi-paypal`, `collega-paypal`), SumUp (`sumup-sync`, `leggi-sumup`, `leggi-sumup-versamenti`); PDF mensili generati per PayPal, Nexi e SumUp.
4. **Cassetto fiscale**: l'elenco «Fatture ricevute» dell'Agenzia delle Entrate entra in `cassetto_fatture_ricevute`; `cassetto_ricevute_collega()` (ogni ora) dice per ogni fattura se è registrata, solo nello storico prezzi o mancante.
5. **Lettori del database a orario**: cedolini, F24 e quietanze, fatture estere, verbali, UNILAV, cartelle (`leggi-*`, `riconosci-documenti`).

## 5. Cosa succede quando arriva una fattura ricevuta

1. **Ingresso**: caricamento (Edge Function `fatture-carica`) o allegato di posta. L'originale va in Storage.
2. **Lettura**: funzione `carica_fattura_xml`. Controlla l'impronta: se il file è già stato letto risponde «già presente». Si registrano come fatture solo i documenti con data dal **01/01/2026**; quelli più vecchi servono allo storico dei prezzi.
3. **Scritture**, tutte dallo stesso lettore:
   - `documenti` (il file);
   - `soggetti` (il fornitore, cercato per paese e partita IVA, poi per codice fiscale; creato se manca);
   - `fatture` (testata: verso `ricevuta`, tipo documento, numero, data, totale). Vincolo di unicità su verso + soggetto + tipo + numero + data: la stessa fattura da un altro file viene scartata come doppione;
   - `fatture_righe` (righe), `fatture_iva` (riepilogo IVA), `fatture_scadenze` (scadenze e IBAN scritti nell'XML, solo informativi).
4. **Effetti automatici** (trigger):
   - su `fatture` → `fornitore_assicura`: crea o aggancia la scheda in `fornitori_anagrafica` (vedi capitolo 7);
   - su `fatture` → `banca_aggancia_automatici()`: riprova gli agganci con i movimenti di banca già presenti;
   - su `fatture_righe` → `lotti_registra_riga`: la riga entra nel ramo Lotti secondo le decisioni già prese per quel fornitore e quella descrizione (`lotti_decisioni_import`: nome nostro assegnato = entra in magazzino e nei lotti; nome vuoto = esclusa). Le descrizioni nuove diventano proposte da decidere (dizionario);
   - su quasi tutte le tabelle → `liste_modifiche`: fa aggiornare le liste aperte nel sito.
5. **Pagamento**: lo decide il **metodo scelto dal titolare nella scheda del fornitore**:
   - «cassa»: il job `cassa-da-metodo` scrive un'uscita nella Prima Nota Cassa, con esito «dichiarato»;
   - «banca»: la fattura resta aperta finché non si trova il movimento bancario che la paga;
   - «misto»: serve la decisione sulla quota; «non si paga»: esce dalla coda;
   - senza metodo: resta da decidere, nessun movimento automatico.
6. **Pagine che cambiano**: Fatture, Fornitori (scheda e volumi), Righe acquisti e prezzi, Scadenze e «da pagare», Prima Nota, Riconciliazione, IVA, Lotti e magazzino (per la merce), Cose da guardare e Da caricare (la fattura sparisce dalle mancanti del Cassetto entro un'ora).

Casi particolari:

- **Note di credito** (TD04, TD08): invertono costo, IVA e debito; non creano entrate di cassa automatiche.
- **Fatture estere**: arrivano in PDF dalla posta, tabella `fatture_estere`. Servono l'autofattura (emessa su Aruba e registrata in `fatture_estere_autofatture`; il gestionale ne controlla presenza e tempi) e il pagamento collegato da carta Nexi, PayPal o SumUp. Il 2025 è escluso dalle autofatture.
- **Fatture emesse**: tabella `fatture_emesse`, sola lettura dagli originali.
- **Copia di cortesia** in PDF di una fattura italiana: non è la fattura; vale l'XML.

## 6. Come funzionano Prima Nota Cassa e Banca (logica letta dal vecchio gestionale)

La Prima Nota è la tabella `prima_nota` (registro `cassa`, `banca`, `carta` o `sumup`; data; importo con segno; metodo; esito `riconciliato`, `dichiarato` o `da verificare`; fonte; categoria; `fattura_id` e `movimento_id` se ci sono). Le righe non si cancellano: si annullano (`annullato_il`). Scrivono in `prima_nota` solo queste funzioni: `prima_nota_inserisci` (manuale), `prima_nota_annulla_manuale`, `contabilita_aggancia` (banca), `prima_nota_da_report`, `provvisorio_conferma_cassa`, `rimborso_carte_personali_registra`, `fatture_cassa_da_metodo`. Nessun'altra.

### 6.1 Prima nota cassa: il libro cassa non è una tabella
Il libro cassa è la **vista `prima_nota_cassa_libro`** (dal 2026). Unisce tre fonti e non copia nulla in `prima_nota`:
1. **Entrate** = i contanti di ogni giorno dei corrispettivi, calcolati dalla funzione `contanti_effettivi(c)`: contanti dell'XML meno annulli e resi (lordi IVA) quando i conti tornano. **Le entrate non sono righe di prima nota.** Se si scrivessero anche lì, si conterebbero due volte.
2. **Uscite** = righe di `prima_nota` con `registro='cassa'` non annullate: fatture pagate in contanti, rimborsi di carte personali, spese a mano.
3. **Versamenti in banca** = movimenti di `movimenti_banca` del conto BPM 5462 con descrizione tipo «versamento contanti». Contano come uscita di cassa. **A mano non si inseriscono mai** (`prima_nota_inserisci` rifiuta le parole «versament», «corrispettiv», e in cassa rifiuta bonifico, SEPA, SDD, RID, POS, Nexi, F24, commissioni: sono cose di banca).

**Saldo** = riporto di inizio anno (`cassa_riporti`, uno per anno, non annullato) + somma cumulata delle tre fonti. **Il saldo è vuoto (non calcolabile) se esistono incassi in contanti (`incassi_operativi`) non ancora «riscontrati»**: meglio nessun numero che un numero sbagliato. La vista `cassa_saldo_giornaliero` dà per giorno: contanti incassati, movimenti di cassa, versato in banca, saldo.

**Fatture pagate in cassa, in automatico**: la funzione `fatture_cassa_da_metodo()` (job ogni 10 minuti) guarda le fatture ricevute con metodo del fornitore «cassa», stato `cassa_da_verificare`, create dopo `impostazioni.cassa_automatica_dal`. Per ognuna scrive in `prima_nota` una uscita `registro='cassa'`, metodo contanti, esito `dichiarato`, fonte «metodo del fornitore (anagrafica)», categoria Fatture. **Salta** la fattura se c'è un assegno attivo o una decisione in `provvisori_decisioni`. Il titolare può confermare a mano con `provvisorio_conferma_cassa(fattura, data, importo, motivo)`: rifiuta se non resta nulla da pagare, se il fornitore è «banca» o «non si paga», se la data è prima della fattura o del 2026, se l'importo supera il residuo; se la data non è oggi vuole un motivo.

**Pagina**: una tabella per giorno con entrate, uscite, versato, saldo; ogni riga si apre sul documento (corrispettivo, fattura, estratto). In alto: saldo, e il messaggio «saldo non calcolabile» con l'elenco degli incassi contanti da riscontrare.

### 6.2 Prima nota banca
- I movimenti arrivano **solo dagli estratti** (`estratti`, `movimenti_banca`). Le liste dell'home banking valgono come estratto.
- Una riga `registro='banca'` nasce quando un movimento è **legato a una fattura**: la funzione `contabilita_aggancia()` copia ogni collegamento attivo di `banca_collegamenti` (fattura dal 2026, movimento dal 2026, importo presente) in `prima_nota` con importo negativo, metodo dedotto dalla descrizione (assegno, SDD, carta, bonifico), esito `riconciliato`, fonte «collegamento bancario automatico». Non duplica se la coppia fattura–movimento c'è già.
- `prima_nota_da_report()` applica il rapporto «Fatture ricevute 2026» caricato dal titolare (12/11/2026): per ogni riga cerca la fattura per numero + data + totale (o netto da pagare); se non la trova o ne trova più d'una scrive in `prima_nota_scarti` («fattura non ancora letta», «fattura ambigua», «metodo di pagamento non indicato») e non inventa nulla.
- La banca non è una copia dell'estratto: le voci senza significato contabile restano in lista «da classificare». Fa fede il saldo dell'estratto ufficiale: si mostrano saldo del gestionale, saldo dell'estratto e differenza.
- Altri conti: SumUp (`movimenti_sumup`), PayPal (`paypal_movimenti`), carte (`carte_movimenti`).

**Manuale contro automatico**: una riga scritta a mano è una dichiarazione. Quando arriva il dato automatico con importo, direzione e data coincidenti, quest'ultimo la sostituisce e restano autore e data. Se i candidati sono più d'uno non si sovrascrive: si propone. **Giroconti** tra conti dell'azienda: un solo movimento collegato, né costo né ricavo.

**Prova di accettazione**: per un mese a scelta, saldo del nuovo = saldo del vecchio al centesimo, giorno per giorno.

## 7. Come si popola la scheda del fornitore

1. Il fornitore nasce come **soggetto** (`soggetti`) alla prima fattura letta: identità = partita IVA valida, poi codice fiscale. Stesso nome con partita IVA diversa = soggetti diversi, mai uniti.
2. Il trigger sulla fattura chiama `fornitore_assicura`, che crea o aggancia l'unica anagrafica: **`fornitori_anagrafica`** (chiave = partita IVA, o codice fiscale, o nome normalizzato; origine «fattura» o «storico»). Una scheda esistente si aggiorna, non si ricrea.
3. Il titolare sceglie nella scheda il **metodo di pagamento** (cassa, banca, misto, non si paga). Il cambio vale per le fatture nuove. È la scelta che guida il punto 5 del capitolo sulle fatture.
4. Il resto della scheda **si calcola dal vivo**, non si salva: fatture e volumi per anno, da pagare, pagamenti e prove collegate, prezzi, note, contatti letti dagli XML, regole di magazzino (`lotti_fornitori`: quel fornitore porta merce da lotti oppure no).

## 8. Gli alberi: l'albero delle relazioni dei dati

Il database tiene un registro di sé stesso, e lo fa rispettare.

- `albero_tabelle`: ogni tabella con il suo **ramo** e il suo **ruolo**. I rami oggi sono 14: Fatture, Fornitori, Banca e pagamenti, Prima nota e cassa, Corrispettivi, Fisco e tributi, Personale, Documenti e Drive, Posta, Magazzino ricette e laboratorio, Menu e vendita, B&B, Veicoli e noleggi, Sistema. I ruoli: anagrafica, dati, legame, regole, copia di prova o storico, sistema.
- `albero_relazioni`: ogni colonna che punta a un'altra tabella, con la sua protezione: chiave esterna (la maggioranza), «per testo: da sistemare», «in collegamenti», «id esterno: non è un legame» (Drive, PayPal, SumUp, Gmail), «copia di prova o storico».
- Trigger `albero_blocca_ddl`: **rifiuta** una tabella nuova non scritta prima in `albero_tabelle`, una colonna `*_id` nuova non scritta in `albero_relazioni`, una chiave esterna non dichiarata.
- `albero_controllo()`: elenca ciò che è fuori dall'albero. Le righe «errore» devono essere zero: il 10/12/2026 `albero_controllo()` non dà nessuna riga. Nell'albero restano 3 voci senza tabella vera in `public` (`mappa_pagine`, `mappa_pagine_oggetti`, `tributi_elenco_stati` che è una vista): da pulire con la prima modifica allo schema, non toccare a mano. `albero_elenco` è la vista da leggere.
- `collegamenti` + `collegamenti_ammessi`: i legami tra documenti e fatti passano solo da coppie previste (fattura→documento, movimento→documento, movimento→fattura, prima_nota→fattura, prima_nota→movimento, prima_nota→documento, f24→documento, f24→f24, documento→f24, documento→documento, documento→fattura, fascicolo_credito→f24, fascicolo_credito→documento, avviso→ravvedimento) e solo con id che esistono.

L'unico modo per aggiungere una tabella: 1) riga in `albero_tabelle`; 2) ogni `*_id` in `albero_relazioni`; 3) creazione della tabella con la chiave esterna; 4) `select * from albero_controllo() where gravita = 'errore'` deve dare zero righe. Vietato legare per nome o partita IVA in una tabella nuova.

Le viste `mappa_*` del database dicono quali viste e funzioni usano una tabella. Non si tocca un oggetto del database senza sapere chi lo usa.

## 9. Le riconciliazioni

Tutte usano lo stesso ordine di ricerca: identificativo univoco (numero assegno, CRO/TRN, IUV, id PayPal, protocollo F24, numero cartella) → importo al centesimo → data (scarto di 3-4 giorni lavorativi) → soggetto → causale.

| Riconciliazione | Cosa lega | Dove |
| --- | --- | --- |
| Fatture ↔ banca | movimento bancario e fattura pagata, anche a quote | `banca_collegamenti` (un trigger controlla che le quote non superino movimento e fattura), funzione `banca_aggancia_automatici()` |
| Fatture ↔ cassa | fattura con metodo «cassa» e uscita di Prima Nota Cassa | `prima_nota`, job `cassa-da-metodo` |
| PayPal | movimento PayPal, fattura (spesso estera) e addebito in banca | job `collega-paypal`, `paypal_movimenti` |
| SumUp | movimenti e versamenti del conto SumUp, fatture estere, stipendi pagati da SumUp | `movimenti_sumup` |
| Carte | righe dell'estratto Nexi, fatture estere, addebito mensile in banca | `carte_movimenti` |
| Incassi | chiusura del registratore, POS, accredito in banca | `incassi_riscontri`, job `incassi-pos`; se la chiusura o l'accredito cambiano il riscontro si annulla da solo |
| Assegni | assegno emesso, fattura, addebito in banca con numero completo | `assegni`, `assegni_fatture`, job `assegni-esatti` |
| F24 e tributi | delega, quietanza del Cassetto, addebito in banca | job `f24-collega-banca`, `leggi-f24`; la quietanza F24 vale «pagato» anche senza addebito trovato |
| Cartelle e rate | cartella, piano di rate, pagamenti, estratto del portale della Riscossione | vista `cartelle_stato`, `riscossione_rate`, `riscossione_portale_documenti` |
| Stipendi | cedolino (dare) e bonifici o contanti (avere), per persona | `partitario_stipendi`; il cedolino entra da solo (trigger `partitario_da_cedolino`); più righe possono stare sullo stesso bonifico cumulativo, la somma non può superarlo |
| Noleggi e verbali | fatture e pagamenti per targa, multe e conducenti | `noleggi_pagamenti`, viste `noleggi_*` |
| Cassetto fiscale | elenco dell'Agenzia e fatture registrate | `cassetto_fatture_ricevute`, job `cassetto-ricevute-collega` |
| Carte personali | spese aziendali pagate con carta personale e rimborsi | job `carte-personali-rimborsi` |

Livelli di certezza di un pagamento: previsto, predisposto, documentato, trovato in banca, riconciliato, parzialmente riconciliato, da verificare.


## 9A. Le sei logiche che il vecchio fa e il nuovo deve rifare (lette dal codice, 10/12/2026)

### 9A.1 Assegni
**Stati** (`assegni.stato_ciclo`): `compilato`, `documento_mancante`, `in_attesa_banca`, `da_verificare`, `pagato_riconciliato`. Finali: `annullato`, `stornato`, `respinto`, `sostituito`, `archiviato`, `scaduto`.
**Funzioni** (le uniche che scrivono): `assegni_carnet_crea`, `assegni_carnet_stato`, `assegni_carnet_foto`, `assegni_genera_carnet`, `assegno_emetti` (importo positivo al centesimo, beneficiario obbligatorio; lo stato dipende da movimento in banca, foto del fronte, data di emissione), `assegno_associa_fattura(assegno, fattura, quota)` (stesso fornitore; fattura non già pagata né coperta da altri assegni; quote ≤ importo dell'assegno e ≤ residuo della fattura), `assegno_dissocia_fattura`, `assegno_conferma_riconciliazione(assegno, movimento)` (movimento negativo, non già legato a un altro assegno → `pagato_riconciliato`), `assegno_annulla`, `assegno_rettifica`, `assegno_sostituisci`, `assegno_storna`, `assegno_foto`.
**Cosa vuol dire «cerca in banca»**: il sito non si collega alla banca. Guarda le righe dell'estratto che il titolare ha già caricato (`movimenti_banca`) e cerca quelle che nella descrizione hanno un numero di assegno. Se l'estratto non è caricato, non trova nulla: per questo vale il promemoria del 5.
**Job `assegni-esatti`** (ogni 15 minuti, `assegni_aggancia_esatti()`) lavora sulla vista `assegni_banca` (righe d'estratto con numero assegno, visto una volta, non ancora collegato, dal 2026) in due passaggi:
1. assegno **compilato dal titolare** con fatture le cui quote sommano all'importo della banca → crea il collegamento in `banca_collegamenti` con esito `automatico`;
2. assegno **visto solo in banca** → si collega da solo **solo se** esiste UNA fattura ricevuta (non nota di credito, dal 2025, importo `netto_da_pagare`/`totale` uguale al centesimo, data entro 150 giorni prima, fornitore non «non si paga», nessun conflitto con `report_fatture_2026` né con collegamenti annullati) e un solo candidato per movimento.
Altrimenti resta «da riconciliare» nelle pagine Assegni e Registro assegni, e decide il titolare. Il sito non registra mai un assegno al posto del titolare.

### 9A.2 Coerenza POS (pagina `#/s3/coerenza`)
Vista `coerenza_pos_giornaliera`: per ogni giorno confronta `corrispettivi.pagato_elettronico` (dall'XML del registratore) con il **POS totale = Numia + SumUp + Nexi + PagoBancomat** (da `pos_registri_giorni` e `incassi_pos_storici`). Esiti: `quadra` (uguali al centesimo), `da_verificare`, `senza_corrispettivo` (XML assente, non è errore), `chiusa_col_giorno_dopo` (XML a 0 ma POS>0 e chiusura positiva nei 2 giorni dopo: il POS si somma al giorno della chiusura), `fonte_bancaria_mancante` (giorno oltre l'ultimo movimento bancario letto). Seconda tabella `pos_crediti_sumup`: vendite lorde, accrediti riscontrati sul conto SumUp tramite codice transazione e PID del versamento (`sumup_versamenti` contro `movimenti_sumup`), commissioni dai versamenti, credito aperto; stato `accreditato`/`parziale`/`da_verificare`, atteso il giorno dopo. Ogni giorno si apre su corrispettivo, righe POS e movimenti.

### 9A.3 Come entrano i dati dei POS
- **SumUp = API**: Edge Function `sumup-sync` (job ogni ora al minuto 41) scarica transazioni (`sumup_transazioni`) e versamenti (`sumup_versamenti`); `leggi_sumup` e `leggi_sumup_versamenti` (ogni 15 minuti) li elaborano; `ricalcola_incassi_pos()` (job `incassi-pos`, minuto 50 di ogni ora) scrive `incassi_pos_giornalieri` (circuito SUMUP: pagamenti riusciti meno rimborsi). I resoconti originali arrivano anche per posta; il PDF mensile lo genera il gestionale il 5.
- **Numia: nessuna API.** Le righe dell'estratto BPM con descrizione «NUMIA - (AMEX|INTER|BNCMT|PGBNT) … DEL gg/mm/aa» diventano incassi del giorno indicato. Fermo al 04/09/2026.
- **Nexi / PagoBancomat: nessuna API.** Righe dell'estratto BPM «NEXI (EX-CAR… DEL …» e «PAGOBANCOMAT DEL …» → `incassi_pos_storici`.
- **PayPal = API** (`paypal-sync`, ogni ora al minuto 11). **Satispay**: tabelle presenti, job spento: resta spento.
- Quindi l'unica «API POS» è SumUp (e PayPal). Per Numia e Nexi conta che il titolare carichi l'estratto BPM (promemoria il 5, cap. 4).

### 9A.4 Fatture emesse: già nel corrispettivo o in più?
Vista `fatture_emesse_corrispettivo`: dal testo della causale della fattura emessa (non nota di credito) estrae numero dello scontrino (formato `NNNN-NNN`, parole «scontrino», «documento commerciale», «corrispettivo»), data e matricola del registratore, e cerca il corrispettivo per progressivo e matricola. Esiti: `nel_corrispettivo` («già nel corrispettivo»), `in_piu` («in più del corrispettivo»: totale del giorno = corrispettivo + fattura), `da_decidere`, `da_verificare` («scontrino non trovato»). Le «autofatture per omaggi» sono escluse. **Decide il titolare** con `fattura_emessa_decidi(fattura, esito = nel_corrispettivo | in_piu | riproponi, nota, corrispettivo)` → `fatture_emesse_decisioni`; bottoni «È già nel corrispettivo» e «È in più del corrispettivo» nella pagina Cassa. `fattura_emessa_corrispettivi(id, nei)` imposta `fatture_emesse.nei_corrispettivi`. Mai decidere da soli quando lo scontrino non si trova.

### 9A.5 Fatture estere dalla posta
- `leggi_fatture_estere(500)` (job ogni 15 minuti) prende da `documenti` (tipo `da_classificare`, esito `conservato`) i testi che nelle prime 900 lettere contengono invoice/fattura/rechnung/facture/factura/faktura e contengono `04523831214` o «ceraldi»; `analizza_fattura_estera(testo, nome)` estrae fornitore, id IVA, numero, data, totale, valuta, imponibile, paese e se è UE o extra-UE, servizi, reverse charge; scarta (`fatture_estere_scartate`) rappresentanti fiscali in Italia, stampe XML, rendiconti, estratti, ricevute, ordini; scarta anche le fatture senza data o anteriori al 01/01/2026; i doppi (stesso numero + id IVA o fornitore) vanno in «Da eliminare - Fatture estere doppie».
- `avvisi_fatture_estere()` (job 05:25) apre gli avvisi `fattura_estera_integrazione` (per il commercialista), `fattura_estera_pagamento` (per il titolare: manca il pagamento tra banca, PayPal, carta, SumUp) e `fattura_estera_autofattura` (da emettere dal 7° giorno prima della scadenza) e li chiude da soli quando risolti.
- Pagina `#/…/fatture-estere`: l'autofattura (TD17 servizi, TD18 beni UE, TD19 beni con IVA estera) **si emette su Aruba, fuori dal gestionale**; qui si **registra** con `fattura_estera_registra_autofattura` (numero, data documento, data invio SdI). Stati: `da emettere`, `scaduta: da emettere`, `emessa nei termini`, `emessa in ritardo`, `non dovuta`; `fattura_estera_togli_autofattura`; vista `fatture_estere_autofattura_controllo`; ravvedimento proposto (`fatture_estere_ravvedimento_proposto`).
- **NUOVO, richiesto dal titolare (oggi il vecchio non lo fa):** quando dalla posta arriva una fattura estera, la scheda deve **proporre «Crea autofattura su Aruba»** con tipo (TD17/TD18/TD19) scelto dal paese e da servizi o beni, cedente, id IVA, numero e data del documento originale, imponibile, aliquota 22 %, valuta e cambio, già compilati e il PDF originale accanto. Il gestionale **non invia nulla da solo**: prepara i dati (copiabili o scaricabili) e il titolare li usa su Aruba. Poi l'utente registra numero e data di invio e lo stato passa a `emessa nei termini`. Il collegamento diretto ad Aruba si decide con il titolare; fino ad allora vale «prepara e copia».

### 9A.6 Cosa il vecchio non fa e il nuovo non deve fingere
Nexi, Numia e cedolini non si scaricano da soli: arrivano dal titolare. `leggi-cedolini` riconosce solo PDF già in archivio. Nessun pagamento, nessuna email inviati dal gestionale.

## 10. Fisco: tributi, quietanze, F24, cartelle, avvisi bonari, rateizzi, rottamazioni

**Principi**

- Modello F24, righe tributo, quietanza e movimento bancario sono **quattro cose distinte**, ognuna con la sua prova.
- Una previsione non è un debito certo. L'assenza di un documento non è un omesso pagamento: vuol dire «prova non presente in archivio».
- Nessun collegamento per solo importo, data o nome del file. Importi al centesimo, nessuna tolleranza.
- Le pagine fiscali di tributi e cartelle **leggono soltanto**: non scrivono pagamenti e non inviano niente agli enti.
- Copie e versioni sostituite si contano una volta sola.

**Quietanza**

- La quietanza è la prova: con la sola quietanza il tributo è **PAGATO**. Non servono il modello né l'addebito in banca, e non nasce nessun promemoria «banca da trovare». Vale per Erario, INPS, regioni, comuni e IMU.
- Il modello F24 da solo non chiude il debito. Un addebito in banca senza quietanza resta «da verificare».
- Quietanza parziale: il residuo resta aperto. Una quietanza prova la propria quota, non chiude altri atti o rate.
- Le trascrizioni dei versamenti scaricate dal portale INPS valgono come prova ufficiale del versamento.

**F24 e banca**

- Gerarchia: movimento bancario → modello F24 → righe → codici tributo. Il movimento non si collega mai a un singolo codice.
- Livelli: CERTO (scrive il riscontro da solo), PROBABILE e PARZIALE (serve il titolare), NESSUN MATCH, MOVIMENTO ORFANO.
- Compensazioni: debiti meno crediti = saldo; solo il saldo si confronta con l'addebito. Saldo zero = compensazione totale, nessun addebito atteso.
- Più versioni dello stesso modello non si sommano: prevale quella che dichiara di sostituire l'altra; negli altri casi decide il titolare («questo modello è superato», con motivo).
- Il saldo dell'F24 non è un costo: chiude posizioni verso gli enti.
- Un solo registro dei codici tributo. Un codice sconosciuto blocca la contabilizzazione; non si deduce per somiglianza.
- Se manca il dovuto di un tributo quietanzato, il modello si cerca prima nella posta dei mittenti attendibili (commercialista, studio paghe).

**Cartelle esattoriali**

- La cartella è una posizione strutturata: ente, numero completo, data, importo originario, sanzioni, interessi, spese, tributi contenuti, scadenze, stato, piano.
- **All'arrivo di una cartella** si controlla prima il tributo a cui si riferisce: era stato pagato (quietanza), pagato in ritardo, o con ravvedimento? La cartella può chiedere importi già versati.
- Si collega solo per numero completo. La data di notifica non si inventa dal PDF.
- La cartella originale e l'estratto del portale della Riscossione sono due prove distinte. Stato in `cartelle_stato`: per le cartelle chiuse vale la ricevuta o l'estratto del portale con residuo zero.

**Rateizzazioni**

- Struttura: **cartella → piano → rate**. Il totale non diventa un'unica uscita.
- Le rate nascono solo dalla lettera di accoglimento con il piano. Senza piano si chiede il documento, indicando la cartella. L'istanza prova solo la domanda.
- Ogni rata ha numero, importo, scadenza, identificativo di pagamento, stato, ricevuta, movimento. Si chiude solo con il suo documento (movimento di banca, F24 o ricevuta RAV/pagoPA). Non basta un'uscita dello stesso importo.
- Rata condivisa tra più cartelle: il riparto viene dal piano originale e torna al centesimo.
- Le date di scadenza non sono date di pagamento. La dichiarazione del titolare resta una nota distinta dalla prova.

**Rottamazioni**

- È un piano di definizione agevolata. Si conserva il debito originario e si crea la catena: posizioni originarie → definizione → piano → rate.
- Domanda, accoglimento e perfezionamento sono fatti diversi. Nessuna decadenza dedotta da una differenza di importo.
- Sgravio, sospensione, ricorso e autotutela sono fatti distinti dal pagamento.

**Avvisi bonari**

- Posizione autonoma, collegata alla dichiarazione o al periodo di origine: comunicazione, anno, imposte, sanzioni, interessi, scadenza, F24 collegati.
- Catena: avviso → rate → F24 → codici tributo → banca. Si collega per contribuente, codice atto e importi.
- Se rateizzato: un debito, un piano di N rate.
- Il pagamento si chiama «avviso bonario», non ravvedimento. Solo la quota di imposta concorre al mese IVA di origine.

**Ravvedimento**

- Non è un semplice pagamento: il sistema sa quale obbligo originario regolarizza. Catena: obbligo → ravvedimento → F24 → righe → pagamento.
- Imposta, sanzione e interessi restano separati. La parola «ravvedimento» si usa solo se compare nel documento.

**Calendario e stati**

- Stati di una scadenza: PREVISTA, CALCOLATA, DOCUMENTATA, PAGAMENTO PREDISPOSTO, PAGATA, RICONCILIATA.
- Esiste l'elenco dei tributi attesi ogni mese: si precompila dai documenti e poi si attende la quietanza.
- Se la quietanza non arriva alla scadenza, **prima di segnalare** si verifica se il tributo è finito in un avviso bonario, in una cartella, in uno sgravio o in una compensazione, e si mostra dove si trova.
- Scaduto senza quietanza e senza importo noto = «da verificare». Rosso solo quando l'importo è noto.
- Nella vista unica dei tributi il clic sul tributo pagato apre la quietanza.

## 11. Ogni dato si apre: collegamenti obbligatori tra pagine

Regola del titolare (10/12/2026), vale **per ogni pagina, senza eccezioni**:

- Ogni cifra, riga di riepilogo, carta o etichetta di stato si può toccare e apre l'elenco dei documenti che la compongono: stessa cifra, stessi documenti.
- Da ogni elenco si arriva al singolo fatto, e dal fatto all'**originale**.
- Ogni stato ha una frase in italiano semplice che dice cosa significa e, se serve un'azione, un pulsante che porta alla pagina dove farla.
- Il filtro passa da una pagina all'altra e in cima c'è sempre «Mostra tutte».
- Le spiegazioni del titolare si salvano nel gestionale e la pagina le mostra: non deve ripeterle.
- **Un numero senza collegamento è un difetto da correggere.**

Percorsi che devono funzionare in entrambe le direzioni:

| Parti da | Un tocco apre | E da lì |
| --- | --- | --- |
| Addebito mensile della carta Nexi in banca | l'estratto della carta con tutte le sue spese | ogni spesa → la fattura (anche estera) che paga → l'originale |
| Addebito PayPal in banca | i movimenti PayPal di quell'addebito | la fattura pagata → l'originale |
| Movimento bancario qualsiasi | ciò che lo spiega: fattura, F24, assegno, stipendio, addebito diretto, giroconto | il documento e la prova |
| Bonifico cumulativo | tutte le fatture o le persone pagate, con le quote | ogni fattura, ogni partitario |
| Assegno | fornitore, fatture pagate, foto | l'addebito in banca |
| Fattura | originale, fornitore, righe, pagamento e prova, scadenze | le righe → nome nostro → lotti di magazzino |
| Fornitore | tutte le sue fatture, volumi per anno, da pagare, pagamenti, prezzi | ogni fattura |
| Riga di Prima Nota | la fattura o il movimento che la origina e la prova | l'originale |
| Chiusura del registratore | dettaglio IVA, POS del giorno, fatture emesse del giorno | l'accredito in banca |
| Tributo pagato | la quietanza (se più d'una, si sceglie) | l'F24, le righe, l'addebito in banca |
| F24 | righe e codici tributo, quietanza, addebito | l'originale |
| Cartella | tributi contenuti, piano, rate, pagamenti, estratto del portale | ogni rata → il suo pagamento |
| Avviso bonario | dichiarazione o periodo di origine, rate, F24 | le quietanze |
| Cedolino | la persona, il partitario, i bonifici | l'originale del cedolino |
| Persona | rapporto di lavoro, cedolini, partitario, presenze, documenti | ogni documento |
| Lotto di produzione | ricetta, ingredienti scaricati, lotti dei fornitori usati | la fattura di acquisto di ogni ingrediente |
| Prodotto del Menu | ricetta, allergeni con la fonte, prezzi | la scheda tecnica o la ricetta |
| Buono o QR del B&B | struttura, camera, movimento del borsellino | la consegna al banco |
| Numero in Dashboard o in «Cose da guardare» | l'elenco esatto che lo compone | la pagina dove agire |

Prima di chiudere un lavoro su una pagina si verifica che ogni numero mostrato rispetti questa regola.

## 12. Lotti: magazzino, ricette, produzione e HACCP

Lotti è il modulo del laboratorio. Sta **a valle** delle fatture: la fattura resta un fatto contabile, Lotti ne legge le righe. Un guasto di Lotti non blocca mai la contabilità. Le persone, i PIN e i permessi vengono da HR.

**Dalla riga di fattura al magazzino**

Tutto questo parte da solo all'arrivo della fattura XML: non serve un secondo caricamento per i lotti.

1. Ogni riga di fattura (`fatture_righe`) passa da un solo passo che decide il suo **nome nostro** (`nomi_nostri`): è il nome dell'ingrediente come lo chiama l'azienda («Farina 00», «Aroma croissant»), diverso dalla descrizione in fattura e dal nome commerciale.
2. La decisione sta nel **Dizionario** (`lotti_dizionario`, decisioni per fornitore in `lotti_decisioni_import`): descrizione pulita → nome nostro, oppure esclusione. Il codice «LOTTO 256» scritto in fattura non fa parte del nome: diventa il lotto del fornitore.
3. Un nome scritto dal titolare è certo. Le descrizioni nuove diventano proposte (`dizionario_proposte`): sopra il 90% di somiglianza conferma il programma con avviso, sotto decide il titolare. **Mai un nome per somiglianza** quando è dubbio.
4. Entrano in magazzino solo le righe alimentari di fornitori non esclusi (`lotti_fornitori`; l'esclusione dal magazzino si decide nella scheda del fornitore). Spese, buste, cancelleria e servizi restano solo in contabilità.
5. Ogni riga ammessa genera un **lotto** di magazzino (`magazzino_lotti`): numero fattura + data + fornitore, oppure il lotto scritto in fattura. La confezione si legge dalla descrizione con un solo lettore («X6» = 6 pezzi, «CT 2X5KG» = 10 kg).

**Scarico e FIFO**

- Un solo motore di scarico. Consuma prima il lotto con la fattura più vecchia tra tutti i fornitori dello stesso nome nostro.
- Scarica solo acquisti recenti: un mese per uova, latte e latticini, tre mesi per gli altri alimenti.
- Quantità sempre positiva; mai giacenza sotto zero; se la quantità supera la giacenza dà errore e non fa scarichi parziali nascosti.
- Ogni scarico, storno e restituzione lascia un movimento (`magazzino_movimenti`) con lotto, quantità, unità, operatore, data e origine. I conteggi fisici stanno in `magazzino_conteggi`.
- Acqua e ghiaccio non sono a magazzino.

**Ricette e produzione**

- Una sola scheda ricetta (`ricette`, `ricette_ingredienti`): Ricetta, Produci, Archivio produzioni, Origini e lotti, Registro. L'ingrediente si lega al nome nostro, non a una fattura.
- Solo l'amministratore crea e modifica le ricette; i collaboratori le consultano e producono.
- «Produci» registra una **produzione** (`produzioni`): crea il lotto del prodotto finito (`lotti`), scarica gli ingredienti con il FIFO e ne conserva le origini (`produzioni_origini`). Aprire una pagina non registra nulla; il doppio invio è bloccato.
- Destinazioni: al banco, riserve, produzione standard. Le etichette (`etichette_stampe`) si stampano solo per produzioni registrate.
- Ogni modifica agli ingredienti ricalcola gli allergeni e li rimette da confermare.
- Il food cost usa lo stesso motore dello scarico (nome nostro, FIFO, confezione).
- Prodotti comprati già pronti non hanno ricetta: si assegnano al fornitore. Ingredienti e allergeni vengono dalla scheda tecnica originale (`schede_tecniche`); un dato non scritto resta mancante, non vuol dire «nessun allergene».

**Etichetta del lotto prodotto (obbligatoria)**

- Dalla ricetta il titolare crea un lotto con «Produci» e deve poterlo **stampare su foglio da 80 × 290 mm** (rotolo termico, larghezza 80 mm, lunghezza fissa 290 mm, impostata come formato di pagina della stampa).
- Sull'etichetta, oltre a nome del prodotto, lotto, data di produzione, scadenza e allergeni, c'è **una riga per ogni ingrediente**: **nome canonico** (`nome_nostro`), **fornitore**, **numero e data della fattura** da cui è stato scaricato, e il lotto del fornitore se c'è. Questi dati sono già in `produzioni_origini` (`nome_nostro`, `fornitore`, `fattura`, `data_fattura`, `lotto_fornitore`): l'etichetta li legge da lì, non li riscrive.
- Se un ingrediente è stato scaricato da più fatture, si stampa una riga per fattura. Se un'origine manca, la riga dice «origine non registrata»: mai un dato inventato.
- Stampa e ristampa si registrano in `etichette_stampe` (funzione `etichetta_registra`). Il testo deve entrare nei 290 mm: se gli ingredienti sono molti si riduce il carattere fino a un minimo leggibile, poi si va a seconda etichetta, mai testo tagliato.
- Prova di accettazione: produrre una ricetta di prova, stampare l'etichetta e controllare riga per riga che fornitore e numero fattura coincidano con il magazzino.

**HACCP**

- Quattordici registri (temperature, sanificazione, abbattimento, cottura, mantenimento caldo, scongelamento, olio di frittura, ricezione merci, pulizie, infestanti, manutenzioni, smaltimenti, checklist di apertura e chiusura, reclami): `haccp_registri`, `haccp_punti`, `haccp_registrazioni`, anomalie in `haccp_anomalie`.
- Mai valori finti: la misura la inserisce una persona, la firma viene dall'identità autenticata. Rettifiche e archiviazioni conservano valore precedente, autore e motivo.
- Le scadenze dei prodotti seguono le durate decise dal titolare (in frigorifero al massimo 15 giorni di giacenza; in congelatore tetto di 3 mesi).

**Tablet e reparti**

- L'operatore entra dal tablet con il proprio PIN e vede solo le card della sua mansione. I controlli valgono anche sul server.
- «Richiedi merce» è una sola finestra per tutti i reparti: la richiesta non muove giacenze e non crea ordini da sola. La Lavagna (rifornimento dalla scorta) e il Carrello ordini (`ordini_carrello`, acquisto da valutare) sono destinazioni distinte.

## 13. Menu

- Menu, Lotti, B&B e Cassa usano lo **stesso prodotto** (`prodotti`): codice `PRD-000123` assegnato dal database, nome, allergeni, due prezzi (banco e tavolo), categoria.
- Un solo punto di gestione per prodotto: ciò che si produce si gestisce da Lotti (da lì si decide «Mostra nel Menu»); ciò che non si produce (bibite, caffè) si gestisce dalla sezione Menu.
- Visibilità decisa dal titolare: sempre, a orari, esaurito, di stagione, o un'intera categoria nascosta. «Esaurito oggi» è una scelta commerciale, non la giacenza.
- Gli allergeni si propongono dagli ingredienti e dalle schede tecniche e li conferma il titolare prima di pubblicare. Un prodotto con ricetta non verificata resta fuori dal Menu pubblico.
- La descrizione commerciale è distinta dagli ingredienti tecnici.
- Gli ordini (`menu_ordini`, `menu_ordini_righe`) e le consegne al banco scaricano i lotti finiti: `banco_consumi` e `banco_consumo_lotti` legano ogni consumo alla sua origine (ordine del Menu, asporto B&B o buono) e al lotto prodotto.

## 14. B&B: colazioni per gli alberghi

- Tre ruoli: titolare (dal gestionale), albergatore (pagina propria con PIN), ospite (link pubblico del buono, senza account).

**Chi fa cosa, passo per passo**

1. **Il titolare crea l'albergo** (pagina B&B › Strutture, funzioni `bb_struttura_crea` e `bb_struttura_crea_anagrafica`, tabella `bb_strutture`). Nasce un link d'invito (`bb_inviti`) da mandare per WhatsApp o posta.
2. **L'albergatore apre il link e sceglie da solo il suo PIN**: il titolare non lo vede mai. Da quel momento entra nella sua pagina (`albergatore.html`), con sessione di 30 minuti.
3. **Il titolare decide i menu** (pagina Offerte, `bb_offerte_prodotti`): per ogni importo, quali prodotti e quali bevande si possono combinare, ai prezzi banco del Menu. Entrano solo prodotti segnati per i B&B con prezzo deciso.
4. **L'albergatore ricarica da solo il borsellino**: con carta (pagamento SumUp) o con bonifico; esistono anche la ricarica PayPal e quella manuale del titolare. Il credito entra quando il pagamento è riconosciuto; il titolare controlla nella pagina Ricariche quelle in attesa, non riconosciute o con importo diverso.
5. **L'albergatore crea i QR per i suoi ospiti**: scrive lui il nome della camera (testo libero), sceglie quanti ospiti e quanti giorni (al massimo 60 QR per volta), l'importo del menu e la combinazione prodotto più bevanda tra quelle previste. Motore unico `bb_alb_ospite_emetti`: tutto o niente. Se il credito non basta non crea nessun QR e mostra «Mancano X € · Ricarica»; dopo la ricarica riprende la stessa richiesta.
6. Le **camere** registrate dal titolare (pagina Camere, `bb_camere`) sono solo suggerimenti per l'albergatore; una camera non si cancella, si disattiva. Oggi la tabella è vuota: i nomi li scrivono gli albergatori quando creano i QR.
7. **L'ospite** mostra il QR al banco; **il banco** lo legge e in quel momento il credito si scala.
- **Borsellino** dell'albergatore (`bb_borsellino`, `bb_movimenti_wallet`): il saldo è la somma dei movimenti confermati. Ricariche (`bb_ricariche`: carta, PayPal, bonifico, manuale) e rimborsi (`bb_rimborsi`) sono idempotenti. I rimborsi li decide il titolare, caso per caso.
- **Offerte**: menu da 4, 5, 6, 7 e 12 euro, ognuno con i suoi prodotti scelgibili (`bb_offerte_prodotti`). Il titolare abilita l'offerta struttura per struttura.
- **QR ospite** (`bb_voucher`): un buono, una colazione. Il credito si scala quando il banco legge il QR, non all'emissione. Nessuna scadenza. L'albergatore può annullare un QR non usato.
- **QR asporto** (`bb_asporto`, `bb_asporto_righe`): all'ordine l'importo è impegnato sul borsellino; si addebita alla consegna, sulla quantità consegnata davvero. Annullabile fino a un'ora prima del ritiro. Consegna parziale: la differenza torna subito nel borsellino con notifica (`bb_notifiche`). Ordine non ritirato: il QR scade alle 20:00 e l'importo si addebita.
- I consumi si contano solo nel registro dei buoni: acquistate, consumate, residue. Bar e albergatore leggono gli stessi numeri.
- Il banco legge i QR dalla sua pagina con accesso proprio (`bb_banco_accesso`, `bb_banco_sessioni`). La consegna scarica i prodotti con lo stesso motore di Lotti.
- Nessuna prenotazione, nessun calendario di produzione, nessuna fattura emessa in automatico.

## 15. HR: persone, rapporti, cedolini, paghe, presenze

- **Una sola anagrafica** delle persone: `dipendenti` (stati `attivo`, `cessato`). Cedolini, bonifici, prove e documenti risalgono sempre a lei. Un cognome o un importo uguale non prova l'identità: serve codice fiscale o nome e cognome completi. Casi incerti restano da verificare; mai fusioni automatiche.
- **Rapporti di lavoro**: un solo lettore delle comunicazioni UNILAV e dei moduli di recesso (`unilav_documenti`, `rapporto_eventi`, `rapporti_lavoro`, `rapporti_periodi`). Il collaboratore si abbina solo dal codice fiscale scritto nel documento. Assunzione apre un periodo, proroga sposta la fine, dimissioni lo chiudono. La cronologia decide in quali mesi un cedolino è dovuto.
- **Cedolini** (`cedolini`): un solo motore di lettura. Il netto si legge solo dalla cella del netto; dato illeggibile = vuoto, mai zero. Arrivano dallo studio per posta o caricamento.
- **Perimetro contabile**: da dicembre 2022 solo Ceraldi Vincenzo e Ceraldi Valerio (mensile e tredicesima); dal 01/01/2023 tutti i dipendenti in forza. Dal 2023 la tredicesima è dentro il cedolino di dicembre. I mesi senza cedolino dichiarati dal titolare stanno in `cedolini_non_dovuti`.
- **Partitario dare/avere** (`partitario_stipendi`): il cedolino entra da solo come «dare» (trigger `partitario_da_cedolino`); bonifici e contanti sono l'«avere». Il dato principale è il saldo progressivo per persona. I cedolini non si associano ai singoli bonifici: il partitario mostra tutti i bonifici intestati alla persona, per data bancaria. Più righe possono stare sullo stesso bonifico cumulativo; la somma non può superarlo.
- **Acconti**: l'acconto versato e il recupero in busta sono due fatti distinti. Il recupero si legge solo da una voce esplicita del cedolino.
- **Natura di un pagamento** (stipendio, acconto, TFR, rimborso): si legge dal documento o la dichiara il titolare, mai da una regola.
- **Presenze** (`presenze`, `presenze_codici`, `presenze_consulente`): griglia con due righe per collaboratore, ore lavorate e altre voci. Ore salvate in minuti («4,40» nei fogli dello studio = 4 ore e 40). Una sola legenda dei codici.
- **Tirocini** (`hr_tirocini`, allegati e accessi) e **portale collaboratori** (pagina esterna con PIN: buste, presenze, schede di lavoro).
- Lotti legge da HR persone, PIN, mansioni e permessi; non ha una sua anagrafica.

## 16. Decisioni del titolare da rispettare sempre

- I preventivi sono fuori dalle priorità.
- Gli assegni li registra solo il titolare; il sito non ne inventa e non ne collega al posto suo.
- Rate di riscossione: nessun pagamento inventato; dichiarazione, scadenza e prova restano distinte.
- Duplicati: si elimina solo la copia identica byte per byte, dopo aver verificato che il primario è integro. Nel database la manutenzione ordinaria evita `DROP`, `DELETE`, `TRUNCATE`.
- Supabase Storage è il deposito; nessuna azione su Google Drive oltre al recupero.
- Nessuna comunicazione e nessun pagamento partono dal gestionale senza ordine del titolare.

## 17. Come devi lavorare, passo per passo

1. Leggi tutto questo documento. Poi guarda il database vero: questo testo è una guida, i nomi vanno verificati prima di usarli.
2. Prima tappa: lo scheletro (accesso, menu delle cinque aree, componenti comuni, tipi generati dal database) e una pagina completa di prova. Poi le pagine nell'ordine: Cose da guardare e Da caricare, Importa, Fatture, Fornitori, Estratti e Prima Nota, Riconciliazione, Tributi e cartelle, Personale, Lotti, Menu, B&B.
3. Ogni pagina si costruisce intera, si prova su dati veri e si consegna con una pull request. Niente pagine a metà.
4. Riporta al titolare il risultato in poche righe, in parole sue. Chiedi il sì solo per unire, eliminare, pagare, inviare.
5. Aggiorna `LAVORI_APERTI.md` quando un lavoro si chiude o ne nasce uno.

**Ogni pagina, sempre:**

1. una scheda scritta prima del codice: scopo, chi la usa, dati letti e scritti, passi (parti dall'appendice);
2. i dati letti da viste o funzioni del database, mai calcolati nel browser;
3. le scritture solo attraverso la funzione canonica del dominio, con conferma per importi, eliminazioni e invii;
4. ogni numero, riga e stato collegato al suo elenco, al fatto e all'originale (capitolo 11);
5. gli stati spiegati in italiano semplice, con il pulsante che porta dove si agisce;
6. i tre casi distinti: in caricamento, errore di lettura, zero vero;
7. prima a 390 px, poi 768 e 1280; tocchi di almeno 44 px; tabelle a card impilate fino a 1024 px; pulsanti sempre visibili;
8. la riga in `fonti_dati` se introduce o cambia una fonte, e le righe nell'albero se introduce una tabella o un legame;
9. il posto nel menu: la pagina è in `navigazione.ts` una sola volta, nella macro categoria e sotto categoria del capitolo 1A, con il suo «Vedi anche»;
10. prove automatiche e controlli verdi.

---

## Appendice: tutte le pagine del gestionale

Sono le pagine del sito attuale, da ricostruire. Sono raggruppate come nel sito vecchio; **il posto che hanno nel menu nuovo è quello del capitolo 1A**. Per ognuna: scopo, chi la usa, passi, tabelle e viste lette, tabelle scritte, funzioni del database chiamate e in quali altre pagine compare ciò che scrive. L'indirizzo tra parentesi è quello del sito attuale, utile come riferimento. Elenco ricostruito dal codice e dalle schede il 10/12/2026.

### Pagine iniziali

- **Cose da guardare** (`#/s1/cose-da-guardare`): Dire ogni mattina cosa serve al titolare: cosa caricare, cosa decidere, cosa controllare.
  - Chi la usa: Titolare.
  - Passi: 1) Apri «Da caricare»: ogni voce rossa dice cosa caricare (estratto conto, corrispettivi XML dal … al …, buste paga) e porta alla pagina giusta. 2) Carica il dato richiesto: la voce sparisce quando il dato c'è. 3) Apri «Serve a te»: prima le voci rosse (da fare), poi le gialle (da controllare). 4) Controlla «Tributi: la cifra torna?» e l'avanzamento delle verifiche.
  - Legge: `controllo_giornaliero_avanzamento()`, `cose_da_guardare()`, `da_caricare()`.
  - Funzioni: `controllo_giornaliero_avanzamento`, `cose_da_guardare`, `da_caricare`.
- **Dashboard** (`#/s1/dashboard`): Riepilogo dell'attività: ogni numero rimanda alla pagina che lo produce.
  - Chi la usa: Titolare.
  - Passi: 1) Guarda i numeri: fatture ricevute, chiusure di cassa, prima nota per registro, stato dei pagamenti. 2) Tocca una carta o una riga: si apre l'elenco dei documenti che la compongono (Fatture, Corrispettivi, Prima nota). 3) Per gli stati «Bonifico da collegare», «Metodo misto da decidere», «Fornitore senza metodo», «Cassa da verificare» usa «Collega i pagamenti».
  - Funzioni: `dashboard_riepilogo`.
- **Alert** (`#/s1/alert`): Mostrare ciò che richiede un controllo o un intervento, leggendo dal database senza cambiare nulla.
  - Chi la usa: Titolare.
  - Passi: 1) Apri le voci dell'elenco. 2) Vai alla pagina indicata e risolvi lì: da qui non si modifica nulla.
  - Legge: `documenti_alert_lettura`.
  - Funzioni: `alert_riepilogo`.
- **Inserisci** (`#/s1/inserisci`): Registrare a mano un'entrata o un'uscita, alla data del fatto, dal 01/01/2026 in poi.
  - Chi la usa: Titolare.
  - Passi: 1) Scegli il registro: Prima Nota Cassa, Prima Nota Banca, Mastercard, SumUp o Carte. 2) Scegli Entrata o Uscita, scrivi data (gg/mm/aaaa), importo, metodo, categoria e descrizione. 3) Premi «Salva». 4) Se hai sbagliato, premi «Annulla»: la riga non si cancella, resta annullata con la data.
  - Legge: `prima_nota`.
  - Funzioni: `prima_nota_annulla_manuale`, `prima_nota_inserisci`.
- **Importa** (`#/s1/importa`): Caricare fatture e corrispettivi in XML, P7M o ZIP e registrarli.
  - Chi la usa: Titolare.
  - Passi: 1) Scegli i file (XML, P7M o ZIP) e premi «Importa file». 2) Leggi l'esito: Già presenti, Registrati, Scartati. 3) Se compaiono «Decidi i prodotti» o «Classifica fornitori», aprili e decidi. 4) I doppioni si scartano da soli; non si importano due volte.
  - Legge: `corrispettivi`, `fatture`, `lotti_riepilogo_import()`.
  - Scrive: `corrispettivi`, `fatture`, `soggetti`.
  - Ciò che scrive compare in: Carico merci, Carte personali, Cassa, Conti, Corrispettivi, Da pagare.

### Fatture e documenti

- **Fatture** (`#/s2/fatture`): Elenco delle fatture ricevute con fornitore, importo, stato di pagamento e originale.
  - Chi la usa: Titolare, commercialista.
  - Passi: 1) Filtra per anno, fornitore o stato. 2) Apri la fattura: l'originale XML è in Storage. 3) Da qui vai al pagamento collegato o a «Da pagare» se è aperta. 4) Arrivando dalla Dashboard con uno stato di pagamento, l'elenco mostra solo quelle fatture 2026 con la spiegazione; «Mostra tutte le fatture» toglie il filtro. 5) «Archivio storico»: fatture ricevute 2019-2025 in sola lettura (anno e mese a scelta). Non sono da pagare, non si riconciliano e non vanno in prima nota; si aprono con righe, originale XML e volume d'affari del fornitore.
  - Legge: `corrispettivi_iva`, `fatture`, `fatture_archivio`, `fatture_iva`, `fatture_righe`, `fornitori_volume_anni`, `liste_modifiche`, `posta_allegati`, `posta_messaggi`, `prezzi_acquisto_storico`, `soggetti`.
  - Scrive: `posta_messaggi`.
  - Funzioni: `f24_collega_banca_manuale`, `f24_movimenti_candidati`, `f24_scollega_banca`, `fattura_emessa_decidi`, `riscossione_rata_candidati`.
  - Ciò che scrive compare in: Posta da leggere.
- **Fatture estere** (`#/s2/estere`): Fatture di fornitori esteri arrivate per posta, con autofattura TD17/TD18 e pagamento.
  - Chi la usa: Titolare.
  - Passi: 1) Controlla che il pagamento sia stato fatto con carta o PayPal aziendale, non con carta personale. 2) Il 2025 è escluso dalle autofatture. 3) Prepara la bozza di autofattura solo dopo il controllo del pagamento. 4) Collega il pagamento dall'estratto della carta, di PayPal o di SumUp.
  - Legge: `fatture_estere`, `fatture_estere_autofattura_controllo`, `fatture_estere_autofatture`, `fatture_estere_ravvedimento_proposto`, `paypal_elenco`.
  - Scrive: `fatture_estere`.
  - Funzioni: `fattura_estera_autofattura_non_dovuta`, `fattura_estera_registra_autofattura`, `fattura_estera_togli_autofattura`.
- **Fatture emesse** (`#/s2/emesse`): Elenco delle fatture elettroniche emesse dalla società, lette dai file originali (sola lettura).
  - Chi la usa: Titolare.
  - Passi: 1) Cerca la fattura. 2) Apri l'originale per controllare il dato.
  - Legge: `fatture_emesse`, `fatture_emesse_autofatture`.
  - Funzioni: `fattura_emessa_corrispettivi`.
- **Righe acquisti** (`#/s2/righeacquisti`): Andamento prezzi: cosa è stato comprato, da chi, quando e a che prezzo (2019-2026).
  - Chi la usa: Titolare.
  - Passi: 1) Cerca per prodotto, fornitore o anno. 2) Tocca una riga: grafico e tabella del prezzo nel tempo, con variazione, minimo e massimo. 3) Se il prodotto ha un nome nostro, il confronto è tra tutti i fornitori.
  - Legge: `prezzi_acquisto_righe`.
- **Corrispettivi** (`#/s2/corrispettivi`): Chiusure giornaliere del registratore, lette dagli XML dei corrispettivi.
  - Chi la usa: Titolare.
  - Passi: 1) Se «Da caricare» segnala giorni mancanti, scarica gli XML dal portale Fatture e Corrispettivi per quel periodo. 2) Carica gli XML: ogni giorno entra una sola volta. 3) Un giorno di chiusura del locale resta senza corrispettivo: non si stima mai.
  - Legge: `corrispettivi`.
  - Scrive: `corrispettivi`.
  - Ciò che scrive compare in: Fornitori, Importa.
- **Fornitori** (`#/s2/fornitori`): Anagrafica dei fornitori con metodo di pagamento e regole di magazzino e lotti.
  - Chi la usa: Titolare.
  - Passi: 1) Fornitore nuovo: scegli «cassa o banca». 2) Se vende alimenti: scegli «entra in magazzino» e «entra nei lotti». 3) Spese, buste, cancelleria e spese varie non entrano mai nei lotti. 4) Nella scheda del fornitore: volume d'affari per anno; tocca un anno per l'andamento dei prezzi.
  - Legge: `corrispettivi`, `fatture_da_pagare`, `fatture_elenco`, `fatture_estere_autofattura_controllo`, `fornitori_scheda`, `fornitori_volume_anni`, `incassi_date_storico`, `incassi_operativi`, `incassi_riscontri`, `lotti_fornitori`, `movimenti_banca`, `note_record`, `preventivi_pagamenti`, `soggetti`.
  - Scrive: `lotti_fornitori`, `soggetti`.
  - Funzioni: `carta_addebito_dettaglio`, `fornitore_esclusioni_salva`, `fornitore_salva`, `incasso_collega`, `incasso_menu_data`, `incasso_scollega`, `nota_record_aggiungi`, `nota_record_elimina`.
  - Ciò che scrive compare in: Fornitori e dizionario.
- **Listini fornitori** (`#/s2/listini`): Confrontare i prezzi indicativi dei listini dei fornitori (IVA esclusa). Non sono prezzi pagati: il prezzo pagato è quello della fattura.
  - Chi la usa: Titolare.
  - Passi: 1) Filtra per fornitore, categoria o nome nostro. 2) Scegli «Collegamenti da confermare» per i prodotti da collegare al nome nostro. 3) Attiva «Confronta i fornitori» per vedere solo i prodotti presenti in più listini. 4) Conferma i prezzi con i listini originali prima di usarli.
  - Legge: `listini_elenco`, `nomi_nostri`.
  - Funzioni: `listino_collega`.
- **Archivio** (`#/s2/archivio`): Trovare qualunque documento conservato. Il tipo è quello letto dentro il file, non dal titolo.
  - Chi la usa: Titolare.
  - Passi: 1) Cerca nel nome del file o nel testo letto dai PDF (almeno 4 lettere, al massimo 300 risultati). 2) Apri l'originale. 3) Una cella vuota vuol dire che il dato non c'è.
  - Legge: `archivio_anni`, `archivio_elenco`, `archivio_tipi`, `cataloghi_fornitori_articoli`, `veicoli_conducenti`, `veicoli_conducenti_elenco`.
  - Funzioni: `archivio_cerca_testo`, `conducente_annulla`, `conducente_assegna`, `conducente_chiudi`.
- **Atti amministrativi** (`#/s2/atti`): Seguire gli atti amministrativi aperti e chiusi.
  - Chi la usa: Titolare.
  - Passi: 1) Filtra per stato («Da seguire» o «Chiusi») e per tipo. 2) Apri l'atto e segui la pratica.
  - Legge: `avvisi`.
- **Scheda protocollo** (`#/s2/protocollo`): Vedere il percorso di un singolo documento: da dove arriva, come è stato letto, dove è archiviato e a cosa è collegato (sola lettura).
  - Chi la usa: Titolare.
  - Passi: 1) Cerca il documento per nome. 2) Leggi il percorso e i collegamenti (verbali, cartelle, rate, F24, fascicoli dei tributi, prima nota, posta). 3) Usa «Da verificare» per i documenti con collegamenti incerti.
  - Legge: `avvisi`, `collegamenti_bidirezionali`, `documenti`, `documenti_collegati`, `documenti_originali_storage`, `documenti_posizioni`, `documenti_riferimenti`, `documenti_testo`, `prima_nota_prove`.
- **Posta in arrivo** (`#/s2/posta`): Mostrare i mittenti da cui arrivano documenti importanti. La posta si legge solo da questi mittenti, in sola lettura.
  - Chi la usa: Titolare.
  - Passi: 1) Controlla l'elenco dei mittenti. 2) Premi «Leggi la posta adesso» se non vuoi aspettare la lettura automatica (ogni 5 minuti).
  - Legge: `mittenti_attendibili`.
- **Posta da leggere** (`#/s2/posta-parole`): Leggere i messaggi di qualunque mittente che contengono una parola chiave (tirocinio, F24, verbale, cartella, disdetta…).
  - Chi la usa: Titolare.
  - Passi: 1) Apri i messaggi trovati: nessun messaggio viene spostato o cancellato. 2) Gli allegati vanno in «00 DA LEGGERE» e il sistema li giudica dal contenuto: «da elaborare» o «da cestinare». 3) Niente si cancella da solo.
  - Legge: `impostazioni_leggibili`, `posta_allegati`, `posta_allegati_conteggi`, `posta_da_leggere`, `posta_messaggi`, `posta_mittenti_scartati`, `posta_regole`.
  - Scrive: `posta_messaggi`, `posta_mittenti_scartati`, `posta_regole`.
  - Ciò che scrive compare in: Fatture.

### Cassa, banca e pagamenti

- **Prima nota** (`#/s3/registrazioni`): Prima nota di cassa e banca: ogni fatto alla sua data.
  - Chi la usa: Titolare, commercialista.
  - Passi: 1) Scegli cassa o banca e il mese. 2) Controlla le registrazioni automatiche: la data è quella del fatto. 3) Le differenze di cassa o banca si spiegano, non si cancellano.
  - Legge: `prima_nota`, `prima_nota_scarti`.
  - Scrive: `prima_nota`.
  - Ciò che scrive compare in: Inserisci, Verifica prima nota.
- **Verifica prima nota** (`#/s3/verificapn`): Controllare la prima nota dal 2026: possibili doppioni e registrazioni senza fattura né movimento bancario (sola lettura).
  - Chi la usa: Titolare.
  - Passi: 1) Apri i possibili doppioni e confronta le righe. 2) Apri le registrazioni senza fattura né banca e cerca il documento che le spiega. 3) Correggi nella Prima nota, non da qui.
  - Legge: `prima_nota`.
- **Conti** (`#/s3/conti`): Elenco dei conti e degli estratti caricati, con controllo dei saldi.
  - Chi la usa: Titolare.
  - Passi: 1) Un estratto entra solo se saldo iniziale più movimenti fa il saldo finale, al centesimo. 2) Se compare «Salto di saldo», manca un estratto o qualcosa non torna: cerca l'estratto mancante e caricalo.
  - Legge: `conti_riepilogo`, `estratti_elenco`, `fatture`, `fatture_iva`, `fatture_righe`, `movimenti_banca`.
  - Edge Functions: `fattura-xml`.
- **Da collegare** (`#/s3/collegare`): Collegare i movimenti di banca ai documenti che li spiegano.
  - Chi la usa: Titolare.
  - Passi: 1) Apri un movimento senza spiegazione. 2) Guarda i candidati: importo al centesimo, fornitore e data compatibile. 3) Conferma solo se il candidato è uno; con più candidati scegli tu. 4) Se non c'è nessun documento, manca un documento: si chiede, non si inventa.
  - Legge: `banca_collegamenti`, `banca_proposte_collegamento`, `documenti_candidati()`, `fatture_da_collegare_dettaglio`, `fatture_pagamento_controllo`, `movimenti_banca`.
  - Scrive: `banca_collegamenti`.
  - Funzioni: `banca_collega`, `banca_collega_paypal`, `fornitore_salva`.
  - Ciò che scrive compare in: Da pagare.
- **Riconciliazione banca** (`#/s3/riconc`): Mostrare i movimenti di banca dal 2026 senza spiegazione, per tipo. Avvisa quanti movimenti restano senza motivo da oltre 30 e 90 giorni e da quando (idea del ritardo di riconciliazione di Dolibarr). Controlla la quadratura di ogni estratto (saldo iniziale + movimenti = saldo finale, e il saldo iniziale è il finale del precedente).
  - Chi la usa: Titolare.
  - Passi: 1) Scegli il tipo di movimento. 2) Apri il movimento e collegalo al documento in «Da collegare».
  - Legge: `banca_movimenti_spiegati`, `banca_verifiche_elenco`, `estratti_quadratura`.
- **Cassa** (`#/s3/cassa`): Vedere la cassa del mese dagli XML del registratore: venduto, chiusure, contanti e POS.
  - Chi la usa: Titolare.
  - Passi: 1) Scegli il mese. 2) Controlla le chiusure segnate «venduto oltre i pagamenti» o «pagamenti oltre il venduto»: confrontale con lo scontrino di chiusura cartaceo. 3) «Torna con annulli e resi» vuol dire che la differenza è esattamente l'importo annullato o reso, IVA compresa.
  - Legge: `cassa_riporti`, `cassa_saldo_giornaliero`, `corrispettivi_giorni_senza`, `corrispettivi_iva`, `corrispettivi_mesi`, `fatture`, `fatture_emesse_corrispettivo`, `fatture_iva`, `fatture_righe`.
  - Funzioni: `cassa_riporto_imposta`, `fattura_emessa_corrispettivi`, `fattura_emessa_decidi`.
  - Edge Functions: `fattura-xml`.
- **Coerenza POS** (`#/s3/coerenza`): Confrontare per mese l'elettronico degli XML con i POS e il credito verso SumUp.
  - Chi la usa: Titolare.
  - Passi: 1) Apri i giorni «da verificare»: il confronto usa l'elettronico complessivo dell'XML. 2) Ogni scarto al centesimo richiede la verifica dell'originale. 3) Per SumUp, il codice della transazione collega la vendita al payout (riferimento PID e importo complessivo).
  - Legge: `coerenza_pos_giornaliera`, `pos_crediti_sumup`, `pos_registri_giorni`.
- **Assegni** (`#/s3/assegni`): Gestire gli assegni passati in banca dal 2026 e quelli da compilare.
  - Chi la usa: Titolare.
  - Passi: 1) Guarda «Assegni da riconciliare» e collegali alla fattura che pagano. 2) Controlla «Compilati, non ancora in banca» e i numeri che mancano nella serie. 3) Crea un nuovo carnet o registra un singolo assegno. 4) Un assegno annullato non compare tra i numeri mancanti.
  - Legge: `assegni_banca`, `assegni_non_transitati`, `assegni_numeri_mancanti`, `assegni_prove_storiche`, `banca_proposte_collegamento`, `fornitori_anagrafica`, `report_fatture_2026`.
  - Funzioni: `assegno_compila`, `assegno_conferma`, `banca_scollega`.
- **Carnet** (`#/s3/carnet`): Elenco dei carnet di assegni dei conti dell'azienda.
  - Chi la usa: Titolare.
  - Passi: 1) Apri il carnet. 2) Ricorda: un assegno compilato o fotografato prova l'emissione, non l'addebito; la banca è l'unica prova. 3) I numeri non si cancellano e non si riusano.
  - Legge: `assegni_carnet_riepilogo`, `assegni_registro`, `assegni_salti`, `assegni_serie_rilevate`, `conti`.
  - Funzioni: `assegni_carnet_crea`, `assegni_carnet_foto`, `assegni_carnet_stato`.
- **Registro assegni** (`#/s3/registro-assegni`): Registro di tutti gli assegni, dal modulo libero a quello riconciliato in banca.
  - Chi la usa: Titolare.
  - Passi: 1) Cerca l'assegno. 2) «Rilevato da banca» vuol dire che c'è solo l'addebito: foto, beneficiario e fattura vanno recuperati, non sono inventati.
  - Legge: `assegni`, `assegni_banca`, `assegni_candidati_banca`, `assegni_carnet_riepilogo`, `assegni_da_confermare`, `assegni_fatture`, `assegni_prima_nota_provvisoria`, `assegni_registro`, `assegni_riconciliazioni`, `assegni_storico`, `conti`, `f24_elenco`, `fatture`, `riscossione_rate_stato`.
  - Funzioni: `assegni_genera_carnet`, `assegno_annulla`, `assegno_associa_fattura`, `assegno_compila`, `assegno_conferma_riconciliazione`, `assegno_dissocia_fattura`, `assegno_emetti`, `assegno_foto`, `assegno_rettifica`, `assegno_sostituisci` ….
- **Da pagare** (`#/s3/pagare`): Fatture aperte da pagare, con scadenza e metodo.
  - Chi la usa: Titolare.
  - Passi: 1) Ordina per scadenza. 2) Paga in banca o in cassa: il pagamento si collega quando entra nell'estratto. 3) La fattura si chiude solo con il pagamento riscontrato.
  - Legge: `banca_collegamenti`, `fatture`, `fatture_da_pagare`.
- **Previsione di cassa** (`#/s3/previsione`): Previsione di cassa: le uscite note (fatture da pagare, rate dei mutui, tributi) ordinate per scadenza, con il saldo che resterebbe partendo dal saldo dell'ultimo estratto di banca (modificabile).
  - Chi la usa: Titolare.
  - Passi: 1) Scrivi il saldo del conto di oggi. 2) Leggi le uscite per scadenza e il saldo dopo ciascuna. 3) Tocca una riga per aprire la fattura, il mutuo o i tributi.
  - Legge: `calendario_scadenze`, `estratti_quadratura`, `fatture_scadenze`, `previsione_cassa`.
- **Partita doppia** (`#/s3/partita-doppia`): Partita doppia: piano dei conti, scritture dare/avere generate dalle fatture ricevute e dai pagamenti (prima nota e banca) dal 2026, bilancio di verifica e confronto dei debiti verso fornitori con «Da pagare».
  - Chi la usa: Titolare.
  - Passi: 1) Guarda i conti e i totali dare/avere. 2) Tocca un conto per vedere le scritture che lo compongono. 3) Tocca una scrittura per aprire la fattura. 4) Tocca «Differenze con Da pagare» per vedere dove il gestionale e le scritture non coincidono.
  - Legge: `bilancio_verifica`, `partita_doppia_debiti`, `scritture_righe_elenco`, `scritture_squadrate`.
  - Scrive: `scritture_genera`.
  - Funzioni: `scritture_genera`.
- **Carte personali** (`#/s3/cartepers`): Gestire le fatture pagate da una persona con la propria carta, che la società deve rimborsare.
  - Chi la usa: Titolare.
  - Passi: 1) Controlla i pagamenti da rimborsare. 2) Il rimborso è un'uscita della Prima nota cassa «rimborso carte personali»: il sistema la aggancia da solo ogni 15 minuti. 3) Spesa pagata dalla società per un socio: se non è chiaro, chiedi al titolare se è prestito personale.
  - Legge: `carte_personali_elenco`, `carte_personali_riepilogo`, `carte_personali_rimborsi_cassa`, `fatture`.
  - Funzioni: `carta_personale_registra`, `carte_personali_abbina_rimborsi`, `rimborso_carte_personali_registra`.
- **Estratti** (`#/s3/estratti-tutti`): Estratti conto di banca, carte, PayPal e SumUp, dal più recente al più vecchio.
  - Chi la usa: Titolare.
  - Passi: 1) Carica l'estratto conto bancario (Saldo e movimenti C/C, PDF) quando «Da caricare» lo chiede. 2) Controlla che il mese sia coperto fino all'ultimo giorno. 3) Apri un movimento: il collegamento porta alla riga evidenziata.
  - Legge: `documenti_originali_storage`, `estratti`, `estratti_documenti`, `estratti_elenco`, `movimenti_banca`.
  - Scrive: `movimenti_banca`.
  - Funzioni: `paypal_estratto_documento`.
  - Ciò che scrive compare in: Conti, Da collegare, Fornitori.
- **Pacchetto commercialista** (`#/s3/pacchetto`): Preparare il pacchetto mensile per il commercialista.
  - Chi la usa: Titolare.
  - Passi: 1) Scegli il mese. 2) Il pacchetto contiene estratti, Prima nota cassa, assegni con fatture, bonifici emessi, fatture estere, ritenute da pagare e F24 pagati. 3) Scarica ogni elenco in Excel (CSV) o «Scarica tutto» in un file ZIP. 4) Il sistema non spedisce nulla: l'invio lo fai tu.
- **Riconciliazione: stipendi** (`#/s3/riconc-stipendi`): Vedere quanto resta da riconciliare tra cedolini e pagamenti degli stipendi.
  - Chi la usa: Titolare.
  - Passi: 1) Leggi il quadro per anno: il «dovuto» viene dai cedolini, il «pagato» dai pagamenti approvati nel partitario. 2) Chiarisci i pagamenti senza prova (bonifico in banca, ricevuta o foglio). 3) I saldi per persona stanno nel Fascicolo paghe.
  - Legge: `paghe_cedolini`, `paghe_pagamenti`.
- **Riconciliazione: documenti** (`#/s3/riconc-documenti`): Vedere quanti documenti e pagamenti sono collegati, quali documenti mancano e quali ricevute di bonifico non si trovano in banca (sola lettura).
  - Chi la usa: Titolare.
  - Passi: 1) Guarda i totali dei collegamenti. 2) Apri i documenti attesi e non trovati. 3) Per collegare vai in «Da collegare»: da qui non si collega.
  - Legge: `attese_documentali_elenco`, `bonifici_elenco`, `collegamenti_riepilogo`.
- **Bonifici** (`#/s3/bonifici`): Elenco dei bonifici e delle operazioni bancarie letti dai PDF della banca.
  - Chi la usa: Titolare.
  - Passi: 1) Cerca il bonifico. 2) «Trovato in banca» vuol dire che il codice MB della ricevuta compare tra i movimenti dell'estratto. 3) Per le fatture da pagare usa «Da pagare»: da qui non si dispone nessun pagamento.
  - Legge: `bonifici_elenco`, `elenco_bonifici_titolare`.
- **Distinta bonifici** (`#/s3/distinta-bonifici`): Distinte dei bonifici letti dai PDF della banca (stessa vista dei Bonifici).
  - Chi la usa: Titolare.
  - Passi: 1) Apri la distinta e controlla le righe. 2) Da qui non si dispone nessun pagamento.
  - Legge: `bonifici_elenco`, `elenco_bonifici_titolare`.
- **PayPal** (`#/s3/paypal`): Cercare una transazione PayPal e verificarne provvista, estratto e fatture collegate.
  - Chi la usa: Titolare.
  - Passi: 1) Cerca la transazione. 2) Apri il dettaglio e controlla provvista, estratto e fattura collegata. 3) Per i pagamenti PagoPA la ricevuta è tra i documenti PagoPA.
  - Legge: `archivio_elenco`, `cataloghi_fornitori_articoli`, `veicoli_conducenti`, `veicoli_conducenti_elenco`.
  - Funzioni: `archivio_cerca_testo`, `conducente_annulla`, `conducente_assegna`, `conducente_chiudi`.
- **Regole banca** (`#/s3/regole-banca`): Vedere come il gestionale spiega i movimenti della banca e quali restano da insegnare.
  - Chi la usa: Titolare.
  - Passi: 1) Leggi le prime sette regole fisse. 2) Aggiungi una regola tua: prima di salvare vedi quanti movimenti spiegherebbe. 3) Una regola sbagliata si annulla, non si cancella.
  - Legge: `banca_movimenti_spiegati`, `banca_regole`.
  - Funzioni: `banca_regola_annulla`, `banca_regola_anteprima`, `banca_regola_salva`.

### Contabilità e prospetti

- **Bilancio** (`#/s4/bilancio`): Consultare il bilancio di verifica «a quattro sezioni» stampato dallo studio, letto dai PDF.
  - Chi la usa: Titolare.
  - Passi: 1) Scegli l'anno. 2) Ricorda: una stampa è accettata solo se la somma dei conti principali coincide con i totali del documento. 3) Le cifre sono quelle dello studio, non ricalcolate: sono bozze di verifica, non il bilancio depositato.
  - Legge: `bilanci_4sezioni_elenco`, `bilanci_depositati_elenco`, `bilancio_conti`, `bilancio_depositato_voci`.
- **Piano dei conti** (`#/s4/piano-dei-conti`): Elenco dei conti usati dallo studio, ricavato dalle stampe del bilancio 2017–2025.
  - Chi la usa: Titolare.
  - Passi: 1) Scegli l'impianto dei conti (lo studio lo ha cambiato nel 2021). 2) Per ogni conto guarda ultimo saldo e anni in cui compare.
  - Legge: `archivio_elenco`, `cataloghi_fornitori_articoli`, `piano_dei_conti_elenco`, `veicoli_conducenti`, `veicoli_conducenti_elenco`.
  - Funzioni: `archivio_cerca_testo`, `conducente_annulla`, `conducente_assegna`, `conducente_chiudi`.
- **Finanziaria** (`#/s4/finanziaria`): Mostrare la disponibilità contabile dal 2026 per registro. Non è il saldo bancario in tempo reale.
  - Chi la usa: Titolare.
  - Passi: 1) Leggi i saldi per registro. 2) Le entrate di vendita non sono ancora tutte in prima nota: i saldi possono risultare negativi.
  - Funzioni: `finanziaria_riepilogo`.
- **Controllo mensile** (`#/s4/controllomese`): Confrontare mese per mese corrispettivi, POS e movimenti bancari (sola lettura).
  - Chi la usa: Titolare.
  - Passi: 1) Scegli il mese. 2) Apri le differenze e cerca il documento che le spiega.
  - Legge: `controllo_mensile_giorni`, `controllo_mensile_mesi`, `prima_nota_cassa_libro`.
- **Dividendi ai soci** (`#/s4/dividendi`): Mostrare i movimenti tra società e soci: finanziamenti, rimborsi, prestiti personali e distribuzione di utili.
  - Chi la usa: Titolare.
  - Passi: 1) Leggi le cifre prese dai movimenti: nessuna quota è stimata. 2) Se la natura non è chiara, chiedi al titolare.
  - Legge: `finanziamenti_soci`, `movimenti_soci`.
- **Analitiche** (`#/s4/analitiche`): Analisi di vendite, acquisti, prezzi, spreco e ricette più vendute.
  - Chi la usa: Titolare.
  - Passi: 1) Scegli la scheda: Vendite e acquisti, Prezzi, Acquisti, Spreco, Ricette più vendute. 2) Per la classifica delle ricette i dati vengono da «Banco e vendite».
  - Legge: `analitiche_articoli`, `analitiche_mesi`, `analitiche_prezzi`, `banco_vendite_elenco`, `conto_economico_mesi`, `mesi_note`, `smaltimenti`.
  - Funzioni: `mese_nota_salva`.
- **Mutui e finanziamenti** (`#/s4/beni`): Seguire i mutui letti dai PDF della banca: piani di ammortamento, quietanze e rendiconti.
  - Chi la usa: Titolare.
  - Passi: 1) Apri il mutuo. 2) Ogni rata è confrontata con l'addebito trovato nell'estratto conto. 3) Una cella vuota vuol dire che il documento non lo scrive. Non ci sono i cespiti: nessun documento letto li elenca.
  - Legge: `archivio_elenco`, `cataloghi_fornitori_articoli`, `mutui_addebiti_banca`, `mutui_documenti_elenco`, `mutui_elenco`, `mutui_rate_elenco`, `mutui_rendiconti`, `veicoli_conducenti`, `veicoli_conducenti_elenco`.
  - Funzioni: `archivio_cerca_testo`, `conducente_annulla`, `conducente_assegna`, `conducente_chiudi`.

### Tributi e cartelle

- **Tributi** (`#/s5/tributi`): Tributi per periodo: dovuto, pagato e se la cifra torna.
  - Chi la usa: Titolare, commercialista.
  - Passi: 1) Apri i tributi con la cifra che non torna. 2) Cerca la quietanza F24 o il ravvedimento che spiega la differenza. 3) Un periodo mancante si segnala come non pagato solo dopo aver cercato compensazioni.
  - Legge: `f24_unici`, `tributi_fascicolo`, `tributi_pagina`.
  - Funzioni: `tributo_fascicolo_salva`.
- **Avvisi e cartelle** (`#/s5/avvisi`): Avvisi e cartelle esattoriali con le rate dei piani di rateizzazione.
  - Chi la usa: Titolare.
  - Passi: 1) Controlla prima i tributi che la cartella contiene: già pagati o da pagare. 2) Le rate nascono solo dal piano di rateizzazione o dalla lettera di accoglimento. 3) Collega il pagamento alla rata con numero cartella, codice avviso o IUV.
  - Legge: `atti_riscossione`, `cartelle_stato`, `f24_elenco`, `riscossione_elenco`, `riscossione_legami_cartella_operativo`, `riscossione_lettere_operativo`, `riscossione_rate_stato`, `riscossione_rateizzi_elenco`, `riscossione_scadenze_f24_operativo`, `riscossione_versamenti_operativo`, `tributi_locali_elenco`, `verbali_ricevute_operativo`.
  - Scrive: `riscossione_rate`.
  - Funzioni: `riscossione_collega_rata`, `riscossione_dichiara_rata`, `riscossione_rata_candidati`, `riscossione_scollega_rata`.
- **PagoPA** (`#/s5/pagopa`): Elenco dei pagamenti PagoPA (stessa vista di Cassa, banca e pagamenti › PagoPA).
  - Chi la usa: Titolare.
  - Passi: 1) Cerca il pagamento. 2) Più documenti dello stesso pagamento si contano una volta.
  - Legge: `archivio_elenco`, `cataloghi_fornitori_articoli`, `pagopa_pagamenti_elenco`, `veicoli_conducenti`, `veicoli_conducenti_elenco`.
  - Funzioni: `archivio_cerca_testo`, `conducente_annulla`, `conducente_assegna`, `conducente_chiudi`.

### Altre pagine fiscali

- **F24** (`#/s6/f24`): Modelli F24 letti dalla posta, con quietanza e addebito in banca.
  - Chi la usa: Titolare, commercialista.
  - Passi: 1) Controlla gli F24 senza movimento di banca: usa «Cerca il movimento di banca». 2) La quietanza chiude il tributo; l'addebito si collega alla riga dell'estratto. 3) Ogni F24 senza quietanza ha un avviso 5 giorni prima della scadenza.
  - Legge: `codici_tributo`, `f24_banca_collegati`, `f24_banca_movimenti_senza_f24`, `f24_codice_atto`, `f24_movimenti`, `f24_righe`, `f24_unici`.
  - Scrive: `f24_movimenti`.
  - Funzioni: `f24_collega_banca_manuale`, `f24_movimenti_candidati`, `f24_scollega_banca`.
- **770 e dichiarazioni** (`#/s6/770`): Controllare per ogni rigo del 770 il versamento F24 vero: conta la data della quietanza, non quella scritta nel 770.
  - Chi la usa: Titolare.
  - Passi: 1) Scegli «Solo da guardare» o «Tutti i righi». 2) «Non versato»: ritenute dichiarate senza versamento. 3) «In ritardo senza ravvedimento»: pagato dopo la scadenza senza la X del ravvedimento. 4) «F24 non ancora scaricato»: l'anno non è ancora tra gli F24 letti.
  - Legge: `controllo_770`, `d770_quadri`, `dichiarazioni_770_elenco`, `f24_righe`, `f24_unici`.
- **IVA** (`#/s6/iva`): Leggere l'IVA dalle comunicazioni LIPE e dalle dichiarazioni in archivio, mese per mese.
  - Chi la usa: Titolare.
  - Passi: 1) Apri il mese: righi VP, credito riportato e F24 di versamento. 2) Nessun importo è ricalcolato dalle fatture: ogni cifra viene dal documento, con il link all'originale nelle note.
  - Legge: `iva_credito_catena`, `iva_liquidazioni_versamenti`, `lipe_periodi`.
- **INPS** (`#/s6/inps`): Consultare i contributi INPS letti dai documenti: versato per anno, diffide, inviti a regolarizzare e altre comunicazioni.
  - Chi la usa: Titolare.
  - Passi: 1) Scegli l'anno. 2) Apri la riga: l'originale si apre su Drive.
  - Legge: `inps_comunicazioni_elenco`, `inps_dilazioni_elenco`, `inps_dilazioni_rate_stato`, `inps_f24_documenti_elenco`, `inps_f24_riepilogo_annuo`.
- **Ritenute** (`#/s6/ritenute`): Confrontare le ritenute d'acconto sulle fatture dei professionisti con i versamenti F24 (codice 1040).
  - Chi la usa: Titolare.
  - Passi: 1) Il mese è quello del pagamento registrato della fattura. 2) Apri il dettaglio del mese per vedere i protocolli delle quietanze. 3) La scadenza riporta la sua fonte.
  - Legge: `ritenute_fatture`, `ritenute_mese`.
- **Calendario e scadenze** (`#/s6/calendario`): Un solo elenco delle scadenze che chiedono un'azione e il calendario fiscale dei prossimi 12 mesi.
  - Chi la usa: Titolare.
  - Passi: 1) Guarda le scadenze: tributi non pagati, rate dei mutui, rate delle dilazioni INPS, avvisi aperti. 2) «Scaduta» vuol dire che la data è passata e il pagamento non risulta: può mancare il documento, non è detto che non sia pagata.
  - Legge: `calendario_scadenze`.

### Noleggi e veicoli

- **Fascicoli noleggio** (`#/s8/fascicoli-noleggio`): Vedere i veicoli dei verbali letti con tutti i documenti che citano la targa.
  - Chi la usa: Titolare.
  - Passi: 1) Cerca la targa. 2) Leggi contratti, lettere del noleggiatore, assicurazioni e cartelle. 3) Noleggiatore, modello, durata e canone compaiono solo se il documento li riporta.
  - Legge: `fatture_elenco`, `noleggi_contratti`, `noleggi_costi_verificati`, `noleggi_fatture_targa`, `noleggi_offerte`, `noleggi_pagamenti`, `noleggi_riconciliazione_targa`, `noleggi_veicoli_documenti_elenco`, `noleggi_veicoli_elenco`, `veicoli_personali`, `verbali_personali`.
- **Auto e conducenti** (`#/s8/auto-e-conducenti`): Associare il conducente a ogni auto con verbali.
  - Chi la usa: Titolare.
  - Passi: 1) Apri l'auto. 2) I documenti dicono a chi è intestato il verbale, non chi guidava: scrivi tu il conducente, con periodo e fonte. 3) Nessun nome è inventato.
  - Legge: `archivio_elenco`, `cataloghi_fornitori_articoli`, `veicoli_conducenti`, `veicoli_conducenti_elenco`.
  - Funzioni: `archivio_cerca_testo`, `conducente_annulla`, `conducente_assegna`, `conducente_chiudi`.
- **Verbali dei noleggi** (`#/s8/verbali-dei-noleggi`): Seguire i verbali (multe) dei veicoli a noleggio: importi a 5 giorni, a 60 giorni e a ruolo, pagamenti e esito.
  - Chi la usa: Titolare.
  - Passi: 1) Apri il verbale. 2) Controlla il pagamento trovato in banca o nelle quietanze. 3) «Nessun pagamento trovato» non vuol dire non pagato: vuol dire che manca la quietanza in archivio.
  - Legge: `archivio_elenco`, `cataloghi_fornitori_articoli`, `veicoli_conducenti`, `veicoli_conducenti_elenco`, `veicoli_personali`, `verbali_adempimenti_operativo`, `verbali_altri`, `verbali_pec_adempimenti`, `verbali_personali`, `verbali_ricevute_operativo`.
  - Funzioni: `archivio_cerca_testo`, `conducente_annulla`, `conducente_assegna`, `conducente_chiudi`.
- **Costi dei noleggi** (`#/s8/costi-dei-noleggi`): Vedere i costi legati ai veicoli a noleggio dai documenti che citano la targa.
  - Chi la usa: Titolare.
  - Passi: 1) Cerca la targa. 2) Leggi i documenti collegati: i costi compaiono solo se il documento li riporta.
  - Legge: `fatture_elenco`, `noleggi_contratti`, `noleggi_costi_verificati`, `noleggi_fatture_targa`, `noleggi_offerte`, `noleggi_pagamenti`, `noleggi_riconciliazione_targa`, `noleggi_veicoli_documenti_elenco`, `noleggi_veicoli_elenco`, `veicoli_personali`, `verbali_personali`.

### Controlli, consulente e assistenza

- **Controlli e consulente** (`#/s9/controlli-e-consulente`): Raccogliere le verifiche di coerenza, i documenti da chiedere e le domande aperte per il titolare.
  - Chi la usa: Titolare.
  - Passi: 1) Tocca una riga per la spiegazione e il collegamento alla scheda. 2) «Da guardare» non vuol dire sbagliato: vuol dire che nei documenti non c'è la prova. 3) Rispondi alle domande aperte.
  - Legge: `archivio_elenco`, `cataloghi_fornitori_articoli`, `controlli_coerenza`, `promemoria_titolare`, `richieste_documenti`, `veicoli_conducenti`, `veicoli_conducenti_elenco`.
  - Funzioni: `archivio_cerca_testo`, `conducente_annulla`, `conducente_assegna`, `conducente_chiudi`.

### Impostazioni e integrazioni

- **Utenti e accessi** (`#/s10/utenti`): Mostrare chi può entrare nel gestionale e i PIN dei collaboratori.
  - Chi la usa: Titolare.
  - Passi: 1) Controlla gli accessi. 2) I PIN non si vedono mai: qui c'è solo se sono impostati e da quando.
  - Legge: `accessi_pin_collaboratori`, `accessi_pin_errori_giorno`, `archivio_elenco`, `cataloghi_fornitori_articoli`, `utenti_ammessi_elenco`, `veicoli_conducenti`, `veicoli_conducenti_elenco`.
  - Funzioni: `archivio_cerca_testo`, `conducente_annulla`, `conducente_assegna`, `conducente_chiudi`.
- **Collegamenti** (`#/s10/collegamenti`): Mostrare lo stato di Drive, posta e aggiornamenti dei conti.
  - Chi la usa: Titolare.
  - Passi: 1) Controlla quanti file e messaggi sono stati letti e quando è stato l'ultimo controllo. 2) Sola lettura: non si vedono chiavi o password.
  - Funzioni: `collegamenti_stato`.
- **Sistema** (`#/s10/sistema`): Mostrare lo stato del sistema: controlli sui dati, letture, operazioni automatiche, dimensione del database e la Mappa: quali pagine usano quali tabelle e come le tabelle sono legate.
  - Chi la usa: Titolare.
  - Passi: 1) Controlla nome, orario e ultimo esito di ogni operazione. 2) Non si vede mai il comando. 3) Apri «Mappa»: le cifre dicono quante tabelle nessuna pagina mostra e quante non hanno collegamenti. Cerca una tabella per vedere da quali pagine si arriva e a quali tabelle è legata. 4) Dopo una modifica al codice, «Aggiorna la mappa dal codice» carica nel database la mappa nuova.
  - Legge: `mappa_collegamenti`, `mappa_pagine_elenco`, `mappa_snapshot`, `mappa_tabella_pagine`, `mappa_tabelle`, `sistema_code_lettura`, `sistema_database`, `sistema_letture`, `sistema_operazioni`, `sistema_stato_dati`, `sistema_tabelle`.
  - Scrive: `mappa_pagine_scrivi()`.
  - Funzioni: `mappa_pagine_scrivi`.
- **Da dove arrivano i dati** (`#/s10/fonti-dati`): Spiegare la regola di ogni dato: da dove arriva, dove finisce, come si legge e come si associa.
  - Chi la usa: Titolare.
  - Passi: 1) Cerca il dato. 2) Leggi la fonte: si legge sempre dal contenuto, mai dal titolo. 3) Una pagina che cerca un dato legge solo le fonti scritte qui.
  - Legge: `fonti_dati`.
  - Funzioni: `fonti_dati_stato`.
- **Mittenti email attendibili** (`#/s10/mittenti`): Elenco dei mittenti email attendibili da cui la posta si legge da sola.
  - Chi la usa: Titolare.
  - Passi: 1) Controlla per ogni indirizzo il tipo di documento e dove finisce. 2) «Non attivo» = l'indirizzo è nell'elenco ma la lettura è spenta. 3) Per aggiungere o spegnere un mittente, chiedilo in chat: la pagina è di sola lettura.
  - Legge: `mittenti_attendibili`.

### Collaboratori e paghe: persone

- **Anagrafica** (`#/s11/anagrafica`): Gestire persone, contratti e PIN dei collaboratori.
  - Chi la usa: Titolare.
  - Passi: 1) Nome, contratto e date si leggono dai cedolini e dalle comunicazioni obbligatorie (UNILAV): ciò che manca resta vuoto e si scrive a mano. 2) Per un nuovo collaboratore premi «+ Nuovo collaboratore». 3) «Nuovo PIN» crea il PIN e lo mostra una sola volta: non si conserva in chiaro. 4) Dopo l'inserimento sul tablet si apre una sessione di 3 minuti.
  - Legge: `anagrafica_collaboratori`, `cedolini_elenco`.
  - Funzioni: `dipendente_anagrafica_salva`, `dipendente_cessa`, `dipendente_nuovo`, `dipendente_pin_genera`, `dipendente_rapporto`, `dipendente_riattiva`, `dipendente_unilav_visto`.
- **Documenti personali** (`#/s11/documenti-personali`): Trovare i documenti di ogni collaboratore, raggruppati per tipo, con il link all'originale su Drive.
  - Chi la usa: Titolare.
  - Passi: 1) Scegli la persona o cerca nei documenti. 2) Il legame con la persona si legge dentro il documento (codice fiscale), mai dal titolo. 3) I documenti di più persone (Libro unico, prospetti) compaiono per ognuna; quelli senza codice fiscale stanno sotto «Documenti senza persona».
  - Legge: `anagrafica_collaboratori`, `documenti_personali`, `documenti_senza_persona`.
  - Funzioni: `ammesso`.
- **Assunzione e contratti** (`#/s11/contratti`): Vedere il rapporto di lavoro di ogni collaboratore: livello, mansione, CNEL, paga, CCNL, date.
  - Chi la usa: Titolare.
  - Passi: 1) Leggi i dati dall'ultimo cedolino e dal contratto archiviato; dato mancante = «—». 2) «Genera contratto» compila un modello con i dati della persona: è una bozza. 3) Fai controllare la bozza al consulente del lavoro prima della firma.
  - Legge: `anagrafica_collaboratori`, `contratti_modelli`, `rapporti_dettaglio`.
- **Foglio presenze** (`#/s11/presenze`): Tenere il foglio presenze: una voce per persona e giorno.
  - Chi la usa: Titolare.
  - Passi: 1) Scegli il mese. 2) Tocca la cella per scrivere la voce: una cella vuota vuol dire «non indicato». 3) Usa «Foglio dello studio» e «Confronto» per leggere le stampe di controllo dello studio paghe.
  - Legge: `anagrafica_collaboratori`, `ferie_permessi_saldi`, `permessi_mensili_elenco`, `presenze`, `presenze_codici`, `presenze_consulente_ultimo`, `presenze_invii`.
  - Funzioni: `permessi_conferma_mese`, `permessi_imposta`, `permessi_proponi`, `permessi_regola_imposta`, `presenza_codice_imposta`, `presenza_imposta`, `presenza_imposta_periodo`, `presenze_invio_con_riepilogo`, `presenze_riepilogo_mese`.
- **Turni** (`#/s11/turni`): Decidere i turni della settimana.
  - Chi la usa: Titolare.
  - Passi: 1) Scegli i turni nella scheda «Turni configurati». 2) Tocca una cella per assegnarli. 3) «Genera settimana» copia i turni di un'altra settimana (prima mostra quanti sono). 4) La sostituzione si indica nella cella: chi lavora e chi sostituisce.
  - Legge: `anagrafica_collaboratori`, `presenze`, `turni`, `turni_tipi`.
  - Funzioni: `turni_genera_settimana`, `turno_imposta`, `turno_tipo_salva`.
- **Ferie e permessi** (`#/s11/ferie`): Gestire ferie e permessi: calendario, richieste e nuova richiesta.
  - Chi la usa: Titolare.
  - Passi: 1) Apri le richieste da approvare o rifiutare. 2) Una richiesta approvata scrive i giorni anche nel Foglio presenze (riposo, chiusura e festività restano come erano). 3) Il riepilogo dell'anno conta le voci del Foglio presenze.
  - Legge: `anagrafica_collaboratori`, `presenze`, `richieste_assenza`.
  - Funzioni: `(nome dinamico)`, `richiesta_assenza_crea`.
- **Timbrature** (`#/s11/timbrature`): Vedere le timbrature del giorno, le ore del mese e le sedi con il raggio ammesso.
  - Chi la usa: Titolare.
  - Passi: 1) Scegli il giorno. 2) Una timbratura fuori dal raggio della sede è segnata «fuori raggio». 3) Per correggere, scrivi o annulla una timbratura.
  - Legge: `anagrafica_collaboratori`, `sedi`, `timbrature`.
  - Funzioni: `sede_salva`, `timbratura_annulla`, `timbratura_registra`, `timbrature_conferma_presenza`, `timbrature_presenze_mese`.
- **Missioni** (`#/s11/missioni`): Registrare le missioni dei collaboratori: dove, quando, perché e spese.
  - Chi la usa: Titolare.
  - Passi: 1) Scrivi la missione. 2) Alla fine segnala «conclusa» o «annullata».
  - Legge: `anagrafica_collaboratori`, `missioni`.
  - Funzioni: `missione_salva`, `missione_stato`.

### Collaboratori e paghe: retribuzioni

- **Fascicolo paghe** (`#/s12/fascicolo-paghe`): Vedere per ogni persona i bonifici per data bancaria, il dovuto dai cedolini e il saldo paghe.
  - Chi la usa: Titolare.
  - Passi: 1) Scegli persona e periodo (o «Tutto il periodo», o «Solo da dicembre 2022»). 2) Il dovuto viene dai cedolini; il saldo usa i pagamenti registrati come stipendio. 3) Associa i bonifici a persone ancora da associare.
  - Legge: `anagrafica_collaboratori`, `bonifici_dipendenti_da_associare`, `paghe_bonifici_estratto`, `paghe_cedolini`, `paghe_pagamenti`, `partitario_pagamenti_natura`, `rapporto_eventi`.
  - Funzioni: `(nome dinamico)`, `partitario_associa_bonifico`.
- **Paghe (netti)** (`#/s12/cedolini`): Buste paga dei collaboratori, lette dalla posta dello studio.
  - Chi la usa: Titolare.
  - Passi: 1) Se «Da caricare» segnala buste mancanti, aspetta la posta dello studio o caricale qui. 2) Controlla le stampe di controllo: la versione definitiva le sostituisce. 3) Il bonifico a un collaboratore si associa alla sua posizione dal fascicolo paghe.
  - Legge: `cedolini`, `partitario_stipendi`, `rapporto_eventi`.
  - Scrive: `cedolini`.
- **13ª e 14ª** (`#/s12/tredicesima`): Leggere 13ª e 14ª mensilità come sono scritte nei cedolini dello studio.
  - Chi la usa: Titolare.
  - Passi: 1) Scegli anno e persona. 2) Le voci sono «13ma Mensilita'» (Z50000) e «14ma Mensilita'» (Z50022), più i cedolini di tredicesima dove ci sono. 3) Se in un mese la voce non c'è, il mese non ha importo.
  - Legge: `anagrafica_collaboratori`, `cedolini_voci_elenco`.
- **TFR** (`#/s12/tfr`): Leggere il TFR dal blocco «T.F.R.» in fondo ai cedolini.
  - Chi la usa: Titolare.
  - Passi: 1) Guarda fondo al 31/12, rivalutazione, imposta, quota dell'anno e anticipi. 2) Il «maturato» è una stima (fondo + rivalutazione − imposta + quota anno − anticipi): la cifra ufficiale la dà il consulente.
  - Legge: `anagrafica_collaboratori`, `cedolini_voci_elenco`.
- **Calcola F24** (`#/s12/calcola-f24`): Stimare l'F24 delle ritenute dai cedolini di un mese e confrontarlo con quello del consulente (scade il 16 del mese dopo).
  - Chi la usa: Titolare.
  - Passi: 1) Scegli il mese dei cedolini. 2) Leggi i codici 1001, 1075, 3802, 3848 e 3847. 3) I contributi INPS (DM10) non si stimano: nel cedolino c'è solo la quota del lavoratore.
  - Legge: `anagrafica_collaboratori`, `calcola_f24_modelli`, `calcola_f24_stime`, `cedolini_voci_elenco`.

### Portale collaboratori

- **Portale collaboratori** (`#/s13/portale-collaboratori`): Gestire il portale dei collaboratori: ognuno con il suo PIN vede turni, timbrature, cedolini e documenti, e chiede ferie o permessi.
  - Chi la usa: Titolare.
  - Passi: 1) Leggi l'indirizzo da dare ai collaboratori. 2) Controlla chi può entrare e cosa arriva dal portale. 3) I PIN si creano in Anagrafica.
  - Legge: `anagrafica_collaboratori`, `richieste_assenza`, `sedi`, `timbrature`.

### Collaboratori e paghe: archivio salari e controlli

- **Pannello di controllo** (`#/s22/pannello-hr`): Quadro di controllo di paghe e personale, in sola lettura.
  - Chi la usa: Titolare.
  - Passi: 1) Apri il quadro. 2) Passa da una vista all'altra con le schede del menu «archivio salari e controlli».
  - Legge: `anagrafica_collaboratori`, `bonifici_elenco`, `conti_riepilogo`, `documenti_senza_persona`, `missioni`, `movimenti_soci`, `paghe_cedolini`, `paghe_pagamenti`, `presenze_codici`, `presenze_consulente_ultimo`, `presenze_invii`, `recuperi_acconto_cedolino`, `richieste_assenza`, `sedi` ….
- **Diagnostica** (`#/s22/diagnostica-hr`): Vista «Diagnostica» del quadro di controllo di paghe e personale, in sola lettura.
  - Chi la usa: Titolare.
  - Passi: 1) Apri la vista dal quadro di controllo. 2) Leggi i dati: sono già nel gestionale e la vista non modifica nulla. 3) Per correggere un dato vai alla pagina che lo produce. 4) Lo scopo preciso della vista va ancora descritto: la pagina condivide il testo del quadro di controllo.
  - Legge: `anagrafica_collaboratori`, `bonifici_elenco`, `conti_riepilogo`, `documenti_senza_persona`, `missioni`, `movimenti_soci`, `paghe_cedolini`, `paghe_pagamenti`, `presenze_codici`, `presenze_consulente_ultimo`, `presenze_invii`, `recuperi_acconto_cedolino`, `richieste_assenza`, `sedi` ….
- **Impostazioni** (`#/s22/impostazioni-hr`): Vista «Impostazioni» del quadro di controllo di paghe e personale, in sola lettura.
  - Chi la usa: Titolare.
  - Passi: 1) Apri la vista dal quadro di controllo. 2) Leggi i dati: sono già nel gestionale e la vista non modifica nulla. 3) Per correggere un dato vai alla pagina che lo produce. 4) Lo scopo preciso della vista va ancora descritto: la pagina condivide il testo del quadro di controllo.
  - Legge: `anagrafica_collaboratori`, `bonifici_elenco`, `conti_riepilogo`, `documenti_senza_persona`, `missioni`, `movimenti_soci`, `paghe_cedolini`, `paghe_pagamenti`, `presenze_codici`, `presenze_consulente_ultimo`, `presenze_invii`, `recuperi_acconto_cedolino`, `richieste_assenza`, `sedi` ….
- **Riepilogo salari** (`#/s22/riepilogo-salari`): Vista «Riepilogo salari» del quadro di controllo di paghe e personale, in sola lettura.
  - Chi la usa: Titolare.
  - Passi: 1) Apri la vista dal quadro di controllo. 2) Leggi i dati: sono già nel gestionale e la vista non modifica nulla. 3) Per correggere un dato vai alla pagina che lo produce. 4) Lo scopo preciso della vista va ancora descritto: la pagina condivide il testo del quadro di controllo.
  - Legge: `anagrafica_collaboratori`, `bonifici_elenco`, `conti_riepilogo`, `documenti_senza_persona`, `missioni`, `movimenti_soci`, `paghe_cedolini`, `paghe_pagamenti`, `presenze_codici`, `presenze_consulente_ultimo`, `presenze_invii`, `recuperi_acconto_cedolino`, `richieste_assenza`, `sedi` ….
- **Da controllare** (`#/s22/da-controllare`): Vista «Da controllare» del quadro di controllo di paghe e personale, in sola lettura.
  - Chi la usa: Titolare.
  - Passi: 1) Apri la vista dal quadro di controllo. 2) Leggi i dati: sono già nel gestionale e la vista non modifica nulla. 3) Per correggere un dato vai alla pagina che lo produce. 4) Lo scopo preciso della vista va ancora descritto: la pagina condivide il testo del quadro di controllo.
  - Legge: `anagrafica_collaboratori`, `bonifici_elenco`, `conti_riepilogo`, `documenti_senza_persona`, `missioni`, `movimenti_soci`, `paghe_cedolini`, `paghe_pagamenti`, `presenze_codici`, `presenze_consulente_ultimo`, `presenze_invii`, `recuperi_acconto_cedolino`, `richieste_assenza`, `sedi` ….
- **Documenti azienda** (`#/s22/documenti-azienda`): Vista «Documenti azienda» del quadro di controllo di paghe e personale, in sola lettura.
  - Chi la usa: Titolare.
  - Passi: 1) Apri la vista dal quadro di controllo. 2) Leggi i dati: sono già nel gestionale e la vista non modifica nulla. 3) Per correggere un dato vai alla pagina che lo produce. 4) Lo scopo preciso della vista va ancora descritto: la pagina condivide il testo del quadro di controllo.
  - Legge: `anagrafica_collaboratori`, `bonifici_elenco`, `conti_riepilogo`, `documenti_senza_persona`, `missioni`, `movimenti_soci`, `paghe_cedolini`, `paghe_pagamenti`, `presenze_codici`, `presenze_consulente_ultimo`, `presenze_invii`, `recuperi_acconto_cedolino`, `richieste_assenza`, `sedi` ….
- **Verifica estratti** (`#/s22/verifica-estratti`): Vista «Verifica estratti» del quadro di controllo di paghe e personale, in sola lettura.
  - Chi la usa: Titolare.
  - Passi: 1) Apri la vista dal quadro di controllo. 2) Leggi i dati: sono già nel gestionale e la vista non modifica nulla. 3) Per correggere un dato vai alla pagina che lo produce. 4) Lo scopo preciso della vista va ancora descritto: la pagina condivide il testo del quadro di controllo.
  - Legge: `anagrafica_collaboratori`, `bonifici_elenco`, `conti_riepilogo`, `documenti_senza_persona`, `missioni`, `movimenti_soci`, `paghe_cedolini`, `paghe_pagamenti`, `presenze_codici`, `presenze_consulente_ultimo`, `presenze_invii`, `recuperi_acconto_cedolino`, `richieste_assenza`, `sedi` ….
- **Rapporti finanziari** (`#/s22/rapporti-finanziari`): Vista «Rapporti finanziari» del quadro di controllo di paghe e personale, in sola lettura.
  - Chi la usa: Titolare.
  - Passi: 1) Apri la vista dal quadro di controllo. 2) Leggi i dati: sono già nel gestionale e la vista non modifica nulla. 3) Per correggere un dato vai alla pagina che lo produce. 4) Lo scopo preciso della vista va ancora descritto: la pagina condivide il testo del quadro di controllo.
  - Legge: `anagrafica_collaboratori`, `bonifici_elenco`, `conti_riepilogo`, `documenti_senza_persona`, `missioni`, `movimenti_soci`, `paghe_cedolini`, `paghe_pagamenti`, `presenze_codici`, `presenze_consulente_ultimo`, `presenze_invii`, `recuperi_acconto_cedolino`, `richieste_assenza`, `sedi` ….
- **Consulente** (`#/s22/consulente`): Vista «Consulente» del quadro di controllo di paghe e personale, in sola lettura.
  - Chi la usa: Titolare.
  - Passi: 1) Apri la vista dal quadro di controllo. 2) Leggi i dati: sono già nel gestionale e la vista non modifica nulla. 3) Per correggere un dato vai alla pagina che lo produce. 4) Lo scopo preciso della vista va ancora descritto: la pagina condivide il testo del quadro di controllo.
  - Legge: `anagrafica_collaboratori`, `bonifici_elenco`, `conti_riepilogo`, `documenti_senza_persona`, `missioni`, `movimenti_soci`, `paghe_cedolini`, `paghe_pagamenti`, `presenze_codici`, `presenze_consulente_ultimo`, `presenze_invii`, `recuperi_acconto_cedolino`, `richieste_assenza`, `sedi` ….
- **Riconciliazione pagamenti** (`#/s22/riconciliazione-pagamenti`): Vista «Riconciliazione pagamenti» del quadro di controllo di paghe e personale, in sola lettura.
  - Chi la usa: Titolare.
  - Passi: 1) Apri la vista dal quadro di controllo. 2) Leggi i dati: sono già nel gestionale e la vista non modifica nulla. 3) Per correggere un dato vai alla pagina che lo produce. 4) Lo scopo preciso della vista va ancora descritto: la pagina condivide il testo del quadro di controllo.
  - Legge: `anagrafica_collaboratori`, `bonifici_elenco`, `conti_riepilogo`, `documenti_senza_persona`, `missioni`, `movimenti_soci`, `paghe_cedolini`, `paghe_pagamenti`, `presenze_codici`, `presenze_consulente_ultimo`, `presenze_invii`, `recuperi_acconto_cedolino`, `richieste_assenza`, `sedi` ….
- **Prove bancarie** (`#/s22/prove-bancarie`): Vista «Prove bancarie» del quadro di controllo di paghe e personale, in sola lettura.
  - Chi la usa: Titolare.
  - Passi: 1) Apri la vista dal quadro di controllo. 2) Leggi i dati: sono già nel gestionale e la vista non modifica nulla. 3) Per correggere un dato vai alla pagina che lo produce. 4) Lo scopo preciso della vista va ancora descritto: la pagina condivide il testo del quadro di controllo.
  - Legge: `anagrafica_collaboratori`, `bonifici_elenco`, `conti_riepilogo`, `documenti_senza_persona`, `missioni`, `movimenti_soci`, `paghe_cedolini`, `paghe_pagamenti`, `presenze_codici`, `presenze_consulente_ultimo`, `presenze_invii`, `recuperi_acconto_cedolino`, `richieste_assenza`, `sedi` ….
- **Acquisizioni bancarie** (`#/s22/acquisizioni-bancarie`): Vista «Acquisizioni bancarie» del quadro di controllo di paghe e personale, in sola lettura.
  - Chi la usa: Titolare.
  - Passi: 1) Apri la vista dal quadro di controllo. 2) Leggi i dati: sono già nel gestionale e la vista non modifica nulla. 3) Per correggere un dato vai alla pagina che lo produce. 4) Lo scopo preciso della vista va ancora descritto: la pagina condivide il testo del quadro di controllo.
  - Legge: `anagrafica_collaboratori`, `bonifici_elenco`, `conti_riepilogo`, `documenti_senza_persona`, `missioni`, `movimenti_soci`, `paghe_cedolini`, `paghe_pagamenti`, `presenze_codici`, `presenze_consulente_ultimo`, `presenze_invii`, `recuperi_acconto_cedolino`, `richieste_assenza`, `sedi` ….
- **Riconciliazione estratti** (`#/s22/riconciliazione-estratti`): Vista «Riconciliazione estratti» del quadro di controllo di paghe e personale, in sola lettura.
  - Chi la usa: Titolare.
  - Passi: 1) Apri la vista dal quadro di controllo. 2) Leggi i dati: sono già nel gestionale e la vista non modifica nulla. 3) Per correggere un dato vai alla pagina che lo produce. 4) Lo scopo preciso della vista va ancora descritto: la pagina condivide il testo del quadro di controllo.
  - Legge: `anagrafica_collaboratori`, `bonifici_elenco`, `conti_riepilogo`, `documenti_senza_persona`, `missioni`, `movimenti_soci`, `paghe_cedolini`, `paghe_pagamenti`, `presenze_codici`, `presenze_consulente_ultimo`, `presenze_invii`, `recuperi_acconto_cedolino`, `richieste_assenza`, `sedi` ….

### HACCP e Lotti: produzione, scorte, acquisti

- **Fornitori e dizionario** (`#/s14/associa`): Decidere a quale nome nostro corrisponde ogni prodotto in fattura.
  - Chi la usa: Titolare.
  - Passi: 1) Scegli «da decidere» per vedere solo i prodotti in attesa. 2) Associa a un nome nostro esistente o creane uno nuovo. 3) Scarta spese, buste, cancelleria e spese varie: non entrano nei lotti. 4) In coda entrano solo righe da fatture dal 2026 di fornitori classificati come merce. 5) Dizionario: «Sposta» su un prodotto, poi «Metti qui» sulla card di arrivo (da computer basta trascinare la riga). «Unisci in un altro nome» sposta tutti i prodotti e toglie il vecchio nome se nessuna ricetta lo usa.
  - Legge: `articoli_fornitore`, `lotti_coda`, `lotti_fornitori`, `nomi_nostri`.
  - Scrive: `articoli_fornitore`, `nomi_nostri`.
  - Ciò che scrive compare in: Lavagna magazzino, Listini fornitori, Ricettario, Scorte minime.
- **Magazzino** (`#/s14/magazzino`): Giacenza per lotto, con scadenze.
  - Chi la usa: Laboratorio, titolare.
  - Passi: 1) Controlla i lotti in scadenza entro 7 giorni. 2) Lotto scaduto con giacenza: propone lo smaltimento, non si chiude da solo. 3) Merce comprata da oltre 60 giorni mai scaricata: rispondi se è ancora in magazzino.
  - Legge: `lotti`, `magazzino_articoli`, `magazzino_lotti`, `magazzino_movimenti`, `magazzino_saldi_canonici`, `ordini_carrello`.
  - Funzioni: `magazzino_conta_fisica`, `magazzino_preleva`, `ordini_carrello_aggiungi`.
- **Carico merci** (`#/s14/ricezione`): Ricevere la merce in consegna e crearne i lotti.
  - Chi la usa: Laboratorio.
  - Passi: 1) Apri la consegna o la fattura del fornitore. 2) Controlla righe e quantità, scrivi il lotto del fornitore se c'è. 3) Conferma: ogni riga alimentare crea il suo lotto.
  - Legge: `fatture`, `magazzino_lotti`, `ordini`, `ordini_righe`.
  - Scrive: `lotti`.
  - Ciò che scrive compare in: Magazzino, Produzione.
- **Ricettario** (`#/s14/ricette`): Ricettario: tutte le ricette per reparto, con basi, varianti e presenza nel Menu.
  - Chi la usa: Titolare.
  - Passi: 1) Filtra per reparto (Rosticceria, Pasticceria, Gelateria), «Nel Menu», «Basi e preparazioni interne» o «Con varianti». 2) Apri la ricetta per leggerla o modificarla (le ricette si creano e modificano dal titolare). 3) Per mostrarla nella carta usa «Mostra nel Menu».
  - Legge: `nomi_nostri`, `ricette_elenco`, `ricette_ingredienti`, `ricette_ingredienti_costo`, `ricette_ingredienti_scheda`, `ricette_margini`, `ricette_nutrizione`.
  - Funzioni: `menu_seleziona_ricetta`, `ricetta_fatture_ingrediente`, `ricetta_riscontro_allergeni`, `ricettario_scheda_modifica`, `ricettario_variante_archivia`, `ricettario_variante_crea`.
- **Costi acquistati** (`#/s14/costiacq`): Vedere il costo di un pezzo dei prodotti Acquaviva e Vandemoortele e il margine al banco.
  - Chi la usa: Titolare.
  - Passi: 1) Il costo di un pezzo è l'ultimo prezzo di fattura al kg × i grammi del pezzo. 2) Filtra «Solo quelli collegati al banco (con margine)» o «Prezzo da controllare». 3) Il margine è sul prezzo al banco e non è l'utile netto (mancano personale, affitto, imposte). 4) Gli abbinamenti ai prodotti del banco sono da confermare.
  - Legge: `prodotti_acquistati_costi`.
- **Produzione** (`#/s14/produzione`): Produrre una ricetta e generare i lotti dei prodotti finiti.
  - Chi la usa: Laboratorio (tablet), titolare.
  - Passi: 1) Scegli la ricetta (create e modificate solo dal titolare). 2) Conferma la quantità: lo scarico consuma prima il lotto più vecchio (FIFO). 3) Stampa l'etichetta del lotto prodotto.
  - Legge: `lotti`, `produzioni`, `ricette`, `ricette_ingredienti`.
  - Scrive: `lotti`, `produzioni`, `produzioni_ingredienti`.
  - Funzioni: `produzione_annulla`.
  - Ciò che scrive compare in: Etichette, Lotti e archivio, Magazzino.
- **Banco e vendite** (`#/s14/banco`): Registrare ciò che si manda al banco e quanto si vende: la differenza è lo scarto.
  - Chi la usa: Titolare.
  - Passi: 1) Scegli il giorno. 2) Le produzioni «al banco» compaiono da sole; il resto (dalle riserve) si registra con «Manda al banco». 3) Scegli il lotto disponibile in riserve, quantità e unità. 4) A fine giornata registra i venduti: da qui nascono classifica e scarto medio in Analitiche.
  - Legge: `banco_giornata_elenco`, `banco_invii`, `banco_invio_lotti`, `banco_lotti_disponibili`, `banco_vendite_registrate`, `ricette`.
  - Funzioni: `banco_chiusura_registra`, `banco_invio_annulla`.
- **Cassa pasticceria** (`#/s14/cassa-pasticceria`): Conto non fiscale: scegliere i prodotti e stampare il riepilogo.
  - Chi la usa: Titolare.
  - Passi: 1) Scegli i prodotti. 2) Stampa il riepilogo. 3) Non è uno scontrino fiscale.
  - Funzioni: `cassa_crea_link`, `cassa_pasticceria_leggi`, `cassa_pasticceria_salva`, `cassa_revoca_link`, `cassa_stampante_leggi`, `cassa_stampante_salva`.
- **Ordini** (`#/s14/ordini`): Ordinare merce ai fornitori: catalogo, carrello, lavagna richieste, confronto prezzi e ordini inviati.
  - Chi la usa: Titolare.
  - Passi: 1) Scegli il prodotto dal catalogo ricavato dalle fatture: il prezzo è quello dell'ultima fattura. 2) Aggiungi al carrello. 3) Dal carrello invia l'ordine (diviso per fornitore). 4) Le richieste dei reparti stanno nella «Lavagna richieste».
  - Legge: `confronto_prezzi_fornitori`, `fornitori_scheda`, `ordini`, `ordini_carrello`, `ordini_prezzi_ultimi`, `ordini_richieste`.
  - Funzioni: `ordine_annulla`, `ordine_invia`, `ordini_carrello_aggiungi`, `ordini_carrello_quantita`, `richiesta_stato`.
- **Lavagna magazzino** (`#/s14/lavagna`): Lavagna del magazzino: segnare cosa serve ai reparti.
  - Chi la usa: Titolare.
  - Passi: 1) Scegli il prodotto (nome nostro), quantità e unità. 2) Premi «Aggiungi alla lavagna»: è un promemoria senza scarico.
  - Legge: `lavagna_magazzino`, `magazzino_saldi_canonici`, `nomi_nostri`.
  - Funzioni: `lavagna_annulla`.
- **Richieste da ordinare** (`#/s14/richieste`): Richieste di merce dei reparti da ordinare.
  - Chi la usa: Titolare.
  - Passi: 1) Leggi le richieste. 2) Mettile nel carrello (cerca il prodotto) oppure segnale evase.
  - Legge: `confronto_prezzi_fornitori`, `fornitori_scheda`, `ordini`, `ordini_carrello`, `ordini_prezzi_ultimi`, `ordini_richieste`.
  - Funzioni: `ordine_annulla`, `ordine_invia`, `ordini_carrello_aggiungi`, `ordini_carrello_quantita`, `richiesta_stato`.
- **Cataloghi fornitori** (`#/s14/cataloghi`): Cataloghi dei fornitori di merce con gli articoli e le associazioni.
  - Chi la usa: Titolare.
  - Passi: 1) Apri un fornitore e controlla gli articoli associati. 2) Correggi un'associazione sbagliata dalla pagina «Associa».
  - Legge: `cataloghi_fornitori_articoli`, `cataloghi_fornitori_riepilogo`.
- **Confronto prezzi** (`#/s14/comparatore`): Confrontare i prezzi dei prodotti tra fornitori.
  - Chi la usa: Titolare.
  - Passi: 1) Cerca un prodotto normalizzato (almeno 3 lettere). 2) Confronta i prezzi e scegli il fornitore.
  - Legge: `confronto_prezzi_fornitori`, `fornitori_scheda`, `ordini`, `ordini_carrello`, `ordini_prezzi_ultimi`, `ordini_richieste`.
  - Funzioni: `ordine_annulla`, `ordine_invia`, `ordini_carrello_aggiungi`, `ordini_carrello_quantita`, `richiesta_stato`.
- **Scorte minime** (`#/s14/scorte`): Impostare la scorta minima per prodotto e cosa ordinare quando scende sotto.
  - Chi la usa: Titolare.
  - Passi: 1) Scegli il prodotto (nome nostro), la misura (peso, volume o pezzi) e la scorta minima. 2) Scegli l'articolo da ordinare. 3) Sotto soglia l'articolo entra nel carrello con la quantità preimpostata. 4) L'amministratore conferma o modifica e invia l'ordine.
  - Legge: `fornitori_scheda`, `nomi_nostri`, `scorte_minime`.
  - Funzioni: `scorta_salva`.

### HACCP e Lotti: registri e controlli

- **Libro allergeni** (`#/s15/allergeni`): Libro degli allergeni: ingredienti, allergeni e tracce dei prodotti del Menu.
  - Chi la usa: Titolare.
  - Passi: 1) Pieno = confermato; tratteggiato = proposto dagli ingredienti, da confermare. 2) «Nessun allergene» compare solo se confermato: un dato mancante non vuol dire «nessun allergene». 3) Si conferma in Menu › Prodotti. 4) Scegli «Bozza interna» o «Libro da esporre».
  - Legge: `allergeni`, `menu_prodotti_elenco`, `ricette_ingredienti`.
- **HACCP** (`#/s15/haccp`): Registri e controlli HACCP del laboratorio.
  - Chi la usa: Laboratorio, titolare.
  - Passi: 1) Compila il controllo del giorno. 2) Le anomalie restano visibili e non si nascondono.
  - Legge: `haccp_anomalie`, `haccp_punti`, `haccp_registrazioni`, `haccp_registri`.
  - Scrive: `haccp_registrazioni`.
  - Funzioni: `haccp_anomalia_azione`, `haccp_archivia`, `haccp_punto_salva`, `haccp_registra`, `haccp_rettifica`.
- **Lotti e archivio** (`#/s15/archivio`): Cercare un lotto prodotto o un lotto di un fornitore e vederne scadenza e usi.
  - Chi la usa: Titolare.
  - Passi: 1) Cerca per codice lotto (P…), ricetta, ingrediente, fornitore o numero fattura. 2) Filtra «Scadono entro 3 giorni», «Scaduti», «Scadenza da definire» o «Annullati». 3) Per un lotto fornitore vedi chi lo ha usato (richiamo). 4) Controlla i lotti con origine in XML da verificare.
  - Legge: `fatture_elenco`, `produzioni`, `produzioni_origini`.
- **Smaltimenti** (`#/s15/smaltimenti`): Registrare i prodotti buttati (scaduti, sbagliati, rovinati).
  - Chi la usa: Titolare.
  - Passi: 1) Scegli il prodotto e il motivo. 2) Il prodotto esce dal magazzino e si calcola il valore perso (quantità × prezzo di fattura). 3) Lo spreco compare in Analitiche. 4) Un errore si annulla con il motivo e il prodotto torna in magazzino.
  - Legge: `magazzino_lotti`, `smaltimenti`.
  - Funzioni: `smaltimento_annulla`, `smaltimento_registra`.
- **Etichette** (`#/s15/etichette`): Stampare le etichette dei lotti prodotti.
  - Chi la usa: Titolare.
  - Passi: 1) Scegli il lotto: compaiono solo produzioni registrate. 2) La prima volta è «stampa», le volte dopo «ristampa»: ogni stampa si registra. 3) Si stampa dalla finestra di stampa del dispositivo, scegliendo la stampante delle etichette.
  - Legge: `allergeni`, `etichette_stampe`, `prodotti`, `produzioni`, `produzioni_origini`, `produzioni_schede`, `ricette_ingredienti`.

### HACCP e Lotti: impostazioni

- **Impostazioni HACCP** (`#/s16/impostazioni-haccp`): Vedere cosa c'è già e cosa manca per far funzionare HACCP, scorte e ricette (sola lettura).
  - Chi la usa: Titolare.
  - Passi: 1) Leggi l'elenco. 2) Ogni voce rimanda alla pagina dove si sistema.
  - Legge: `lotti_haccp_stato`.

### Home operativa dei reparti: tablet

- **Home reparti** (`#/s17/home-reparti`): Home operativa dei reparti sul tablet.
  - Chi la usa: Laboratorio (tablet).
  - Passi: 1) Apri la pagina dal tablet del reparto. 2) I passi di questa pagina vanno ancora descritti: il codice non li dichiara.
  - Legge: `lotti_haccp_stato`.

### Menu

- **Catalogo** (`#/s18/prodotti`): Catalogo del Menu: prodotti Qromo e ricette vendibili di Lotti.
  - Chi la usa: Titolare.
  - Passi: 1) Filtra «Prezzi mancanti», «In vendita da completare», «Da revisionare · Qromo» o «Fuori carta». 2) Completa prezzi banco e sala. 3) Per aggiungere una ricetta alla carta usa «Mostra nel Menu» in Lotti. 4) Gli allergeni si confermano qui.
  - Legge: `allergeni`, `menu_categorie`, `menu_prodotti_elenco`, `prodotti`, `ricette_elenco`.
  - Funzioni: `libro_salva_composizione`, `menu_importati_qromo`, `menu_salva_prodotto`.
- **Carta e QR** (`#/s18/carta`): Gestire la carta dei clienti e il QR.
  - Chi la usa: Titolare.
  - Passi: 1) Controlla i prodotti in carta ora e quelli non pubblicati. 2) La carta si aggiorna da sola: compaiono i prodotti visibili nel loro orario (ora italiana) con almeno un prezzo deciso. 3) Apri, copia o stampa la carta e il QR. 4) Gli allergeni si vedono solo se confermati.
  - Legge: `menu_prodotti_elenco`.
  - Funzioni: `carta_pubblica`.
- **Ordini del locale** (`#/s18/ordini-locale`): Gestire gli ordini del locale (banco e sala).
  - Chi la usa: Titolare.
  - Passi: 1) Scegli il giorno. 2) Crea un ordine alla cassa. 3) Fallo avanzare: in corso → pronto → consegnato. 4) Segna come ha pagato o annulla con il motivo: ogni passaggio resta nello storico.
  - Legge: `menu_ordini`, `menu_ordini_righe`, `menu_sale`, `menu_vetrina`.
  - Funzioni: `ordine_crea`, `ordine_pagamento`, `ordine_stato`.

### Colazioni B&B: area del titolare

- **Strutture** (`#/s19/strutture`): Gestire le strutture del B&B, i crediti e i pagamenti SumUp da assegnare.
  - Chi la usa: Titolare.
  - Passi: 1) Crea un nuovo albergatore: compare il link d'invito da mandare per WhatsApp o posta. 2) L'albergatore sceglie il suo PIN: tu non lo vedi mai. 3) Assegna i pagamenti da link senza struttura riconoscibile. 4) Il nome è quello dei link di pagamento: «Ricarica colazioni – nome».
  - Legge: `bb_borsellino`, `bb_ricariche`, `bb_rimborsi`, `bb_strutture`, `sumup_ricariche_da_assegnare`.
  - Funzioni: `bb_struttura_invito`, `bb_struttura_rinomina`.
- **Camere** (`#/s19/camere`): Gestire le camere di ogni struttura.
  - Chi la usa: Titolare.
  - Passi: 1) Aggiungi la camera. 2) Una camera non si cancella: si disattiva. 3) L'albergatore le trova come suggerimento quando crea i QR.
  - Legge: `bb_camere`, `bb_strutture`.
  - Funzioni: `bb_camera_attiva`.
- **Offerte** (`#/s19/offerte`): Definire per ogni menu i prodotti e le bevande che l'albergatore può combinare.
  - Chi la usa: Titolare.
  - Passi: 1) Scegli i prodotti del menu. 2) Si propongono solo le combinazioni che non superano l'importo, ai prezzi banco del Menu. 3) Compaiono solo prodotti segnati per i B&B con prezzo banco deciso.
  - Legge: `bb_offerte_prodotti`, `impostazioni_leggibili`, `menu_prodotti_elenco`.
  - Funzioni: `bb_offerta_imposta`.
- **Ordini del giorno** (`#/s19/ordini-del-giorno`): Vedere cosa hanno scelto gli ospiti, struttura per struttura, e cosa preparare.
  - Chi la usa: Titolare.
  - Passi: 1) Guarda gli ordini asporto del giorno e i pezzi da preparare. 2) I QR non hanno un giorno: valgono finché non si usano.
  - Legge: `bb_asporto`, `bb_voucher`.
  - Funzioni: `bb_tit_asporto_annulla`, `bb_tit_voucher_annulla`.
- **Ricariche** (`#/s19/ricariche`): Controllare le ricariche da verificare, in attesa e i rimborsi da fare.
  - Chi la usa: Titolare.
  - Passi: 1) Apri i bonifici non ancora arrivati, i pagamenti non riconosciuti o con importo diverso e i rimborsi falliti. 2) Il resto sta nella scheda di ogni struttura.
  - Legge: `bb_ricariche`, `bb_rimborsi`.
- **Incassi** (`#/s19/incassi`): Vedere gli incassi del B&B: ricariche accreditate, rimborsi e consumi dei QR.
  - Chi la usa: Titolare.
  - Passi: 1) Leggi i totali dai movimenti del credito (ora italiana). 2) La ricarica è un incasso del bar; il consumo è il credito speso al banco. 3) Fattura o scontrino della ricarica: in attesa della risposta della commercialista.
  - Legge: `bb_borsellino`, `bb_riepilogo_mensile`.
- **Banco** (`#/s19/banco`): Leggere i QR al banco e scalare il credito dell'albergo.
  - Chi la usa: Titolare.
  - Passi: 1) Leggi il QR con la fotocamera. 2) Ogni QR si legge una sola volta: uno già usato o annullato non scala nulla. 3) Per il tablet imposta il PIN del banco (6 cifre) e apri la pagina banco.html.
  - Legge: `bb_voucher`.
- **Impostazioni** (`#/s19/impostazioni-bb`): Regole del servizio colazioni.
  - Chi la usa: Titolare.
  - Passi: 1) Modifica le regole. 2) I QR già creati e gli ordini già fatti non cambiano.
  - Legge: `impostazioni_leggibili`.
  - Funzioni: `bb_impostazione_salva`.

### Colazioni B&B: area dell'albergatore

- **Area dell'albergatore** (`#/s20/area-albergatore`): Controllare cosa vede e usa ogni albergatore.
  - Chi la usa: Titolare.
  - Passi: 1) L'area si apre dal link personale (albergatore.html) con il PIN scelto da lui. 2) Controlla accessi, telefoni collegati, QR e ordini di ogni struttura.
  - Legge: `bb_asporto`, `bb_borsellino`, `bb_notifiche`, `bb_voucher`.
  - Funzioni: `bb_tit_telefoni`, `bb_tit_telefoni_scollega`.

### Colazioni B&B: pagine pubbliche e dell'ospite

- **Pagine dell'ospite** (`#/s21/pagine-ospite`): Pagine pubbliche del servizio colazioni per l'ospite.
  - Chi la usa: Titolare.
  - Passi: 1) L'ospite apre il link del suo buono da telefono, senza account. 2) Mostra il QR al banco; a colazione fatta vede il ringraziamento e, se impostato, il link per la recensione. 3) Controlla indirizzi, recensioni e ultimi buoni.
  - Legge: `bb_voucher`, `impostazioni_leggibili`.
  - Funzioni: `bb_impostazione_salva`.

---

## Appendice B: le 46 Edge Functions

Sono pubblicate su Supabase e coincidono con i sorgenti in `supabase/functions/` del repository vecchio (verificato il 10/12/2026). «JWT sì» = chiede la sessione di un utente ammesso. «JWT no» = si protegge da sola (chiave `x-chiave` del database, PIN, o solo lettura). Le funzioni chiamate dal sito sono segnate «sito». Non se ne cancella nessuna.

| Funzione | Cosa fa | JWT | Chiamata da |
| --- | --- | --- | --- |
| `fattura-xml` | restituisce l'XML originale verificato di una fattura | sì | sito (visualizzatore fattura) |
| `fatture-carica` | riconosce fatture e corrispettivi RT dall'XML e conserva l'originale prima di registrare | sì | sito (Importa, Archivio originali) |
| `originali-link` | link temporanei (10 minuti) per scaricare un originale da Storage | no | da verificare nel sorgente |
| `originali-ingressi-storage` | porta in Storage i nuovi ingressi (job `posta-storage-ingressi`) | no | job |
| `originali-doppi-storage` | toglie dall'archivio le copie doppie certe (10/12/2026) | no | strumento |
| `archivia-originali-drive` | porta in Storage gli originali che stavano su Drive | no | strumento |
| `movimenti-bpm-importa` | importa i movimenti BPM | no | sito (Estratti) |
| `movimenti-online` | carica il CSV «Movimenti C/C On line» come estratto provvisorio | sì | sito |
| `movimenti-online-drive` | legge lo stesso CSV da Drive (job spento) | no | job |
| `estratti-pdf-mensili` | **genera** il PDF mensile Nexi e SumUp (con documenti e accrediti) dall'estratto già caricato e lo conserva in Storage. Non scarica niente da Nexi né da SumUp | no | job mensili |
| `paypal-estratto-pdf` | **genera** il PDF mensile PayPal con le fatture pagate dai dati già arrivati via API | no | job mensile |
| `paypal-sync` | scarica da PayPal movimenti e stati (anche sospesi, negati, stornati) | no | job orario |
| `sumup-sync` | scarica da SumUp transazioni (totali POS) e versamenti | no | job orario |
| `paypal-sandbox-prova` | prova della sandbox PayPal | sì | prova |
| `posta-leggi` | legge la casella in sola lettura (IMAP) dai mittenti attendibili | no | job e sito («Leggi la posta adesso») |
| `posta-parole` | cerca in tutta la posta le parole di `posta_regole`, da qualunque mittente | no | job e sito |
| `cassetto-ricevute` | importa l'elenco «Fatture ricevute» del Cassetto fiscale | no | strumento |
| `fornitori-contatti` | rilegge gli originali delle fatture e salva i dati del cedente | no | strumento |
| `storico-prezzi` | storico dei prezzi d'acquisto | no | strumento |
| `bilanci-importa` | carica le righe di un bilancio «4 sezioni» letto dal PDF | no | strumento |
| `cedolini-dividi` | divide i PDF con più cedolini in uno per persona e periodo (job spento) | no | job |
| `registro-api` | sorgente senza commento iniziale: legge e scrive il registro dei fascicoli (`reg_*`); da leggere prima di toccarla | no | da verificare nel sorgente |
| `ordine-email` | invia l'ordine al fornitore | sì | sito (Ordini) |
| `portale` | portale collaboratori con PIN personale | no | pagina esterna |
| `magazzino-tablet` | magazzino da tablet condiviso con PIN dell'operatore | no | pagina esterna |
| `lotti-web` | lato server della web app dei lotti: la chiave di servizio non va mai al browser | no | pagina esterna |
| `ricette-immagini` | porta le immagini del ricettario da Drive in un contenitore pubblico di Supabase | no | strumento |
| `bb-albergatore` | area dell'albergatore (PIN, sessione 30 minuti) | no | pagina esterna |
| `bb-banco` | banco: lettura del QR ospite, scala il credito una sola volta per QR | sì | sito |
| `bb-banco-tablet` | banco da tablet condiviso (PIN del banco, 10 ore, 5 errori = 15 minuti di blocco) | no | pagina esterna |
| `bb-ricarica-manuale` | ricarica del borsellino con bonifico o contanti | sì | sito |
| `bb-ricarica-sumup` | ricarica con carta tramite SumUp Hosted Checkout | no | sito e job (spento) |
| `bb-ricarica-paypal` | ricarica con PayPal, **solo sandbox** | sì | prova |
| `bb-rimborso` | rimborso di una ricarica, solo titolare, col metodo della ricarica | sì | sito |
| `drive-carica` | carica file su Drive con l'account di servizio | no | strumento |
| `drive-copie` | cestina le copie doppie di Drive (job spento) | no | job |
| `drive-fatture` | lettore di Drive per le fatture, sola lettura | no | giro |
| `drive-estratti` | lettore degli estratti PDF da Drive | no | giro |
| `drive-inventario` | inventario di una cartella di Drive | no | giro |
| `drive-leggi-altri` | legge e-mail, fogli, Word e testo elencati in `altri_da_leggere` | no | giro |
| `drive-leggi-errori` | rilegge i PDF finiti in errore | no | giro |
| `drive-ordina` | ordina il Drive nella cartella ImpresaSemplice | no | giro (spento) |
| `drive-p7m` | apre i `.p7m` e salva il contenuto | no | giro |
| `drive-pdf-prova` | studio: legge un PDF e mostra le celle con posizione | no | strumento |
| `drive-porta-dentro` | porta dentro i file del vecchio Drive che il database non conosce | no | strumento |
| `google-autorizza` | autorizzazione di Google Drive con l'account del titolare | no | strumento |

(46 righe: ogni nome è nella cartella `supabase/functions/`.)

## Appendice C: i 64 job a orario

Sono `cron.job` nel database (35 accesi, 29 spenti il 10/12/2026). Fanno entrare e collegare i dati da soli. Non si cancellano: si spengono con `active = false`. Quelli spenti **restano spenti**.

| Job | Orario | Stato | Chiama |
| --- | --- | --- | --- |
| `assegni-esatti` | `*/15 * * * *` | acceso | assegni_aggancia_esatti |
| `carte-personali-rimborsi` | `*/15 * * * *` | acceso | carte_personali_abbina_rimborsi |
| `cartelle-righe` | `17 * * * *` | acceso | cartelle_righe_leggi |
| `cassa-da-metodo` | `*/10 * * * *` | acceso | fatture_cassa_da_metodo |
| `cassetto-ricevute-collega` | `23 * * * *` | acceso | cassetto_ricevute_collega |
| `causali-da-ricevute` | `12,42 * * * *` | acceso | causali_da_ricevute |
| `cedolini-ratei` | `7-59/30 * * * *` | acceso | cedolini_ratei_leggi |
| `collega-paypal` | `*/15 * * * *` | acceso | banca_collega_paypal |
| `controllo-mattina` | `30 5 * * *` | acceso | controllo_mattina_esegui |
| `elenco-buste-leggi` | `17,47 * * * *` | acceso | elenco_buste_leggi |
| `estratto-nexi-mensile` | `40 4 20 * *` | acceso | estratti-pdf-mensili |
| `estratto-sumup-mensile` | `30 4 5 * *` | acceso | estratti-pdf-mensili |
| `f24-collega-banca` | `31 5 * * *` | acceso | f24_collega_banca |
| `f24-segna-copie` | `23 5 * * *` | acceso | f24_segna_copie |
| `fatture-estere-scadenze` | `25 5 * * *` | acceso | avvisi_fatture_estere |
| `incassi-pos` | `50 * * * *` | acceso | ricalcola_incassi_pos |
| `leggi-cedolini` | `* * * * *` | acceso | leggi_cedolini |
| `leggi-f24` | `*/5 * * * *` | acceso | leggi_f24_quietanze |
| `leggi-f24-modelli` | `1-59/5 * * * *` | acceso | leggi_f24_modelli |
| `leggi-fatture-estere` | `3-59/15 * * * *` | acceso | leggi_fatture_estere |
| `leggi-paypal` | `6-59/15 * * * *` | acceso | leggi_paypal |
| `leggi-sumup` | `15-59/15 * * * *` | acceso | leggi_sumup |
| `leggi-sumup-versamenti` | `17-59/15 * * * *` | acceso | leggi_sumup_versamenti |
| `leggi-verbali-nuovi` | `3-59/10 * * * *` | acceso | leggi_verbali |
| `originali-indicizza-nuovi` | `*/10 * * * *` | acceso | originali_storage_indicizza_nuovi |
| `paypal-estratto-mensile` | `20 4 5 * *` | acceso | paypal-estratto-pdf |
| `paypal-sync` | `11 * * * *` | acceso | paypal-sync |
| `posta-leggi` | `*/5 * * * *` | acceso | posta-leggi |
| `posta-parole` | `2-59/5 * * * *` | acceso | posta-parole |
| `posta-storage-ingressi` | `* * * * *` | acceso | originali-ingressi-storage |
| `registro-aggiorna-fascicoli` | `30 3 * * *` | acceso | reg_aggiorna_fascicoli |
| `riconosci-documenti` | `2-59/5 * * * *` | acceso | riconosci_documenti |
| `sumup-sync` | `41 * * * *` | acceso | sumup-sync |
| `unilav-leggi` | `4-59/10 * * * *` | acceso | unilav_leggi_nuovi |
| `verbali-promemoria-trattenute` | `5-59/10 * * * *` | acceso | chiude i promemoria verbali risolti (SQL nel job) |
| `bb-asporto-scadenze` | `7,22,37,52 * * * *` | spento | bb_asporto_scadenze |
| `bb-ricariche-bonifici` | `*/15 * * * *` | spento | bb_ricarica_riconcilia_bonifici |
| `bb-ricariche-carta` | `*/15 * * * *` | spento | bb-ricarica-sumup |
| `bb-ricariche-link` | `*/15 * * * *` | spento | bb_ricariche_da_link |
| `bb-rimborsi-sumup` | `5,20,35,50 * * * *` | spento | bb_rimborsi_da_sumup |
| `cedolini-dividi` | `9-59/15 * * * *` | spento | cedolini-dividi |
| `censimento-approva` | `*/5 * * * *` | spento | censimento_approva_sicuri |
| `censimento-contenuto` | `* * * * *` | spento | censimento_giro |
| `contabilita-giro` | `*/10 * * * *` | spento | contabilita_giro |
| `drive-copie-cestina` | `* * * * *` | spento | drive-copie |
| `drive-fatture-nuovi` | `*/10 * * * *` | spento | avvia_giro |
| `drive-inventario-dopo-copie` | `*/5 * * * *` | spento | drive_inventario_dopo_copie |
| `drive-inventario-giro` | `* * * * *` | spento | drive_inventario_giro |
| `giro-estratti` | `10 seconds` | spento | avvia_estratti |
| `giro-fatture` | `30 seconds` | spento | avvia_giro |
| `inventario-pdf` | `* * * * *` | spento | avvia_estratti |
| `leggi-carte` | `8-59/15 * * * *` | spento | leggi_carte |
| `leggi-carte-bnl` | `11-59/15 * * * *` | spento | leggi_carte_bnl |
| `leggi-pos` | `13-59/15 * * * *` | spento | leggi_pos |
| `leggi-pos-nexi` | `14-59/15 * * * *` | spento | leggi_pos_nexi |
| `leggi-satispay` | `16-59/15 * * * *` | spento | leggi_satispay |
| `movimenti-online-drive` | `*/15 * * * *` | spento | movimenti-online-drive |
| `ordina-immagini` | `*/2 * * * *` | spento | avvia_ordina |
| `ordina-nuovi` | `*/5 * * * *` | spento | avvia_ordina |
| `ordina-pulizia` | `17 * * * *` | spento | avvia_ordina |
| `ordina-sposta` | `* * * * *` | spento | avvia_ordina |
| `originali-drive-verso-storage` | `3 seconds` | spento | originali_storage_avvia |
| `paypal-estratto-aggiorna` | `20 4 10 * *` | spento | paypal-estratto-pdf |
| `riconosci-cortesia` | `4-59/5 * * * *` | spento | riconosci_cortesia |

Cosa i job **non** fanno (verificato sul codice): `estratto-nexi-mensile` non scarica l'estratto da Nexi, ma crea il PDF dall'estratto caricato dal titolare. `leggi-cedolini` (ogni minuto) non scarica cedolini: controlla l'archivio e riconosce quelli già arrivati dalla posta o dai caricamenti, quindi lavora solo se c'è un file nuovo. `leggi-*` in genere leggono ciò che è già nel gestionale; entrano dal mondo esterno solo `posta-leggi`, `posta-parole`, `paypal-sync`, `sumup-sync` (e, per l'Agenzia, nessuno: il Cassetto si carica a mano).


## Appendice D: il database in numeri (10/12/2026)

| Cosa | Quanti | Nota |
| --- | --- | --- |
| Tabelle in `public` | 356 | sono 359 le righe di `albero_tabelle`: le 3 in più sono `mappa_pagine`, `mappa_pagine_oggetti` (non esistono) e `tributi_elenco_stati` (esiste, ma come vista) |
| Viste | 225 | |
| Funzioni | 613 | |
| Trigger | 70 | |
| Job a orario | 64 (35 accesi) | Appendice C |
| Edge Functions | 46 | Appendice B |
| Righe di `fonti_dati` | 47 | la matrice viva delle fonti (capitolo 4) |
| Originali in Storage | 32.192 | bucket `archivio-originali`, nessun doppio certo rimasto |
| Utenti ammessi | 1 | `utenti_ammessi` |
| Strutture B&B / camere | 3 / 0 | `bb_strutture`, `bb_camere`: le camere le scrive l'albergatore |

Tabelle per ramo dell'albero (`albero_tabelle`): Fisco e tributi 76, Banca e pagamenti 61, Magazzino ricette e laboratorio 47, Personale 41, Documenti e Drive 30, Fatture 17, B&B 15, Prima nota e cassa 15, Sistema 14, Fornitori 13, Veicoli e noleggi 11, Menu e vendita 10, Posta 6, Corrispettivi 3. L'elenco completo con ruolo di ogni tabella si legge sempre dalla vista `albero_elenco`: non si copia qui, perché cambia.


## Appendice E: i nomi esatti che il sito usa nel database

Verificati il 10/12/2026: tutti esistono in `public`. Il sito nuovo li deve usare con questi nomi. Sono 177 funzioni (RPC) e 286 tabelle o viste. `archivio` compare nel codice vecchio ma è il bucket Storage `archivio-originali`, non una tabella.

### E.1 Funzioni (RPC)

`alert_riepilogo`, `ammesso`, `archivio_cerca_testo`, `assegni_carnet_crea`, `assegni_carnet_foto`, `assegni_carnet_stato`, `assegni_genera_carnet`, `assegno_annulla`, `assegno_associa_fattura`, `assegno_compila`, `assegno_conferma`, `assegno_conferma_riconciliazione`, `assegno_dissocia_fattura`, `assegno_emetti`, `assegno_foto`, `assegno_rettifica`, `assegno_sostituisci`, `assegno_storna`, `banca_collega`, `banca_collega_paypal`, `banca_regola_annulla`, `banca_regola_anteprima`, `banca_regola_salva`, `banca_scollega`, `banco_chiusura_registra`, `banco_invia`, `banco_invio_annulla`, `bb_banco_imposta_pin`, `bb_camera_attiva`, `bb_camera_salva`, `bb_impostazione_salva`, `bb_offerta_imposta`, `bb_struttura_aggiorna_anagrafica`, `bb_struttura_crea_anagrafica`, `bb_struttura_fiscali`, `bb_struttura_invito`, `bb_struttura_rinomina`, `bb_tit_asporto_annulla`, `bb_tit_telefoni`, `bb_tit_telefoni_scollega`, `bb_tit_voucher_annulla`, `carta_addebito_dettaglio`, `carta_personale_registra`, `carta_pubblica`, `carte_personali_abbina_rimborsi`, `cassa_crea_link`, `cassa_pasticceria_leggi`, `cassa_pasticceria_salva`, `cassa_revoca_link`, `cassa_riporto_imposta`, `cassa_stampante_leggi`, `cassa_stampante_salva`, `collegamenti_stato`, `conducente_annulla`, `conducente_assegna`, `conducente_chiudi`, `conservazione_salva`, `controllo_giornaliero_avanzamento`, `cose_da_guardare`, `da_caricare`, `dashboard_riepilogo`, `dipendente_anagrafica_salva`, `dipendente_cessa`, `dipendente_nuovo`, `dipendente_pin_genera`, `dipendente_rapporto`, `dipendente_riattiva`, `dipendente_unilav_visto`, `dizionario_conferma`, `etichetta_registra`, `f24_collega_banca_manuale`, `f24_controllo_versamenti`, `f24_interessi_legali_periodi`, `f24_movimenti_candidati`, `f24_ravvedimento_verifica`, `f24_scollega_banca`, `fattura_emessa_corrispettivi`, `fattura_emessa_decidi`, `fattura_estera_autofattura_non_dovuta`, `fattura_estera_registra_autofattura`, `fattura_estera_togli_autofattura`, `finanziaria_riepilogo`, `fonti_dati_stato`, `fornitore_esclusioni_salva`, `fornitore_salva`, `haccp_anomalia_azione`, `haccp_archivia`, `haccp_punto_salva`, `haccp_registra`, `haccp_rettifica`, `incasso_collega`, `incasso_menu_data`, `incasso_scollega`, `lavagna_aggiungi`, `lavagna_annulla`, `libro_salva_composizione`, `listino_collega`, `lotti_associa`, `lotti_escludi`, `lotti_riepilogo_import`, `lotti_rimetti_in_coda`, `lotti_segna_fornitore`, `lotti_sposta_articolo`, `lotti_unisci_nome`, `magazzino_conta_fisica`, `magazzino_preleva`, `mappa_pagine_scrivi`, `menu_importati_qromo`, `menu_nuova_categoria`, `menu_salva_prodotto`, `menu_seleziona_ricetta`, `mese_nota_salva`, `missione_salva`, `missione_stato`, `nota_record_aggiungi`, `nota_record_elimina`, `ordine_annulla`, `ordine_crea`, `ordine_invia`, `ordine_pagamento`, `ordine_stato`, `ordini_carrello_aggiungi`, `ordini_carrello_quantita`, `partitario_associa_bonifico`, `paypal_estratto_documento`, `permessi_conferma_mese`, `permessi_imposta`, `permessi_proponi`, `permessi_regola_imposta`, `posta_stato`, `presenza_codice_imposta`, `presenza_imposta`, `presenza_imposta_periodo`, `presenze_invio_con_riepilogo`, `presenze_riepilogo_mese`, `prima_nota_annulla_manuale`, `prima_nota_inserisci`, `prima_nota_modifica`, `produzione_annulla`, `produzione_conferma_piano`, `produzione_piano`, `protocollo_prove_pratica`, `provvisorio_annulla_conferma`, `provvisorio_conferma_cassa`, `provvisorio_conferma_cassa_multipla`, `provvisorio_conferma_divisione`, `provvisorio_decidi`, `provvisorio_decidi_multipla`, `ricetta_archivio_collega`, `ricetta_archivio_scollega`, `ricetta_fatture_ingrediente`, `ricetta_riscontro_allergeni`, `ricettario_scheda_modifica`, `ricettario_variante_archivia`, `ricettario_variante_crea`, `richiesta_aggiungi`, `richiesta_assenza_crea`, `richiesta_stato`, `rimborso_carte_personali_registra`, `riscossione_collega_rata`, `riscossione_dichiara_rata`, `riscossione_rata_candidati`, `riscossione_scollega_rata`, `scheda_tecnica_salva`, `scorta_salva`, `scritture_genera`, `sede_salva`, `smaltimento_annulla`, `smaltimento_registra`, `timbratura_annulla`, `timbratura_registra`, `timbrature_conferma_presenza`, `timbrature_presenze_mese`, `tributo_fascicolo_salva`, `turni_genera_settimana`, `turno_imposta`, `turno_tipo_salva`

### E.2 Tabelle e viste

`accessi_pin_collaboratori`, `accessi_pin_errori_giorno`, `allergeni`, `anagrafica_collaboratori`, `analitiche_articoli`, `analitiche_mesi`, `analitiche_prezzi`, `archivio_anni`, `archivio_elenco`, `archivio_tipi`, `assegni`, `assegni_banca`, `assegni_candidati_banca`, `assegni_carnet_riepilogo`, `assegni_da_confermare`, `assegni_fatture`, `assegni_non_transitati`, `assegni_numeri_mancanti`, `assegni_prima_nota_provvisoria`, `assegni_prove_storiche`, `assegni_registro`, `assegni_riconciliazioni`, `assegni_salti`, `assegni_serie_rilevate`, `assegni_storico`, `attese_documentali_elenco`, `atti_riscossione`, `avvisi`, `banca_movimenti_spiegati`, `banca_proposte_collegamento`, `banca_regole`, `banca_verifiche_elenco`, `banco_giornata_elenco`, `banco_invii`, `banco_invio_lotti`, `banco_lotti_disponibili`, `banco_vendite_elenco`, `banco_vendite_registrate`, `bb_asporto`, `bb_borsellino`, `bb_camere`, `bb_notifiche`, `bb_offerte_prodotti`, `bb_ricariche`, `bb_riepilogo_mensile`, `bb_rimborsi`, `bb_strutture`, `bb_voucher`, `bilanci_4sezioni_elenco`, `bilanci_depositati_elenco`, `bilancio_conti`, `bilancio_depositato_voci`, `bilancio_verifica`, `bonifici_dipendenti_da_associare`, `bonifici_elenco`, `calcola_f24_modelli`, `calcola_f24_stime`, `calendario_scadenze`, `caricamento_estratti`, `caricamento_stato`, `carte_personali_elenco`, `carte_personali_riepilogo`, `carte_personali_rimborsi_cassa`, `cartelle_stato`, `cassa_riporti`, `cassa_saldo_giornaliero`, `cataloghi_fornitori_articoli`, `cataloghi_fornitori_riepilogo`, `cedolini_elenco`, `cedolini_voci_elenco`, `codici_tributo`, `coerenza_pos_giornaliera`, `collegamenti_bidirezionali`, `collegamenti_riepilogo`, `confronto_prezzi_fornitori`, `conti`, `conti_riepilogo`, `conto_economico_mesi`, `contratti_modelli`, `controlli_coerenza`, `controllo_770`, `controllo_mensile_giorni`, `controllo_mensile_mesi`, `corrispettivi`, `corrispettivi_giorni_senza`, `corrispettivi_iva`, `corrispettivi_mesi`, `d770_quadri`, `dichiarazioni_770_elenco`, `dizionario_proposte`, `documenti`, `documenti_alert_lettura`, `documenti_collegati`, `documenti_originali_storage`, `documenti_personali`, `documenti_posizioni`, `documenti_riferimenti`, `documenti_senza_persona`, `documenti_testo`, `elenco_bonifici_titolare`, `estratti_documenti`, `estratti_elenco`, `estratti_quadratura`, `etichette_stampe`, `f24_banca_collegati`, `f24_banca_movimenti_senza_f24`, `f24_codice_atto`, `f24_elenco`, `f24_righe`, `f24_unici`, `fatture`, `fatture_archivio`, `fatture_archivio_mesi`, `fatture_assegni_proposti`, `fatture_da_collegare_dettaglio`, `fatture_da_pagare`, `fatture_elenco`, `fatture_emesse`, `fatture_emesse_autofatture`, `fatture_emesse_corrispettivo`, `fatture_estere_autofattura_controllo`, `fatture_estere_ravvedimento_proposto`, `fatture_iva`, `fatture_mesi`, `fatture_pagamento_controllo`, `fatture_provvisori`, `fatture_righe`, `ferie_permessi_saldi`, `finanziamenti_soci`, `fonti_dati`, `fornitori_anagrafica`, `fornitori_scheda`, `fornitori_volume_anni`, `haccp_anomalie`, `haccp_punti`, `haccp_registrazioni`, `haccp_registri`, `impostazioni_leggibili`, `incassi_date_storico`, `incassi_operativi`, `incassi_riscontri`, `inps_comunicazioni_elenco`, `inps_dilazioni_elenco`, `inps_dilazioni_rate_stato`, `inps_f24_documenti_elenco`, `inps_f24_riepilogo_annuo`, `iva_credito_catena`, `iva_liquidazioni_versamenti`, `lavagna_magazzino`, `lipe_periodi`, `liste_modifiche`, `listini_elenco`, `lotti_coda`, `lotti_decisioni_import`, `lotti_dichiarazioni_allergeni`, `lotti_dizionario`, `lotti_fornitori_elenco`, `lotti_haccp_stato`, `magazzino_articoli`, `magazzino_conteggi`, `magazzino_lotti`, `magazzino_movimenti`, `magazzino_saldi_canonici`, `mappa_collegamenti`, `mappa_pagine_elenco`, `mappa_snapshot`, `mappa_tabella_pagine`, `mappa_tabelle`, `menu_categorie`, `menu_ordini`, `menu_ordini_righe`, `menu_prodotti_elenco`, `menu_sale`, `menu_vetrina`, `mesi_note`, `missioni`, `mittenti_attendibili`, `movimenti_banca`, `movimenti_soci`, `mutui_addebiti_banca`, `mutui_documenti_elenco`, `mutui_elenco`, `mutui_rate_elenco`, `mutui_rendiconti`, `noleggi_contratti`, `noleggi_costi_verificati`, `noleggi_fatture_targa`, `noleggi_offerte`, `noleggi_pagamenti`, `noleggi_riconciliazione_targa`, `noleggi_veicoli_documenti_elenco`, `noleggi_veicoli_elenco`, `nomi_nostri`, `note_record`, `ordini`, `ordini_carrello`, `ordini_prezzi_ultimi`, `ordini_richieste`, `paghe_bonifici_estratto`, `paghe_cedolini`, `paghe_pagamenti`, `pagopa_pagamenti_elenco`, `partita_doppia_debiti`, `partitario_pagamenti_natura`, `paypal_elenco`, `permessi_mensili_elenco`, `piano_dei_conti_elenco`, `pos_crediti_sumup`, `pos_registri_giorni`, `posta_allegati`, `posta_allegati_conteggi`, `posta_da_leggere`, `posta_messaggi`, `posta_mittenti_scartati`, `posta_regole`, `presenze`, `presenze_codici`, `presenze_consulente_ultimo`, `presenze_invii`, `preventivi_pagamenti`, `previsione_cassa`, `prezzi_acquisto_righe`, `prezzi_acquisto_storico`, `prima_nota`, `prima_nota_cassa_libro`, `prima_nota_prove`, `prima_nota_scarti`, `prima_nota_storico`, `prodotti`, `prodotti_acquistati_costi`, `produzioni`, `produzioni_origini`, `produzioni_schede`, `promemoria_titolare`, `protocollo_pratiche`, `rapporti_dettaglio`, `rapporto_eventi`, `recuperi_acconto_cedolino`, `report_fatture_2026`, `ricette`, `ricette_archivio_collegamenti`, `ricette_elenco`, `ricette_ingredienti`, `ricette_ingredienti_costo`, `ricette_ingredienti_scheda`, `ricette_margini`, `ricette_nutrizione`, `richieste_assenza`, `richieste_documenti`, `riscossione_elenco`, `riscossione_legami_cartella_operativo`, `riscossione_lettere_operativo`, `riscossione_rate_stato`, `riscossione_rateizzi_elenco`, `riscossione_scadenze_f24_operativo`, `riscossione_versamenti_operativo`, `ritenute_fatture`, `ritenute_mese`, `schede_tecniche`, `schede_tecniche_mancanti`, `scorte_minime`, `scritture_righe_elenco`, `scritture_squadrate`, `sedi`, `sistema_code_lettura`, `sistema_database`, `sistema_letture`, `sistema_operazioni`, `sistema_stato_dati`, `sistema_tabelle`, `smaltimenti`, `sumup_ricariche_da_assegnare`, `timbrature`, `tributi_locali_elenco`, `tributi_pagina`, `turni`, `turni_tipi`, `utenti_ammessi_elenco`, `veicoli_conducenti`, `veicoli_conducenti_elenco`, `veicoli_personali`, `verbali_adempimenti_operativo`, `verbali_altri`, `verbali_pec_adempimenti`, `verbali_personali`, `verbali_ricevute_operativo`
