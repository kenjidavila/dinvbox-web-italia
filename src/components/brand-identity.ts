import { BRAND_LOGOS } from '@/particles';

/** Pregunta y saludo, siempre en el MISMO idioma: son una frase, no dos rotulos. */
export interface Phrase {
  question: string;
  greeting: string;
}

/**
 * La leyenda de la casa, en tres tiempos.
 *
 * `lead` es lo que la casa vende, `tail` la credencial que lo respalda y `ask`
 * la pregunta con la que cierra. Van juntos porque son una sola idea contada
 * en tres golpes, y se reparten los colores de la pieza: el azul de la marca
 * para lo que se afirma y para lo que se pregunta, el acento del pais para el
 * inciso de en medio.
 */
export interface Claim {
  lead: string;
  tail: string;
  ask: string;
}

/**
 * La leyenda de la casa, en tres tiempos y por idioma.
 *
 * Los textos son los del cliente, no traducciones automaticas. Estan aqui todos
 * los que ha entregado, incluidos los de filiales que TODAVIA NO tienen
 * logotipo en el ciclo —frances, aleman y luxemburgues—: cuando alguna se de de
 * alta, su leyenda ya esta escrita y basta con apuntar a ella.
 *
 * Nota de registro: el castellano, el italiano y el neerlandes tratan de TU, y
 * el frances, el aleman y el luxemburgues de USTED. Es como vinieron; no se ha
 * tocado, pero conviene saberlo porque el saludo ("Bist du bereit?") si tutea
 * en todas.
 */
export const CLAIMS = {
  /** Ingles internacional: holding y Reino Unido. */
  en: {
    lead: 'Tools to grow your business and take control of your taxes.',
    tail: 'Invoicing electronically since 2009, before it was mandatory.',
    ask: 'Ready to take control?',
  },
  /** Castellano de Espana — "fuese". */
  es: {
    lead: 'Herramientas para hacer crecer tu negocio y tomar el control de tus impuestos.',
    tail: 'Facturando electrónicamente desde 2009, antes de que fuese obligatorio.',
    ask: '¿Listo para tomar el control?',
  },
  /**
   * Castellano de America — "fuera". Es la unica palabra que cambia respecto a
   * `es`, y por eso son dos entradas y no una: escribir "fuese" en Mexico o en
   * Santo Domingo suena a peninsular.
   */
  esAm: {
    lead: 'Herramientas para hacer crecer tu negocio y tomar el control de tus impuestos.',
    tail: 'Facturando electrónicamente desde 2009, antes de que fuera obligatorio.',
    ask: '¿Listo para tomar el control?',
  },
  it: {
    lead: 'Basta aspettare: emetti, ricevi, contabilizzi. Chiudi il mese senza fogli di calcolo.',
    tail: 'Fatturiamo elettronicamente dal 2009, prima che fosse obbligatorio. Per partite IVA e piccole imprese.',
    ask: 'Pronto a vedere i tuoi numeri chiari?',
  },
  nl: {
    lead: 'Tools om je bedrijf te laten groeien en grip te krijgen op je belastingen.',
    tail: 'We factureren al elektronisch sinds 2009, lang voordat het verplicht werd.',
    ask: 'Klaar om de controle te nemen?',
  },
  /**
   * Frances: Francia, Belgica y Luxemburgo. Sin filial con logotipo todavia.
   *
   * El signo de interrogacion va precedido de un espacio fino INSEPARABLE
   * (U+202F), como en las frases de saludo: la tipografia francesa lo exige, y
   * con un espacio normal el signo puede quedarse solo al final de la linea.
   */
  fr: {
    lead: 'Des outils pour développer votre entreprise et prendre le contrôle de vos impôts.',
    tail: 'Nous facturons électroniquement depuis 2009, bien avant que ce ne soit obligatoire.',
    ask: 'Prêt à prendre le contrôle\u202f?',
  },
  /** Aleman: Alemania, Austria y Luxemburgo. Sin filial con logotipo todavia. */
  de: {
    lead: 'Tools, mit denen Ihr Unternehmen wächst und Sie Ihre Steuern im Griff haben.',
    tail: 'Wir stellen seit 2009 elektronisch Rechnungen aus, lange bevor es Pflicht wurde.',
    ask: 'Bereit, die Kontrolle zu übernehmen?',
  },
  /** Luxemburgues. Sin filial con logotipo todavia. */
  lb: {
    lead: 'Tools fir Är Entreprise wuessen ze loossen an Är Steieren am Grëff ze hunn.',
    tail: 'Mir stellen zënter 2009 elektronesch Rechnungen aus, laang ier et obligatoresch gouf.',
    ask: "Prett fir d'Kontroll ze iwwerhuelen?",
  },
} as const;

