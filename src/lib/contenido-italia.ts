/**
 * Todo el texto del sito Dinvbox Web Italia, in italiano.
 * Estructura identica a la de dinvbox-espana, tradotta e adattata.
 * Tutte le chiavi sono in italiano puro.
 */

export const NAV = [
  { etichetta: 'Fattura', href: '#fattura' },
  { etichetta: 'Controlla', href: '#controlla' },
  { etichetta: 'Cresci', href: '#cresci' },
  { etichetta: 'Risorse', href: '#risorse' },
  { etichetta: 'Contatti', href: '#contatti' },
] as const;

export const HERO = {
  cappello: 'Strumenti tecnologici per la tua attività',
  parolaGira: ['Cresci', 'Crea', 'Fattura', 'Controlla'] as const,
  restoTitolo: 'senza perdere il controllo.',
  introduzione:
    'Fatturazione elettronica, contabilità e gestione documentale in un\'unica piattaforma. ' +
    'Tu ti dedichi al tuo business, noi pensiamo a mantenerlo tutto in regola.',
  chiusura: 'Inizia gratis, senza carta.',
  azione: 'Crea il tuo account gratis',
  azioneSecondaria: 'Scopri Dinvbox',
  nota: 'Senza carta · Senza pensieri · Solo risultati',
} as const;

export const ROTULOS = {
  folio: '01',
  sezione: 'F',
  sede: 'Roma, IT',
  stato: 'Fatturazione elettronica attiva',
} as const;

export const ENLACES = {
  creaAccount: 'https://app.rondo.technology/registro',
  accedi: 'https://app.rondo.technology',
  scopri: '#soluzioni',
} as const;

export const VERBOS = [
  {
    verbo: 'Fattura',
    prodotto: 'Dinvbox Italia',
    titolo: 'Dal documento alla fattura conforme.',
    testo:
      'Preventivi, proforma e fatture in pochi minuti, ognuna conforme all\'Agenzia delle ' +
      'Entrate e verificata prima di arrivare al tuo cliente.',
    da: 'Da 0 €',
    href: '#fattura',
  },
  {
    verbo: 'Controlla',
    prodotto: 'Dinvbox Files',
    titolo: 'Il tuo ERP, sotto controllo.',
    testo: 'Il tuo ERP completo: contabilità, documenti e gestione aziendale in un\'unica piattaforma, con Dinvbox Files per ogni documento al suo posto.',
    da: 'Da 49 €',
    href: '#controlla',
  },
  {
    verbo: 'Cresci',
    prodotto: 'Soluzioni su misura',
    titolo: 'Cresci senza cambiare strumento.',
    testo: 'Soluzioni su misura per la tua azienda.',
    da: 'Su misura',
    href: '#cresci',
  },
] as const;

export const NORMATIVA = {
  cappello: 'Normativa 2026',
  titolo: ['La normativa cambia ogni anno. ', 'Il tuo modo di rispettarla no dovrebbe.'] as const,
  introduzione:
    'La fatturazione elettronica tra imprese segna il passo dei prossimi anni. ' +
    'Con Dinvbox non insegui la legge: la tua fatturazione nasce già conforme, e quando la ' +
    'norma cambia, la piattaforma si aggiorna prima che tocchi a te.',
  sigilli: [
    {
      titolo: 'Fatturazione elettronica attiva',
      testo: 'I tuoi registri di fatturazione, verificabili presso l\'Agenzia delle Entrate.',
    },
    {
      titolo: 'FatturaPA',
      testo: 'Fattura alla pubblica amministrazione senza uscire dalla piattaforma.',
    },
    {
      titolo: 'I tuoi dati, protetti',
      testo: 'GDPR e crittografia. I tuoi dati sono tuoi, anche se te ne vai.',
    },
  ] as const,
  azione: 'Mettiti in regola in 2 minuti',
} as const;

export const PASSI = {
  titolo: 'La tua prima fattura, in tre passi.',
  passi: [
    { titolo: 'Crea il tuo account gratis.', testo: 'Senza carta, in meno di un minuto.' },
    {
      titolo: 'Configura la tua azienda.',
      testo: 'Dati fiscali, logo e catalogo.',
    },
    {
      titolo: 'Emetti e dimentica.',
      testo: 'La tua fattura esce validata e conforme dal primo tentativo.',
    },
  ] as const,
};

