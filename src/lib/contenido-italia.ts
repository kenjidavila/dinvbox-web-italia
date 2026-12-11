/**
 * COPY FINAL DEFINITIVO — www.dinvbox.it (Dinvbox Web Italia)
 * Todo el texto del sitio en italiano.
 */

// ─── Hero del globo ───
export const HERO_GLOBO = {
  lead: 'Basta aspettare: emetti, ricevi, contabilizzi. Chiudi il mese senza fogli di calcolo.',
  tail: 'Fatturiamo elettronicamente dal 2009, prima che fosse obbligatorio. Per partite IVA e piccole imprese.',
  ask: 'Pronto a vedere i tuoi numeri chiari?',
  question: 'Sei pronto?',
  greeting: 'Benvenuto',
  h1Hidden: 'Dinvbox',
  title: 'Dinvbox',
} as const;

// ─── Franja de sedes ───
export const SEDES = [
  { id: 'mx', name: 'México', lat: 23.6, lon: -102.5 },
  { id: 'es', name: 'España', lat: 40.3, lon: -3.7 },
  { id: 'nl', name: 'Paesi Bassi', lat: 52.2, lon: 5.5 },
  { id: 'do', name: 'Rep. Dominicana', lat: 18.8, lon: -70.2 },
  { id: 'uk', name: 'Londra', lat: 51.5, lon: -0.13 },
  { id: 'lu', name: 'Lussemburgo', lat: 49.8, lon: 6.1 },
  { id: 'it', name: 'Italia', lat: 41.9, lon: 12.5, href: 'https://app.dinvbox.it' },
] as const;

export const COPYRIGHT = '© Dinvbox Copyright 2026. Tutti i diritti riservati';

// ─── Nav ───
export const NAV = [
  { etichetta: 'Fatturazione', href: '#fatturazione' },
  { etichetta: 'ERP', href: '#erp' },
  { etichetta: 'Prezzi', href: '#prezzi' },
  { etichetta: 'Account', href: '#account' },
  { etichetta: 'Contatti', href: '#contatti' },
] as const;

export const ENLACES = {
  creaAccount: 'https://app.dinvbox.it',
  accedi: 'https://app.dinvbox.it',
  scopri: '#fatturazione',
} as const;

// ─── Hero del sitio (después del globo) ───
export const HERO = {
  cappello: 'Fatturazione elettronica e ERP per l\'Italia',
  parolaGira: ['Emetti', 'Ricevi', 'Contabilizza', 'Chiudi'] as const,
  restoTitolo: 'il mese senza fogli di calcolo.',
  introduzione: HERO_GLOBO.lead,
  chiusura: HERO_GLOBO.tail,
  azione: 'Crea il tuo account',
  azioneSecondaria: 'Scopri di più',
  nota: HERO_GLOBO.ask,
} as const;

export const ROTULOS = {
  folio: '01',
  sezione: 'F',
  sede: 'Roma, IT',
  stato: 'SdI attivo',
} as const;

// ─── Sección 2: Fatturazione elettronica ───
export const FATTURAZIONE = {
  kicker: 'Fatturazione elettronica',
  titolo: 'Lo stato di ogni fattura, sempre sotto i tuoi occhi.',
  blocchi: [
    {
      titolo: 'Emetti e dimentica.',
      testo: 'Se lo SdI rifiuta, correggi e reinvii. Senza duplicati.',
    },
    {
      titolo: 'Le fatture dei fornitori arrivano da sole.',
      testo: 'Già registrate, niente email.',
    },
    {
      titolo: 'Sai sempre dove è ogni fattura.',
      testo: 'Tracking + dashboard.',
    },
    {
      titolo: 'Dati fiscali in un posto.',
      testo: 'P.IVA, Codice SDI e PEC. Webhook auto-registrato.',
    },
  ] as const,
} as const;

// ─── Sección 3: L'ERP completo ───
export const ERP = {
  kicker: 'L\'ERP completo',
  titolo: 'Non solo fatture. Tutta la tua azienda, in un posto.',
  gruppi: [
    {
      titolo: 'Vendite',
      punti: ['Fatture, preventivi, proforme', 'Listini EUR', 'Numerazione automatica'],
    },
    {
      titolo: 'Acquisti',
      punti: ['Le passive SdI si contabilizzano da sole'],
    },
    {
      titolo: 'Contabilità',
      punti: ['Libro mastro automatico', 'Anno fiscale automatico'],
    },
    {
      titolo: 'IVA',
      punti: ['22/10/5/4%, esenti, reverse charge', 'Codici Natura pronti'],
    },
    {
      titolo: 'Altro',
      punti: ['Magazzino perpetuo', 'Team con 4 ruoli'],
    },
  ] as const,
} as const;

// ─── Sección 4: Il tuo conto SaaS ───
export const SAAS = {
  kicker: 'Il tuo conto SaaS',
  titolo: 'Il tuo ERP, pronto in pochi minuti.',
  punti: [
    'Alta automatica con P.IVA e codice fiscale',
    'Server e DB per cliente in Europa',
    'Pagamento online',
    'Niente cancellazione automatica',
    'status.dinvbox.it',
  ] as const,
} as const;

// ─── Sección 5: Chiusura ───
export const CHIUSURA = {
  titolo: 'La prossima fattura parte da qui.',
  testo: 'Crea il tuo account: bastano P.IVA e codice fiscale.',
  azione: 'Crea il tuo account',
} as const;

