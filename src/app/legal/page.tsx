import type { Metadata } from 'next';
import Link from 'next/link';
import { COPYRIGHT, PIEDE } from '@/lib/contenido-italia';

export const metadata: Metadata = {
  title: 'Note legali · Dinvbox Italia',
  description:
    'Aviso legal, termini di servizio, recesso e rimborso, privacy (GDPR) e cookie di Dinvbox Italia.',
};

/**
 * Cada sección tiene su ancla propia (`id`): el footer enlaza a /legal#termini,
 * /legal#privacy, /legal#cookie, /legal#recesso y /legal#avviso.
 * Para publicar una sección nueva basta añadir un objeto al array.
 */
const sections: { id: string; title: string; body: string[] }[] = [
  {
    id: 'avviso',
    title: 'Aviso legal',
    body: [
      'In ottemperanza al D.Lgs. 70/2003 (attuazione della direttiva 2000/31/CE sul commercio elettronico) e alla L. 62/2001, si comunicano i dati identificativi del prestatore del servizio:',
      'Denominazione sociale: Dinvbox Holding S.L. · Sede legale: Madrid (Spagna) · P.IVA italiana: da asignar (in corso di registrazione) · PEC: info@pec.dinvbox.it · Email: contatti@dinvbox.it · Tel.: +39 06 1234 5678.',
      'Dinvbox Italia è il sito e il servizio SaaS di fatturazione elettronica e ERP del gruppo Dinvbox, con server e dati ospitati in Unione Europea (VPS Hetzner, Germania).',
      'L\'accesso e l\'uso del sito implicano l\'accettazione dei Termini di servizio e della Privacy. Ci riserviamo di aggiornare questi documenti; le modifiche rilevanti vengono comunicate con almeno 30 giorni di preavviso via email.',
    ],
  },
  {
    id: 'termini',
    title: 'Termini di servizio',
    body: [
      'Dinvbox è un software gestionale con fatturazione elettronica (SdI) integrata. Non sostituisce il commercialista: le Tax e le scadenze fiscali restano responsabilità dell\'utente, che deve verificare i dati prima dell\'invio allo SdI.',
      'L\'account si crea con email e password e richiede il pagamento di un piano (Starter, Contabilità o Business) tramite Stripe. I prezzi sono in euro, IVA esclusa: l\'IVA italiana viene calcolata e aggiunta automaticamente al checkout. Il ciclo annuale si addebita in un\'unica soluzione; quello mensile ogni mese.',
      'Puoi cambiare piano o ciclo da «Mi cuenta»; le modifiche si applicano al ciclo successivo e l\'eventuale ampliamento viene prorated. Puoi cancellare la sottoscrizione in qualsiasi momento dal portale Stripe: l\'accesso resta attivo fino alla fine del periodo già pagato.',
      'In caso di mancato pagamento, Stripe riprova il addebito e ti avvisiamo via email; dopo il periodo di grazia indicato nelle condizioni, la sottoscrizione viene sospesa e i dati conservati per 90 giorni, durante i quali puoi esportarli.',
      'Il servizio viene fornito «così com\'è». Dinvbox non è responsabile di danni indiretti derivanti dall\'uso del software, nei limiti di legge.',
    ],
  },
  {
    id: 'recesso',
    title: 'Recesso e rimborso',
    body: [
      'Ai sensi del D.Lgs. 206/2005 (Codice del consumo), se sei un consumatore hai diritto di recesso entro 14 giorni dall\'acquisto, senza indicarne il motivo, scrivendo a contatti@dinvbox.it.',
      'Il rimborso viene elaborato con lo stesso metodo di pagamento usato, entro 14 giorni dal recesso. Se hai già usato il servizio (emesso fatture, creato l\'ERP), il recesso può essere limitato alle somme non ancora utilizzate, secondo quanto previsto dalla normativa sui servizi digitali.',
      'Per i clienti business (P.IVA) valgono le condizioni contrattuali del piano sottoscritto.',
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy (GDPR)',
    body: [
      'Titolare del trattamento: Dinvbox Holding S.L. (contatti@dinvbox.it). Responsabile della protezione dei dati (DPO): dpo@dinvbox.it.',
      'Trattiamo i dati dell\'account (email, ragione sociale, P.IVA, dati di fatturazione) per erogare il servizio, adempiere agli obblighi fiscali e contabili e gestire i pagamenti. Base giuridica: esecuzione del contratto e obblighi legali (art. 6.1.b e 6.1.c GDPR).',
      'I dati delle fatture elettroniche transitano verso lo SdI tramite l\'intermediario autorizzato InvoiceTronic; le notifiche tornano ai siti dei clienti via webhook firmato. I dati sono ospitati in UE (Hetzner, Germania) e non vengono trasferiti fuori dall\'UE senza garanzie adeguate.',
      'Hai diritto di accesso, rettifica, cancellazione, limitazione, portabilità e opposizione (artt. 15-22 GDPR). Puoi esercitarli da «Mi cuenta» (sezione GDPR) o scrivendo a dpo@dinvbox.it. Hai inoltre diritto di reclamo al Garante per la protezione dei dati personali (garanteprivacy.it).',
    ],
  },
  {
    id: 'cookie',
    title: 'Cookie',
    body: [
      'Questo sito usa solo cookie tecnici necessari al funzionamento (sessione, preferenze di lingua) e, previo consenso, cookie analitici anonimizzati. Non usiamo cookie di profilazione pubblicitaria di terzi.',
      'Puoi gestire o revocare il consenso in qualsiasi momento dalla pagina di preferenze cookie (link in calce) o dalle impostazioni del navegador.',
      'Il portale app.dinvbox.it usa cookie di sessione per l\'accesso e la navigazione multi-tenant; senza di essi il login non funziona.',
    ],
  },
];

export default function LegalPage() {
  return (
    <main className="min-h-screen bg-white text-[#1d1d1f]">
      <header className="border-b border-black/10">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-4">
          <Link href="/" className="text-sm font-semibold tracking-[0.28em] text-[#0B376D]">
            DINVBOX
          </Link>
          <Link href="/" className="text-sm text-black/60 hover:text-black">
            ← Torna al sito
          </Link>
        </div>
      </header>
      <div className="mx-auto max-w-4xl px-5 py-12">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C8102E]">Note legali</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#0B376D] sm:text-4xl">
          Termini, privacy e cookie
        </h1>
        <p className="mt-3 text-sm text-black/60">
          Ultimo aggiornamento: dicembre 2026. Sezioni: aviso legal, termini, recesso, privacy, cookie.
        </p>
        <nav className="mt-6 flex flex-wrap gap-2" aria-label="Sezioni legali">
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="rounded-full border border-black/10 px-3 py-1 text-xs text-black/70 hover:border-[#0B376D] hover:text-[#0B376D]"
            >
              {s.title}
            </a>
          ))}
        </nav>
        {sections.map((s) => (
          <section key={s.id} id={s.id} className="mt-10 scroll-mt-20">
            <h2 className="text-xl font-semibold text-[#0B376D]">{s.title}</h2>
            {s.body.map((p, i) => (
              <p key={i} className="mt-3 text-[15px] leading-7 text-black/80">
                {p}
              </p>
            ))}
          </section>
        ))}
        <footer className="mt-14 border-t border-black/10 pt-6 text-xs uppercase tracking-[0.16em] text-black/40">
          {COPYRIGHT} · {PIEDE.datiLegali}
        </footer>
      </div>
    </main>
  );
}
