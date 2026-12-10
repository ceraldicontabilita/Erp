// Il menu del gestionale: unica fonte per menu laterale, barra in basso, pagine d'ingresso, ricerca e «Vedi anche».
// Una pagina che non è qui non esiste. Struttura del capitolo 1A di PROMPT.md.
import {
  Archive,
  BookOpen,
  ChefHat,
  Coffee,
  CreditCard,
  GitCompareArrows,
  Landmark,
  Receipt,
  Scale,
  ShoppingCart,
  Sun,
  Upload,
  Users,
  type LucideIcon,
} from 'lucide-react'

export type Pagina = {
  titolo: string
  /** indirizzo nel sito nuovo */
  percorso: string
  /** indirizzo nel sito vecchio (#/sN/...), per riscrivere i link salvati */
  vecchio?: string
  /** costruita nel sito nuovo; se false si apre la stessa pagina nel sito attuale */
  pronta: boolean
}

export type SottoCategoria = { titolo: string; pagine: Pagina[] }

export type MacroCategoria = {
  id: string
  titolo: string
  frase: string
  icona: LucideIcon
  area: 'contabile' | 'salvia'
  sotto: SottoCategoria[]
}

export const NAVIGAZIONE: MacroCategoria[] = [
  {
    id: 'oggi',
    titolo: 'Oggi',
    frase: 'Cosa serve adesso: da caricare, da decidere, da controllare, scadenze.',
    icona: Sun,
    area: 'contabile',
    sotto: [
      {
        titolo: 'Il quadro del giorno',
        pagine: [
          { titolo: 'Cose da guardare', percorso: '/oggi', vecchio: 's1/cose-da-guardare', pronta: true },
          { titolo: 'Dashboard', percorso: '/oggi/il-quadro-del-giorno/dashboard', vecchio: 's1/dashboard', pronta: false },
          { titolo: 'Alert', percorso: '/oggi/il-quadro-del-giorno/alert', vecchio: 's1/alert', pronta: false },
        ],
      },
      {
        titolo: 'Scadenze',
        pagine: [
          { titolo: 'Calendario e scadenze', percorso: '/oggi/scadenze/calendario-e-scadenze', vecchio: 's6/calendario', pronta: false },
        ],
      },
    ],
  },
  {
    id: 'carica',
    titolo: 'Carica',
    frase: 'Un solo posto per far entrare documenti: file, posta, inserimento a mano.',
    icona: Upload,
    area: 'contabile',
    sotto: [
      {
        titolo: 'Importa documenti',
        pagine: [
          { titolo: 'Importa', percorso: '/carica/importa-documenti/importa', vecchio: 's1/importa', pronta: false },
        ],
      },
      {
        titolo: 'Inserisci a mano',
        pagine: [
          { titolo: 'Inserisci', percorso: '/carica/inserisci-a-mano/inserisci', vecchio: 's1/inserisci', pronta: false },
        ],
      },
      {
        titolo: 'Posta',
        pagine: [
          { titolo: 'Posta in arrivo', percorso: '/carica/posta/posta-in-arrivo', vecchio: 's2/posta', pronta: false },
          { titolo: 'Posta da leggere', percorso: '/carica/posta/posta-da-leggere', vecchio: 's2/posta-parole', pronta: false },
          { titolo: 'Mittenti email attendibili', percorso: '/carica/posta/mittenti-email-attendibili', vecchio: 's10/mittenti', pronta: false },
        ],
      },
    ],
  },
  {
    id: 'estratti-conto',
    titolo: 'Estratti conto',
    frase: 'Qualunque estratto, di qualunque conto o carta, in un posto solo.',
    icona: Landmark,
    area: 'contabile',
    sotto: [
      {
        titolo: 'Tutti gli estratti e tutti i movimenti',
        pagine: [
          { titolo: 'Estratti', percorso: '/estratti-conto', vecchio: 's3/estratti-tutti', pronta: true },
        ],
      },
      {
        titolo: 'Conti correnti',
        pagine: [
          { titolo: 'Conti', percorso: '/estratti-conto?conto=bpm-5462', vecchio: 's3/conti', pronta: true },
        ],
      },
      {
        titolo: 'Carte di credito',
        pagine: [
          { titolo: 'Carte di credito', percorso: '/estratti-conto?conto=nexi-9998', pronta: true },
        ],
      },
      {
        titolo: 'PayPal',
        pagine: [
          { titolo: 'PayPal', percorso: '/estratti-conto?conto=paypal', vecchio: 's3/paypal', pronta: true },
        ],
      },
      {
        titolo: 'SumUp',
        pagine: [
          { titolo: 'SumUp', percorso: '/estratti-conto?conto=sumup', pronta: true },
        ],
      },
      {
        titolo: 'POS',
        pagine: [
          { titolo: 'Archivio: POS, conti e carte chiusi', percorso: '/estratti-conto/archivio', pronta: true },
        ],
      },
    ],
  },
  {
    id: 'acquisti',
    titolo: 'Acquisti e fornitori',
    frase: 'Tutto ciò che si compra: fatture, fornitori, prezzi, noleggi.',
    icona: ShoppingCart,
    area: 'contabile',
    sotto: [
      {
        titolo: 'Fatture ricevute',
        pagine: [
          { titolo: 'Fatture', percorso: '/acquisti/fatture-ricevute/fatture', vecchio: 's2/fatture', pronta: false },
          { titolo: 'Fatture estere', percorso: '/acquisti/fatture-ricevute/fatture-estere', vecchio: 's2/estere', pronta: false },
        ],
      },
      {
        titolo: 'Fornitori',
        pagine: [
          { titolo: 'Fornitori', percorso: '/acquisti/fornitori/fornitori', vecchio: 's2/fornitori', pronta: false },
        ],
      },
      {
        titolo: 'Prezzi e listini',
        pagine: [
          { titolo: 'Righe acquisti', percorso: '/acquisti/prezzi-e-listini/righe-acquisti', vecchio: 's2/righeacquisti', pronta: false },
          { titolo: 'Listini fornitori', percorso: '/acquisti/prezzi-e-listini/listini-fornitori', vecchio: 's2/listini', pronta: false },
          { titolo: 'Cataloghi fornitori', percorso: '/acquisti/prezzi-e-listini/cataloghi-fornitori', vecchio: 's14/cataloghi', pronta: false },
          { titolo: 'Confronto prezzi', percorso: '/acquisti/prezzi-e-listini/confronto-prezzi', vecchio: 's14/comparatore', pronta: false },
        ],
      },
      {
        titolo: 'Noleggi e veicoli',
        pagine: [
          { titolo: 'Fascicoli noleggio', percorso: '/acquisti/noleggi-e-veicoli/fascicoli-noleggio', vecchio: 's8/fascicoli-noleggio', pronta: false },
          { titolo: 'Auto e conducenti', percorso: '/acquisti/noleggi-e-veicoli/auto-e-conducenti', vecchio: 's8/auto-e-conducenti', pronta: false },
          { titolo: 'Verbali dei noleggi', percorso: '/acquisti/noleggi-e-veicoli/verbali-dei-noleggi', vecchio: 's8/verbali-dei-noleggi', pronta: false },
          { titolo: 'Costi dei noleggi', percorso: '/acquisti/noleggi-e-veicoli/costi-dei-noleggi', vecchio: 's8/costi-dei-noleggi', pronta: false },
        ],
      },
    ],
  },
  {
    id: 'vendite',
    titolo: 'Vendite e incassi',
    frase: 'Tutto ciò che si incassa: chiusure di cassa, POS, fatture emesse, banco.',
    icona: Receipt,
    area: 'contabile',
    sotto: [
      {
        titolo: 'Chiusure e cassa',
        pagine: [
          { titolo: 'Corrispettivi', percorso: '/vendite/chiusure-e-cassa/corrispettivi', vecchio: 's2/corrispettivi', pronta: false },
          { titolo: 'Cassa', percorso: '/vendite/chiusure-e-cassa/cassa', vecchio: 's3/cassa', pronta: false },
          { titolo: 'Coerenza POS', percorso: '/vendite/chiusure-e-cassa/coerenza-pos', vecchio: 's3/coerenza', pronta: false },
        ],
      },
      {
        titolo: 'Fatture emesse',
        pagine: [
          { titolo: 'Fatture emesse', percorso: '/vendite/fatture-emesse/fatture-emesse', vecchio: 's2/emesse', pronta: false },
        ],
      },
      {
        titolo: 'Banco e pasticceria',
        pagine: [
          { titolo: 'Banco e vendite', percorso: '/vendite/banco-e-pasticceria/banco-e-vendite', vecchio: 's14/banco', pronta: false },
          { titolo: 'Cassa pasticceria', percorso: '/vendite/banco-e-pasticceria/cassa-pasticceria', vecchio: 's14/cassa-pasticceria', pronta: false },
        ],
      },
    ],
  },
  {
    id: 'pagamenti',
    titolo: 'Pagamenti',
    frase: 'Ciò che si deve pagare e come: scadenze, bonifici, assegni, carte personali.',
    icona: CreditCard,
    area: 'contabile',
    sotto: [
      {
        titolo: 'Da pagare',
        pagine: [
          { titolo: 'Da pagare', percorso: '/pagamenti/da-pagare/da-pagare', vecchio: 's3/pagare', pronta: false },
          { titolo: 'Previsione di cassa', percorso: '/pagamenti/da-pagare/previsione-di-cassa', vecchio: 's3/previsione', pronta: false },
        ],
      },
      {
        titolo: 'Bonifici',
        pagine: [
          { titolo: 'Bonifici', percorso: '/pagamenti/bonifici/bonifici', vecchio: 's3/bonifici', pronta: false },
          { titolo: 'Distinta bonifici', percorso: '/pagamenti/bonifici/distinta-bonifici', vecchio: 's3/distinta-bonifici', pronta: false },
        ],
      },
      {
        titolo: 'Assegni',
        pagine: [
          { titolo: 'Assegni', percorso: '/pagamenti/assegni/assegni', vecchio: 's3/assegni', pronta: false },
          { titolo: 'Carnet', percorso: '/pagamenti/assegni/carnet', vecchio: 's3/carnet', pronta: false },
          { titolo: 'Registro assegni', percorso: '/pagamenti/assegni/registro-assegni', vecchio: 's3/registro-assegni', pronta: false },
        ],
      },
      {
        titolo: 'Carte personali',
        pagine: [
          { titolo: 'Carte personali', percorso: '/pagamenti/carte-personali/carte-personali', vecchio: 's3/cartepers', pronta: false },
        ],
      },
    ],
  },
  {
    id: 'contabilita',
    titolo: 'Prima nota e contabilità',
    frase: 'I libri: prima nota, partita doppia, bilanci, mutui, soci, pacchetto per il commercialista.',
    icona: BookOpen,
    area: 'contabile',
    sotto: [
      {
        titolo: 'Prima nota',
        pagine: [
          { titolo: 'Prima nota', percorso: '/contabilita/prima-nota/prima-nota', vecchio: 's3/registrazioni', pronta: true },
          { titolo: 'Verifica prima nota', percorso: '/contabilita/prima-nota/verifica-prima-nota', vecchio: 's3/verificapn', pronta: false },
        ],
      },
      {
        titolo: 'Scritture e bilanci',
        pagine: [
          { titolo: 'Partita doppia', percorso: '/contabilita/scritture-e-bilanci/partita-doppia', vecchio: 's3/partita-doppia', pronta: false },
          { titolo: 'Piano dei conti', percorso: '/contabilita/scritture-e-bilanci/piano-dei-conti', vecchio: 's4/piano-dei-conti', pronta: false },
          { titolo: 'Bilancio', percorso: '/contabilita/scritture-e-bilanci/bilancio', vecchio: 's4/bilancio', pronta: false },
          { titolo: 'Finanziaria', percorso: '/contabilita/scritture-e-bilanci/finanziaria', vecchio: 's4/finanziaria', pronta: false },
          { titolo: 'Controllo mensile', percorso: '/contabilita/scritture-e-bilanci/controllo-mensile', vecchio: 's4/controllomese', pronta: false },
          { titolo: 'Analitiche', percorso: '/contabilita/scritture-e-bilanci/analitiche', vecchio: 's4/analitiche', pronta: false },
        ],
      },
      {
        titolo: 'Mutui, finanziamenti e soci',
        pagine: [
          { titolo: 'Mutui e finanziamenti', percorso: '/contabilita/mutui-finanziamenti-e-soci/mutui-e-finanziamenti', vecchio: 's4/beni', pronta: false },
          { titolo: 'Dividendi ai soci', percorso: '/contabilita/mutui-finanziamenti-e-soci/dividendi-ai-soci', vecchio: 's4/dividendi', pronta: false },
        ],
      },
      {
        titolo: 'Per il commercialista',
        pagine: [
          { titolo: 'Pacchetto commercialista', percorso: '/contabilita/per-il-commercialista/pacchetto-commercialista', vecchio: 's3/pacchetto', pronta: false },
        ],
      },
    ],
  },
  {
    id: 'riconciliazioni',
    titolo: 'Riconciliazioni',
    frase: 'Tutte le quadrature in un posto solo: ciò che non torna e cosa manca.',
    icona: GitCompareArrows,
    area: 'contabile',
    sotto: [
      {
        titolo: 'Banca',
        pagine: [
          { titolo: 'Da collegare', percorso: '/riconciliazioni/banca/da-collegare', vecchio: 's3/collegare', pronta: false },
          { titolo: 'Riconciliazione banca', percorso: '/riconciliazioni/banca/riconciliazione-banca', vecchio: 's3/riconc', pronta: false },
          { titolo: 'Regole banca', percorso: '/riconciliazioni/banca/regole-banca', vecchio: 's3/regole-banca', pronta: false },
        ],
      },
      {
        titolo: 'Documenti',
        pagine: [
          { titolo: 'Riconciliazione: documenti', percorso: '/riconciliazioni/documenti/riconciliazione-documenti', vecchio: 's3/riconc-documenti', pronta: false },
        ],
      },
      {
        titolo: 'Stipendi',
        pagine: [
          { titolo: 'Riconciliazione: stipendi', percorso: '/riconciliazioni/stipendi/riconciliazione-stipendi', vecchio: 's3/riconc-stipendi', pronta: false },
          { titolo: 'Riconciliazione pagamenti', percorso: '/riconciliazioni/stipendi/riconciliazione-pagamenti', vecchio: 's22/riconciliazione-pagamenti', pronta: false },
        ],
      },
      {
        titolo: 'Estratti',
        pagine: [
          { titolo: 'Verifica estratti', percorso: '/riconciliazioni/estratti/verifica-estratti', vecchio: 's22/verifica-estratti', pronta: false },
          { titolo: 'Riconciliazione estratti', percorso: '/riconciliazioni/estratti/riconciliazione-estratti', vecchio: 's22/riconciliazione-estratti', pronta: false },
          { titolo: 'Prove bancarie', percorso: '/riconciliazioni/estratti/prove-bancarie', vecchio: 's22/prove-bancarie', pronta: false },
          { titolo: 'Acquisizioni bancarie', percorso: '/riconciliazioni/estratti/acquisizioni-bancarie', vecchio: 's22/acquisizioni-bancarie', pronta: false },
        ],
      },
    ],
  },
  {
    id: 'fisco',
    titolo: 'Fisco',
    frase: 'Tributi, cartelle, avvisi bonari, rateizzi, rottamazioni, F24, IVA, INPS, ritenute.',
    icona: Scale,
    area: 'contabile',
    sotto: [
      {
        titolo: 'Tributi',
        pagine: [
          { titolo: 'Tributi', percorso: '/fisco/tributi/tributi', vecchio: 's5/tributi', pronta: false },
        ],
      },
      {
        titolo: 'Cartelle, avvisi e rateizzi',
        pagine: [
          { titolo: 'Avvisi e cartelle', percorso: '/fisco/cartelle-avvisi-e-rateizzi/avvisi-e-cartelle', vecchio: 's5/avvisi', pronta: false },
          { titolo: 'PagoPA', percorso: '/fisco/cartelle-avvisi-e-rateizzi/pagopa', vecchio: 's5/pagopa', pronta: false },
          { titolo: 'Atti amministrativi', percorso: '/fisco/cartelle-avvisi-e-rateizzi/atti-amministrativi', vecchio: 's2/atti', pronta: false },
        ],
      },
      {
        titolo: 'F24 e dichiarazioni',
        pagine: [
          { titolo: 'F24', percorso: '/fisco/f24-e-dichiarazioni/f24', vecchio: 's6/f24', pronta: false },
          { titolo: '770 e dichiarazioni', percorso: '/fisco/f24-e-dichiarazioni/770-e-dichiarazioni', vecchio: 's6/770', pronta: false },
          { titolo: 'IVA', percorso: '/fisco/f24-e-dichiarazioni/iva', vecchio: 's6/iva', pronta: false },
          { titolo: 'INPS', percorso: '/fisco/f24-e-dichiarazioni/inps', vecchio: 's6/inps', pronta: false },
          { titolo: 'Ritenute', percorso: '/fisco/f24-e-dichiarazioni/ritenute', vecchio: 's6/ritenute', pronta: false },
        ],
      },
    ],
  },
  {
    id: 'personale',
    titolo: 'Personale e paghe',
    frase: 'Persone, presenze, paghe e controlli del personale.',
    icona: Users,
    area: 'salvia',
    sotto: [
      {
        titolo: 'Persone',
        pagine: [
          { titolo: 'Anagrafica', percorso: '/personale/persone/anagrafica', vecchio: 's11/anagrafica', pronta: false },
          { titolo: 'Documenti personali', percorso: '/personale/persone/documenti-personali', vecchio: 's11/documenti-personali', pronta: false },
          { titolo: 'Assunzione e contratti', percorso: '/personale/persone/assunzione-e-contratti', vecchio: 's11/contratti', pronta: false },
          { titolo: 'Missioni', percorso: '/personale/persone/missioni', vecchio: 's11/missioni', pronta: false },
        ],
      },
      {
        titolo: 'Presenze',
        pagine: [
          { titolo: 'Foglio presenze', percorso: '/personale/presenze/foglio-presenze', vecchio: 's11/presenze', pronta: false },
          { titolo: 'Turni', percorso: '/personale/presenze/turni', vecchio: 's11/turni', pronta: false },
          { titolo: 'Ferie e permessi', percorso: '/personale/presenze/ferie-e-permessi', vecchio: 's11/ferie', pronta: false },
          { titolo: 'Timbrature', percorso: '/personale/presenze/timbrature', vecchio: 's11/timbrature', pronta: false },
        ],
      },
      {
        titolo: 'Paghe',
        pagine: [
          { titolo: 'Fascicolo paghe', percorso: '/personale/paghe/fascicolo-paghe', vecchio: 's12/fascicolo-paghe', pronta: false },
          { titolo: 'Paghe (netti)', percorso: '/personale/paghe/paghe-netti', vecchio: 's12/cedolini', pronta: false },
          { titolo: '13ª e 14ª', percorso: '/personale/paghe/13a-e-14a', vecchio: 's12/tredicesima', pronta: false },
          { titolo: 'TFR', percorso: '/personale/paghe/tfr', vecchio: 's12/tfr', pronta: false },
          { titolo: 'Calcola F24', percorso: '/personale/paghe/calcola-f24', vecchio: 's12/calcola-f24', pronta: false },
          { titolo: 'Riepilogo salari', percorso: '/personale/paghe/riepilogo-salari', vecchio: 's22/riepilogo-salari', pronta: false },
        ],
      },
      {
        titolo: 'Controlli del personale',
        pagine: [
          { titolo: 'Pannello di controllo', percorso: '/personale/controlli-del-personale/pannello-di-controllo', vecchio: 's22/pannello-hr', pronta: false },
          { titolo: 'Da controllare', percorso: '/personale/controlli-del-personale/da-controllare', vecchio: 's22/da-controllare', pronta: false },
          { titolo: 'Diagnostica', percorso: '/personale/controlli-del-personale/diagnostica', vecchio: 's22/diagnostica-hr', pronta: false },
          { titolo: 'Rapporti finanziari', percorso: '/personale/controlli-del-personale/rapporti-finanziari', vecchio: 's22/rapporti-finanziari', pronta: false },
          { titolo: 'Consulente', percorso: '/personale/controlli-del-personale/consulente', vecchio: 's22/consulente', pronta: false },
          { titolo: 'Documenti azienda', percorso: '/personale/controlli-del-personale/documenti-azienda', vecchio: 's22/documenti-azienda', pronta: false },
          { titolo: 'Impostazioni', percorso: '/personale/controlli-del-personale/impostazioni', vecchio: 's22/impostazioni-hr', pronta: false },
        ],
      },
      {
        titolo: 'Portale dei collaboratori',
        pagine: [
          { titolo: 'Portale collaboratori', percorso: '/personale/portale-dei-collaboratori/portale-collaboratori', vecchio: 's13/portale-collaboratori', pronta: false },
        ],
      },
    ],
  },
  {
    id: 'cucina',
    titolo: 'Cucina e magazzino',
    frase: 'Magazzino, ricette, produzione, lotti e HACCP.',
    icona: ChefHat,
    area: 'salvia',
    sotto: [
      {
        titolo: 'Magazzino',
        pagine: [
          { titolo: 'Fornitori e dizionario', percorso: '/cucina/magazzino/fornitori-e-dizionario', vecchio: 's14/associa', pronta: false },
          { titolo: 'Magazzino', percorso: '/cucina/magazzino/magazzino', vecchio: 's14/magazzino', pronta: false },
          { titolo: 'Carico merci', percorso: '/cucina/magazzino/carico-merci', vecchio: 's14/ricezione', pronta: false },
          { titolo: 'Scorte minime', percorso: '/cucina/magazzino/scorte-minime', vecchio: 's14/scorte', pronta: false },
          { titolo: 'Lavagna magazzino', percorso: '/cucina/magazzino/lavagna-magazzino', vecchio: 's14/lavagna', pronta: false },
          { titolo: 'Ordini', percorso: '/cucina/magazzino/ordini', vecchio: 's14/ordini', pronta: false },
          { titolo: 'Richieste da ordinare', percorso: '/cucina/magazzino/richieste-da-ordinare', vecchio: 's14/richieste', pronta: false },
        ],
      },
      {
        titolo: 'Ricette e produzione',
        pagine: [
          { titolo: 'Ricettario', percorso: '/cucina/ricette-e-produzione/ricettario', vecchio: 's14/ricette', pronta: false },
          { titolo: 'Produzione', percorso: '/cucina/ricette-e-produzione/produzione', vecchio: 's14/produzione', pronta: false },
          { titolo: 'Costi acquistati', percorso: '/cucina/ricette-e-produzione/costi-acquistati', vecchio: 's14/costiacq', pronta: false },
        ],
      },
      {
        titolo: 'Registri e controlli',
        pagine: [
          { titolo: 'Libro allergeni', percorso: '/cucina/registri-e-controlli/libro-allergeni', vecchio: 's15/allergeni', pronta: false },
          { titolo: 'HACCP', percorso: '/cucina/registri-e-controlli/haccp', vecchio: 's15/haccp', pronta: false },
          { titolo: 'Lotti e archivio', percorso: '/cucina/registri-e-controlli/lotti-e-archivio', vecchio: 's15/archivio', pronta: false },
          { titolo: 'Smaltimenti', percorso: '/cucina/registri-e-controlli/smaltimenti', vecchio: 's15/smaltimenti', pronta: false },
          { titolo: 'Etichette', percorso: '/cucina/registri-e-controlli/etichette', vecchio: 's15/etichette', pronta: false },
          { titolo: 'Impostazioni HACCP', percorso: '/cucina/registri-e-controlli/impostazioni-haccp', vecchio: 's16/impostazioni-haccp', pronta: false },
        ],
      },
      {
        titolo: 'Reparti',
        pagine: [
          { titolo: 'Home reparti', percorso: '/cucina/reparti/home-reparti', vecchio: 's17/home-reparti', pronta: false },
        ],
      },
    ],
  },
  {
    id: 'menu-bb',
    titolo: 'Menu e B&B',
    frase: 'Il menu del locale e le colazioni per gli alberghi.',
    icona: Coffee,
    area: 'salvia',
    sotto: [
      {
        titolo: 'Menu',
        pagine: [
          { titolo: 'Catalogo', percorso: '/menu-bb/menu/catalogo', vecchio: 's18/prodotti', pronta: false },
          { titolo: 'Carta e QR', percorso: '/menu-bb/menu/carta-e-qr', vecchio: 's18/carta', pronta: false },
          { titolo: 'Ordini del locale', percorso: '/menu-bb/menu/ordini-del-locale', vecchio: 's18/ordini-locale', pronta: false },
        ],
      },
      {
        titolo: 'B&B: area del titolare',
        pagine: [
          { titolo: 'Strutture', percorso: '/menu-bb/beb-area-del-titolare/strutture', vecchio: 's19/strutture', pronta: false },
          { titolo: 'Camere', percorso: '/menu-bb/beb-area-del-titolare/camere', vecchio: 's19/camere', pronta: false },
          { titolo: 'Offerte', percorso: '/menu-bb/beb-area-del-titolare/offerte', vecchio: 's19/offerte', pronta: false },
          { titolo: 'Ordini del giorno', percorso: '/menu-bb/beb-area-del-titolare/ordini-del-giorno', vecchio: 's19/ordini-del-giorno', pronta: false },
          { titolo: 'Ricariche', percorso: '/menu-bb/beb-area-del-titolare/ricariche', vecchio: 's19/ricariche', pronta: false },
          { titolo: 'Incassi', percorso: '/menu-bb/beb-area-del-titolare/incassi', vecchio: 's19/incassi', pronta: false },
          { titolo: 'Banco', percorso: '/menu-bb/beb-area-del-titolare/banco', vecchio: 's19/banco', pronta: false },
          { titolo: 'Impostazioni', percorso: '/menu-bb/beb-area-del-titolare/impostazioni', vecchio: 's19/impostazioni-bb', pronta: false },
        ],
      },
      {
        titolo: 'B&B: pagine esterne',
        pagine: [
          { titolo: "Area dell'albergatore", percorso: '/menu-bb/beb-pagine-esterne/area-dell-albergatore', vecchio: 's20/area-albergatore', pronta: false },
          { titolo: "Pagine dell'ospite", percorso: '/menu-bb/beb-pagine-esterne/pagine-dell-ospite', vecchio: 's21/pagine-ospite', pronta: false },
        ],
      },
    ],
  },
  {
    id: 'archivio',
    titolo: 'Archivio e impostazioni',
    frase: 'Cercare qualunque documento, controlli e impostazioni del sistema.',
    icona: Archive,
    area: 'contabile',
    sotto: [
      {
        titolo: 'Archivio',
        pagine: [
          { titolo: 'Archivio', percorso: '/archivio/archivio/archivio', vecchio: 's2/archivio', pronta: false },
          { titolo: 'Scheda protocollo', percorso: '/archivio/archivio/scheda-protocollo', vecchio: 's2/protocollo', pronta: false },
        ],
      },
      {
        titolo: 'Controlli',
        pagine: [
          { titolo: 'Controlli e consulente', percorso: '/archivio/controlli/controlli-e-consulente', vecchio: 's9/controlli-e-consulente', pronta: false },
        ],
      },
      {
        titolo: 'Impostazioni',
        pagine: [
          { titolo: 'Novità del sito nuovo', percorso: '/archivio/impostazioni/novita', pronta: true },
          { titolo: 'Utenti e accessi', percorso: '/archivio/impostazioni/utenti-e-accessi', vecchio: 's10/utenti', pronta: false },
          { titolo: 'Collegamenti', percorso: '/archivio/impostazioni/collegamenti', vecchio: 's10/collegamenti', pronta: false },
          { titolo: 'Sistema', percorso: '/archivio/impostazioni/sistema', vecchio: 's10/sistema', pronta: false },
          { titolo: 'Da dove arrivano i dati', percorso: '/archivio/impostazioni/da-dove-arrivano-i-dati', vecchio: 's10/fonti-dati', pronta: false },
        ],
      },
    ],
  },
]

