# Prima nota (`/contabilita/prima-nota/prima-nota`, vecchio `#/s3/registrazioni`)

- **Scopo**: il libro di cassa, banca e SumUp, mese per mese, come nei gestionali contabili (Odoo, OCA `l10n_it_prima_nota_cassa`).
- **Schema**: saldo iniziale (riporto = saldo finale del mese prima; a gennaio il riporto di `cassa_riporti`) → righe con data, entrate, uscite, saldo progressivo → totale del mese → saldo finale a riportare.
- **Legge**: viste `prima_nota_cassa_libro`, `prima_nota_banca_libro`, `prima_nota_sumup_libro`, tabella `cassa_riporti`. Il saldo progressivo lo calcola il database.
- **Controlli**: saldo iniziale + entrate − uscite = saldo finale; saldo di cassa sotto zero; mese di cassa senza corrispettivi.
- **Prova di accettazione**: 311 giorni del 2026 su 311 con saldo uguale al sito vecchio (stessa vista, confronto con `cassa_saldo_giornaliero` il 10/12/2026).
- **Scrive**: niente (l'inserimento a mano resta in Carica › Inserisci).
