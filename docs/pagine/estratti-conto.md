# Estratti conto (`/estratti-conto`, vecchi `#/s3/estratti-tutti`, `#/s3/conti`, `#/s3/paypal`)

- **Scopo**: i movimenti di ogni conto aperto, per mese o trimestre, con ricerca per testo o importo. In alto solo ciò che manca.
- **Conti**: Banco BPM 5462 (`movimenti_banca` + `banca_movimenti_spiegati`), Carta Nexi 9998 (`carte_movimenti`), PayPal (`paypal_movimenti`), SumUp (`movimenti_sumup`).
- **Copertura**: «Caricato fino al» = ultima data `al` di `estratti_documenti` per quel conto.
- **Archivio** (`/estratti-conto/archivio`): conti e carte chiusi, POS storici; nessun avviso.
- **Scrive**: niente. Un movimento «Da spiegare» porta a «Da collegare».
