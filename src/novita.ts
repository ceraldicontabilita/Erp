// Le novità del sito nuovo, dalla più recente: una voce per ogni modifica unita, scritta per il titolare.
export type Novita = { data: string; titolo: string; righe: string[] }

export const NOVITA: Novita[] = [
  {
    data: '2026-12-11',
    titolo: 'Otto pagine nuove collegate al database',
    righe: [
      'Fatture ricevute: mese o anno, con lo stato del pagamento e «Mostra solo queste» per quelle da sistemare.',
      'Fatture estere: autofattura e pagamento aziendale (carta, PayPal, banca, SumUp).',
      'Fatture emesse: ai clienti (già nei corrispettivi o in più) e autofatture.',
      'Fornitori: cassa o banca, numero di fatture e ultima fattura.',
      'Corrispettivi: chiusure del mese, con la chiusura fatta il giorno dopo segnata.',
      'Da pagare: fatture aperte divise per «bonifico da trovare», «da decidere», «da verificare».',
      'F24: versati con l’addebito in banca, e i modelli da pagare.',
      'Calendario e scadenze: tutte le scadenze da oggi in poi o passate.',
    ],
  },
  {
    data: '2026-12-11',
    titolo: 'Estratti conto: F24 e fatture al posto di «Da spiegare»',
    righe: [
      'Gli addebiti F24 si leggono «Agenzia delle Entrate · F24 del …» e mostrano la quietanza che li prova, con il ravvedimento se c’è.',
      'I pagamenti che chiudono una fattura mostrano numero e fornitore.',
      'A novembre restano da spiegare solo mutuo, un addebito PayPal e un addebito Leasys.',
    ],
  },
  {
    data: '2026-12-11',
    titolo: 'F24 pagati provati dalla quietanza dell’Agenzia',
    righe: [
      'Un addebito F24 in banca è pagato se il Cassetto fiscale ha la quietanza con il protocollo: il modello non serve.',
      'I 4 addebiti del 18/11/2026 non sono più tra i pagamenti senza F24.',
      'Sanzioni e interessi del ravvedimento si riconoscono dai codici tributo della quietanza.',
    ],
  },
  {
    data: '2026-12-10',
    titolo: 'Fatture Anthropic lette e giorni chiusi il giorno dopo',
    righe: [
      '39 fatture Anthropic del 2026 erano scartate per errore: ora sono tra le fatture estere.',
      'Oggi non chiede più i corrispettivi dei giorni chiusi col giorno dopo: resta solo il 09/12.',
      'Torna l’avviso delle fatture estere senza pagamento collegato: chiede l’estratto della carta.',
    ],
  },
  {
    data: '2026-12-10',
    titolo: 'Estratti conto: solo i pagamenti fatti',
    righe: [
      'Ogni conto mostra solo i pagamenti fatti: a chi, quanto e la fattura o la spiegazione.',
      'Le entrate e le ricariche di PayPal dalla banca non compaiono più.',
      'In alto l’avviso dei pagamenti senza fattura o senza spiegazione, con «Mostra solo questi».',
    ],
  },
  {
    data: '2026-12-10',
    titolo: 'Indirizzo di anteprima e pagina Novità',
    righe: [
      'Il sito nuovo si vede a un suo indirizzo di anteprima e si aggiorna da solo a ogni modifica unita.',
      'Ogni proposta di modifica ha anche un indirizzo di prova, per vederla prima di unirla.',
      'Questa pagina raccoglie cosa cambia, man mano.',
    ],
  },
  {
    data: '2026-12-10',
    titolo: 'Primo sito: accesso, menu, Oggi, Estratti conto, Prima nota',
    righe: [
      'Accesso con email e password, recupero della password.',
      'Menu a 13 sezioni; su telefono barra in basso con Oggi, Carica, Estratti, Pagamenti e Altro.',
      'Oggi: da caricare, da fare, scadenze dei prossimi 15 giorni.',
      'Estratti conto: conto, mese o trimestre, ricerca; in alto solo ciò che manca.',
      'Prima nota cassa, banca e SumUp: saldo iniziale, totale del mese, saldo finale da riportare.',
      'Le pagine non ancora rifatte si aprono nel sito attuale.',
    ],
  },
]
