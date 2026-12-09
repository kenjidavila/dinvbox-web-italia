import { SiteNav } from './site-nav';
import { SiteHero } from './site-hero';
import { Verbos, Normativa, Pasos, Precios, Preguntas, Cierre } from './site-secciones';
import { SitePie } from './site-pie';

/**
 * El sitio web completo de Dinvbox Web Italia, con la estructura de
 * dinvbox-espana: navegación liquid glass, hero, secciones y pie.
 * Se muestra una vez que termina el ciclo del globo (zoom + explosión).
 */
export function SiteItalia() {
  return (
    <div className="relative bg-[#FEFEFE]">
      <SiteNav />
      <main>
        <SiteHero />
        <Verbos />
        <Normativa />
        <Pasos />
        <Precios />
        <Preguntas />
        <Cierre />
      </main>
      <SitePie />
    </div>
  );
}
