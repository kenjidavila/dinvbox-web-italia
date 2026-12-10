import { SiteNav } from './site-nav';
import { GlobeBackground } from './globe-background';
import { SiteHero } from './site-hero';
import { Fatturazione, Erp, Saas, Prezzi, Domande, Chiusura } from './site-secciones';
import { SitePie } from './site-pie';

/**
 * Sitio web completo de Dinvbox (Italia), copy final definitivo.
 * Se muestra tras el ciclo del globo.
 */
export function SiteItalia() {
  return (
    <div className="relative bg-[#FEFEFE]">
      {/* Globo girando como background atenuado detrás de todo */}
      <GlobeBackground />
      <SiteNav />
      <main>
        <SiteHero />
        <Fatturazione />
        <Erp />
        <Saas />
        <Prezzi />
        <Domande />
        <Chiusura />
      </main>
      <SitePie />
    </div>
  );
}