// ─── FAQ ───
export const FAQ = {
  titolo: 'Domande frequenti',
  domande: [
    {
      d: 'Mi serve la carta per iniziare?',
      r: 'No. Crei il tuo account e inizi subito. Paghi solo se scegli un piano a pagamento.',
    },
    {
      d: 'Quanto tempo serve per avere il mio ERP?',
      r: 'Pochi minuti: basta P.IVA e codice fiscale, il sito si crea automaticamente.',
    },
    {
      d: 'I miei dati sono al sicuro?',
      r: 'Sì. Server e database per cliente in Europa, GDPR nativo e niente cancellazione automatica.',
    },
  ] as const,
};

// ─── Pie ───
export const PIEDE = {
  descrittore: 'Fatturazione elettronica e ERP per l\'Italia.',
  motto: 'Fatturiamo elettronicamente dal 2009, prima che fosse obbligatorio.',
  colonne: [
    {
      titolo: 'Fatturazione',
      nota: 'SdI · FatturaPA',
      link: [
        { etichetta: 'Fatturazione elettronica', href: '#fatturazione' },
        { etichetta: 'Stato fatture', href: '#fatturazione' },
        { etichetta: 'Conservazione a norma', href: '#fatturazione' },
        { etichetta: 'Fatture passive (acquisti)', href: '#fatturazione' },
      ],
    },
    {
      titolo: 'ERP',
      nota: 'Vendite · Acquisti · Contabilità',
      link: [
        { etichetta: 'Vendite', href: '#erp' },
        { etichetta: 'Acquisti', href: '#erp' },
        { etichetta: 'Contabilità', href: '#erp' },
        { etichetta: 'Scadenzario', href: '#erp' },
      ],
    },
    {
      titolo: 'Account',
      nota: 'SaaS',
      link: [
        { etichetta: 'Crea account', href: 'https://app.dinvbox.it/registro' },
        { etichetta: 'Accedi', href: 'https://app.dinvbox.it/login' },
        { etichetta: 'Piani e prezzi', href: '#prezzi' },
        { etichetta: 'Domande frequenti', href: '#faq' },
      ],
    },
    {
      titolo: 'Azienda',
      link: [
        { etichetta: 'Chi siamo', href: '#account' },
        { etichetta: 'Contatti', href: '#contatti' },
      ],
    },
    {
      titolo: 'Legale',
      link: [
        { etichetta: 'Termini di servizio', href: '/legal#termini' },
        { etichetta: 'Privacy (GDPR)', href: '/legal#privacy' },
        { etichetta: 'Cookie', href: '/legal#cookie' },
        { etichetta: 'Recesso e rimborso', href: '/legal#recesso' },
        { etichetta: 'Aviso legal', href: '/legal#avviso' },
      ],
    },
  ] as const,
  indirizzo: 'Roma, Italia',
  email: 'contatti@dinvbox.it',
  telefono: '+39 06 1234 5678',
  // Línea de identidad legal (como PIE_IDENTIDAD de ELISE): en Italia conviene
  // publicar la razón social y la P.IVA del prestador (L. 62/2001 / D.Lgs. 70/2003).
  // TODO: completar PIVA con la de la entidad que presta el servicio en Italia.
  datiLegali: 'Dinvbox Holding S.L. · Madrid (ES) · P.IVA IT da asignar · PEC: info@pec.dinvbox.it',
  // Sellos de pago (equivalente a PaymentMarks de ELISE): lo que acepta Stripe Checkout.
  pagamenti: ['Visa', 'Mastercard', 'Apple Pay', 'Google Pay', 'Klarna', 'Amazon Pay', 'Stripe'],
  versione: 'v1.0.0',
} as const;


// ─── Piani e prezzi (alineados a lo que el producto soporta hoy) ───
export const PREZZI = {
  titolo: 'Scegli il piano che cresce con la tua azienda.',
  subtitulo: 'Prezzi in €/mese. Con pagamento annuale paghi 12 mesi e ottieni lo sconto. Con pagamento mensile il prezzo è quello indicato tra parentesi.',
  notaAnnuale: 'Annuale (scontato)',
  notaMensile: 'Mensile',
} as const;

export const PIANI = [
  {
    nome: 'Starter',
    codice: 'basic',
    prezzoAnnuale: '29 €',
    prezzoMensile: '35 €',
    totaleAnnuale: '348 €/anno (invece di 420 €)',
    per: 'Per la piccola attività che inizia a fatturare in digitale.',
    funzionalita: [
      'Fatturazione elettronica attiva e passiva (SdI)',
      'Conservazione a norma',
      'Prima nota e scadenzario',
      '1 azienda · 2 utenti',
    ] as const,
  },
  {
    nome: 'Contabilità',
    codice: 'contabilita',
    prezzoAnnuale: '59 €',
    prezzoMensile: '69 €',
    totaleAnnuale: '708 €/anno (invece di 828 €)',
    per: 'Il pacchetto principale per chi tiene la contabilità in casa.',
    funzionalita: [
      'Partita doppia e registri IVA',
      'Registri IVA (vendite/acquisti) e report di liquidazione',
      'LIPE e F24 · in arrivo',
      'Conciliazione bancaria e bilanci',
      'Accesso del commercialista · fino a 5 utenti',
    ] as const,
    evidenziato: true,
  },
  {
    nome: 'Business',
    codice: 'business',
    prezzoAnnuale: '99 €',
    prezzoMensile: '119 €',
    totaleAnnuale: '1.188 €/anno (invece di 1.428 €)',
    per: 'Per chi ha più volume, magazzino e più aziende.',
    funzionalita: [
      'Magazzino e maggiore volume',
      'API e permessi avanzati',
      'Supporto telefonico',
      'Condizioni speciali multi-azienda',
    ] as const,
  },
] as const;

export const SITO = {
  titolo: 'Dinvbox',
  descrizione: HERO_GLOBO.lead,
} as const;
