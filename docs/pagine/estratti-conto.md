# Estratti conto (`/estratti-conto`, vecchi `#/s3/estratti-tutti`, `#/s3/conti`, `#/s3/paypal`)

- **Scopo**: i pagamenti fatti da ogni conto aperto, per mese o trimestre, con ricerca per testo o importo. Per ogni pagamento: a chi, quanto, fattura o spiegazione. Niente entrate. In alto l'avviso dei pagamenti senza fattura o senza spiegazione.
- **Conti**: Banco BPM 5462 (`movimenti_banca` + `banca_movimenti_spiegati`), Carta Nexi 9998 (`carte_movimenti` + `fatture_estere` per riga dell'estratto), PayPal (`paypal_movimenti` + `fatture_estere.paypal_id`), SumUp (`movimenti_sumup`).
- **Copertura**: «Caricato fino al» = ultima data `al` di `estratti_documenti` per quel conto.
- **Archivio** (`/estratti-conto/archivio`): conti e carte chiusi, POS storici; nessun avviso.
- **Scrive**: niente. Un movimento «Da spiegare» porta a «Da collegare».
