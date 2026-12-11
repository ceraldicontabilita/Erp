// Tipi delle viste e tabelle lette dal sito, generati dal database (information_schema) il 10/12/2026.
// Si rigenerano con: supabase gen types typescript --project-id qswbzkfyphpzivjogthe (serve il token del progetto).
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

type Vista<R> = { Row: R; Relationships: [] }
// il sito non scrive mai direttamente nelle tabelle: solo funzioni del database
type Tabella<R> = { Row: R; Insert: Record<string, never>; Update: Record<string, never>; Relationships: [] }

export type Database = {
  public: {
    Tables: {
      cassa_riporti: Tabella<{ id: number; anno: number; importo: number; nota: string | null; creato_il: string; annullato_il: string | null; annullato_motivo: string | null }>
      conti: Tabella<{ id: string; banca: string; iban: string; intestazione: string | null; creato_il: string }>
      movimenti_banca: Tabella<{ id: number; estratto_id: string; conto_id: string; riga: number; data_contabile: string; data_valuta: string | null; importo: number; descrizione: string }>
      carte_movimenti: Tabella<{ documento_id: string; ordine: number; carta: string; data: string; descrizione: string; importo: number }>
      paypal_movimenti: Tabella<{ transaction_id: string; data: string; tipo: string | null; controparte: string | null; email: string | null; valuta: string; lordo: number | null; tariffa: number | null; netto: number; fonte: string; documento_id: string | null; movimento_banca_id: number | null; creato_il: string }>
      fatture_estere: Tabella<{ documento_id: string; fornitore: string | null; numero: string | null; data: string | null; totale: number | null; valuta: string | null; estratto_carta_id: string | null; estratto_carta_riga: number | null; paypal_id: string | null; movimento_id: number | null; movimento_sumup_codice: string | null; resoconto_commissioni_id: string | null; pagamento: string | null; metodo_letto: string | null }>
      fatture_emesse: Tabella<{ id: number; numero: string; data: string; tipo_documento: string | null; cessionario_piva: string | null; cessionario_nome: string | null; importo_totale: number | null; file_origine: string | null; nei_corrispettivi: boolean | null }>
      corrispettivi: Tabella<{ id: string; data: string; progressivo: number | null; rilevato_il: string | null; venduto: number | null; imposta: number | null; pagato_contanti: number | null; pagato_elettronico: number | null; documenti_commerciali: number | null }>
      f24_modelli: Tabella<{ id: string; scadenza: string | null; saldo: number | null; personale: boolean | null; non_da_pagare: string | null; creato_il: string | null }>
      movimenti_sumup: Tabella<{ codice: string; data: string; riferimento: string; importo: number; saldo: number | null; fonte: string; creato_il: string }>
    }
    Views: {
      prima_nota_cassa_libro: Vista<{ seq: number | null; data: string | null; tipo: string | null; fornitore: string | null; dettaglio: string | null; entrata: number | null; uscita: number | null; saldo: number | null; nota: string | null; esito: string | null }>
      prima_nota_banca_libro: Vista<{ seq: number | null; movimento_id: number | null; data: string | null; descrizione: string | null; fornitore: string | null; fatture: string | null; entrata: number | null; uscita: number | null; saldo: number | null; assegno_numero: string | null; assegno_id: string | null; assegno_beneficiario: string | null; assegno_fatture: string | null; assegno_foto: string | null; assegno_stato: string | null }>
      prima_nota_sumup_libro: Vista<{ seq: number | null; codice: string | null; data: string | null; descrizione: string | null; dettaglio: string | null; entrata: number | null; uscita: number | null; saldo: number | null }>
      estratti_documenti: Vista<{ gruppo: string | null; societa: string | null; conto: string | null; tipo: string | null; mese: string | null; dal: string | null; al: string | null; dettaglio: string | null; documento_id: string | null; nome_file: string | null; drive_id: string | null }>
      banca_movimenti_spiegati: Vista<{ id: number | null; data_contabile: string | null; importo: number | null; descrizione: string | null; spiegazione: string | null }>
      f24_banca_quietanze_cassetto: Vista<{ movimento_id: number | null; data_contabile: string | null; importo: number | null; protocollo: string | null; data_versamento: string | null; moduli: number | null; protocolli: string[] | null; ravvedimento: boolean | null; codici_ravvedimento: string[] | null; tributi: string[] | null }>
      fatture_pagamento_controllo: Vista<{ id: string | null; numero: string | null; data: string | null; soggetto_id: string | null; denominazione: string | null; partita_iva: string | null; totale: number | null; dovuto: number | null; collegato: number | null; metodo: string | null; stato: string | null; dichiarato: number | null; compensato: number | null; carte_personali: number | null; metodo_valido_dal: string | null; origine_pagamento_storico: string | null }>
      fatture_elenco: Vista<{ id: string | null; verso: string | null; tipo_documento: string | null; nota_credito: boolean | null; numero: string | null; data: string | null; denominazione: string | null; partita_iva: string | null; importo: number | null; imponibile: number | null; imposta: number | null; causale: string | null; nome_file: string | null; drive_id: string | null; documento_id: string | null }>
      fatture_da_pagare: Vista<{ id: string | null; numero: string | null; data: string | null; fornitore: string | null; soggetto_id: string | null; importo: number | null; giorni: number | null; stato: string | null; metodo: string | null; origine_pagamento_storico: string | null }>
      fatture_estere_autofattura_controllo: Vista<{ documento_id: string | null; fornitore: string | null; paese: string | null; numero: string | null; data: string | null; valuta: string | null; totale: number | null; scadenza_integrazione: string | null; tipo_proposto: string | null; autofattura_numero: string | null; autofattura_data: string | null; autofattura_non_dovuta: string | null; stato_autofattura: string | null; giorni_ritardo: number | null }>
      fatture_emesse_autofatture: Vista<{ autofattura_id: number | null; numero: string | null; data: string | null; tipo_documento: string | null; fornitore: string | null; fattura_estera_numero: string | null; fattura_estera_totale: number | null; fattura_estera_valuta: string | null; totale: number | null; stato_autofattura: string | null; stato_xml: string | null }>
      fornitori_scheda: Vista<{ soggetto_id: string | null; denominazione: string | null; partita_iva: string | null; metodo: string | null; escluso_magazzino: boolean | null; cessato: boolean | null; lotti_stato: string | null; ultima_fattura: string | null; n_fatture: number | null; mancanti: string[] | null }>
      f24_elenco: Vista<{ id: string | null; data_versamento: string | null; protocollo: string | null; modello: number | null; saldo: number | null; totale_debito: number | null; totale_credito: number | null; sezioni: string | null; nome_file: string | null }>
      f24_banca_collegati: Vista<{ f24_id: string | null; movimento_id: number | null; certezza: string | null; fonte: string | null; data_contabile: string | null; importo: number | null }>
      calendario_scadenze: Vista<{ origine: string | null; scadenza: string | null; titolo: string | null; importo: number | null; dettaglio: string | null; stato: string | null; giorni: number | null; pagina: string | null }>
    }
    Functions: {
      cose_da_guardare: { Args: Record<string, never>; Returns: Json }
      da_caricare: { Args: Record<string, never>; Returns: Json }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

/** Una voce di «Da caricare» e «Cose da guardare», come la restituiscono da_caricare() e cose_da_guardare(). */
export type Voce = {
  chiave: string
  pagina: string
  titolo: string
  gravita: 'rosso' | 'giallo' | 'info'
  dettaglio: string
  quanti?: number
}