export interface BrandIdentity {
  /** Frases que se van turnando bajo la marca. */
  phrases: Phrase[];
  /**
   * Segundos que dura cada frase. Solo importa donde hay mas de una: el
   * holding recorre tres idiomas. No bajar de ~5: entre el retardo del saludo
   * y su entrada se van 1.3 s, y con turnos mas cortos la frase se pasa media
   * vida a medio aparecer.
   */
  phraseSeconds: number;
  /** Color del saludo — el acento de la bandera que lleva el logotipo. */
  accent: string;
  /**
   * Los dos colores del filete que corona la leyenda: los que flanquean al
   * blanco en la bandera del pais.
   *
   * Son DOS y no tres porque el del medio es blanco y la pagina tambien: el
   * tramo central no se pinta, se deja de fondo. Es lo mismo que hace el
   * subrayado de los logotipos, y lo que hace la referencia con la bandera
   * italiana — un trazo verde, un hueco y un trazo rojo.
   */
  rule: readonly [string, string];
  /**
   * La leyenda de la casa en el idioma de esta filial.
   *
   * El holding recorre tres idiomas en el saludo pero la leyenda va en INGLES:
   * el saludo son dos palabras y cambiar de idioma cada seis segundos se lee
   * como un guino, mientras que la leyenda son dos frases largas — rotarlas
   * obligaria a releer desde cero cada vez.
   */
  claim: Claim;
}

/** Azul corporativo, muestreado pixel a pixel del propio logotipo. */
export const DINVBOX_BLUE = '#0C376C';

/**
 * Indexado igual que `BRAND_LOGOS`: holding, Espana, Italia, Paises Bajos,
 * Rep. Dominicana, Reino Unido, Mexico.
 *
 * Anadir un pais pide su fichero de logotipo en `assets/logos/`, darlo de alta
 * en `scripts/gen-logos.mjs` y anadir aqui su entrada — el ciclo sale solo a
 * partir de la longitud de estas listas.
 *
 * Nota de idioma: el trato es de TU en todas, para que suene igual de cercano
 * en cualquiera. En frances eso pide `Es-tu prêt`, y el signo de
 * interrogacion va precedido de un espacio fino INSEPARABLE (U+202F): la
 * tipografia francesa lo exige, y con un espacio normal el signo puede
 * quedarse solo al final de la linea.
 */
export const BRAND_IDENTITIES: readonly BrandIdentity[] = [
  {
    // Italia.
    phrases: [{ question: 'Sei pronto?', greeting: 'Benvenuto' }],
    phraseSeconds: 12,
    accent: '#009246',
    rule: ['#009246', '#CE2B37'] as const,
    claim: CLAIMS.it,
  },
];

if (process.env.NODE_ENV !== 'production' && BRAND_IDENTITIES.length !== BRAND_LOGOS.length) {
  // Un desajuste aqui deja logotipos sin frase o frases sin logotipo, y no se
  // nota hasta que el ciclo llega a esa posicion: minutos despues.
  console.warn(
    `brand-identity: hay ${BRAND_LOGOS.length} logotipos y ${BRAND_IDENTITIES.length} identidades. Deben coincidir.`,
  );
}