/** Tutte le pagine, con la loro casa. */
export const TUTTE_LE_PAGINE = NAVIGAZIONE.flatMap((macro) =>
  macro.sotto.flatMap((sotto) =>
    sotto.pagine.map((pagina) => ({ ...pagina, macro, sotto }))
  )
)

/** Indirizzo nuovo per un indirizzo del sito vecchio (#/s3/conti, anche con codice pratica). */
export function percorsoDaVecchio(hash: string): string | null {
  const m = /^#\/(s\d+\/[a-z0-9-]+)(?:\/([A-Za-z0-9]{5,25}))?$/.exec(hash)
  if (!m) return null
  const trovata = TUTTE_LE_PAGINE.find((p) => p.vecchio === m[1])
  if (!trovata) return null
  return m[2] && !trovata.percorso.includes('?')
    ? `${trovata.percorso}/${m[2]}`
    : trovata.percorso
}

/** Indirizzo della stessa pagina nel sito attuale, finché il sito nuovo non la copre. */
export const SITO_ATTUALE = 'https://impresasemplice.onrender.com/'
export function indirizzoSitoAttuale(pagina: Pagina): string {
  return pagina.vecchio ? `${SITO_ATTUALE}#/${pagina.vecchio}` : SITO_ATTUALE
}

/** Macro categoria che contiene un indirizzo. */
export function macroDelPercorso(percorso: string): MacroCategoria | undefined {
  const primo = percorso.split(/[/?#]/).filter(Boolean)[0]
  return NAVIGAZIONE.find((m) => m.id === primo)
}

/** Dove porta una sotto categoria: la sua prima pagina pronta, altrimenti la pagina d'ingresso della macro. */
export function percorsoSotto(macro: MacroCategoria, sotto: SottoCategoria): string {
  return sotto.pagine.find((p) => p.pronta)?.percorso ?? `/${macro.id}`
}

/** Pagina d'ingresso della macro: quella pronta con lo stesso indirizzo della macro, oppure l'elenco. */
export function percorsoMacro(macro: MacroCategoria): string {
  const propria = macro.sotto.flatMap((s) => s.pagine).find((p) => p.pronta && p.percorso === `/${macro.id}`)
  return propria ? propria.percorso : `/${macro.id}`
}

/** Le macro categorie della barra in basso su telefono e tablet. */
export const BARRA_IN_BASSO = ['oggi', 'carica', 'estratti-conto', 'pagamenti'] as const
