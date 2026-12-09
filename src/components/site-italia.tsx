import { SiteNav } from './site-nav';
import { SiteHero } from './site-hero';
import { Fatturazione, Erp, Saas, Chiusura } from './site-secciones';
import { SitePie } from './site-pie';
import { CountryBar } from './country-bar';

/**
 * Sitio web completo de Dinvbox (Italia), copy final definitivo.
 * Se muestra tras el ciclo del globo. Incluye franja de sedes del grupo.
 */
export function SiteItalia() {
  return (
    <div className="relative bg-[#FEFEFE]">
      <SiteNav />
      <main>
        <SiteHero />
        <Fatturazione />
        <Erp />
        <Saas />
        <Chiusura />
      </main>
      <SitePie />
      <CountryBar />
    </div>
  );
}