export const FAQ = {
  titolo: 'Domande frequenti',
  domande: [
    {
      d: 'Mi serve la carta per iniziare?',
      r: 'No. Crei il tuo account e fatturi. Paghi solo se scegli un piano a pagamento.',
    },
    {
      d: 'Con Dinvbox rispetto la normativa italiana?',
      r:
        'Sì. Ogni fattura viene generata e validata secondo la normativa vigente, e la ' +
        'piattaforma si aggiorna quando la norma cambia.',
    },
    {
      d: 'I miei dati sono al sicuro?',
      r:
        'Sì. GDPR nativo, crittografia e server nell\'UE. I tuoi dati restano tuoi, ' +
        'anche se decidi di lasciarci.',
    },
  ] as const,
};

export const CHIUSURA = {
  titolo: 'Crea, fattura, controlla e crescici. Da oggi.',
} as const;

export const PIEDE = {
  descrittore: 'Strumenti tecnologici per le aziende.',
  motto: 'Sviluppiamo tecnologia fiscale da prima che andasse di moda.',
  colonne: [
    {
      titolo: 'Fattura',
      nota: 'Fatturazione elettronica',
      link: [
        { etichetta: 'Fatturazione', href: '#fattura' },
        { etichetta: 'Prezzi', href: '#prezzi' },
      ],
    },
    {
      titolo: 'Controlla',
      nota: 'Dinvbox Files',
      link: [
        { etichetta: 'Dinvbox Files', href: '#controlla' },
        { etichetta: 'Files', href: '#controlla' },
      ],
    },
    {
      titolo: 'Cresci',
      nota: 'Su misura',
      link: [
        { etichetta: 'Soluzioni su misura', href: '#cresci' },
      ],
    },
    {
      titolo: 'Risorse',
      link: [
        { etichetta: 'Calendario fiscale', href: '#risorse' },
        { etichetta: 'Guide', href: '#risorse' },
        { etichetta: 'Domande frequenti', href: '#faq' },
      ],
    },
    {
      titolo: 'Azienda',
      link: [
        { etichetta: 'Chi siamo', href: '#' },
        { etichetta: 'Contatti', href: '#contatti' },
      ],
    },
    {
      titolo: 'Legale',
      link: [
        { etichetta: 'Termini', href: '#' },
        { etichetta: 'Privacy', href: '#' },
        { etichetta: 'Cookie', href: '#' },
      ],
    },
  ] as const,
  indirizzo: 'Via del Corso 123, Roma, Italia',
  email: 'contatti@dinvbox.it',
  telefono: '+39 06 1234 5678',
} as const;


export const PIANI = [
  {
    nome: 'Free',
    prezzo: '0,00 €',
    periodo: '',
    per: 'Per iniziare e provare senza impegno',
    spedizioni: '3 invii',
    chiavi: ['5 cataloghi', 'Multiazienda', 'Fatturazione elettronica'] as const,
  },
  {
    nome: 'Base',
    prezzo: '12,00 €',
    periodo: '/mese',
    per: 'Per il professionista in attività',
    spedizioni: '10 invii',
    chiavi: ['50 cataloghi', 'Invio via email', 'Proforma'] as const,
  },
  {
    nome: 'Standard',
    prezzo: '30,00 €',
    periodo: '/mese',
    per: 'Per i piccoli team',
    spedizioni: '30 invii',
    chiavi: ['100 cataloghi', 'Multiutente', 'Validazione XML'] as const,
    evidenziato: true,
  },
  {
    nome: 'Premium',
    prezzo: '42,00 €',
    periodo: '/mese',
    per: 'Per aziende con volume',
    spedizioni: '50 invii',
    chiavi: ['Cataloghi illimitati', 'Fatture ricevute', 'Dropbox'] as const,
  },
] as const;

export const PREZZI = {
  titolo: 'Inizia gratis. Cambia piano quando la tua attività lo richiede.',
  azione: 'Inizia con questo piano',
} as const;

export const SITO = {
  titolo: 'Dinvbox Web Italia — Cresci senza perdere il controllo',
  descrizione:
    'Fatturazione elettronica, contabilità e gestione documentale in un\'unica piattaforma. ' +
    'Strumenti per far crescere la tua attività e prendere il controllo delle tue tasse.',
} as const;
