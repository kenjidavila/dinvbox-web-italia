import { IntroLogo } from '@/components/intro-logo';
import { SiteItalia } from '@/components/site-italia';

/**
 * Página principal de Dinvbox Web Italia.
 *
 * Flujo:
 *   1. Intro minimalista: solo el logo de Dinvbox Italia sobre fondo claro.
 *   2. El sitio web carga con el globo girando como background atenuado
 *      detrás de todo el contenido.
 */
export default function Page() {
  return (
    <main className="relative">
      <IntroLogo />
      <SiteItalia />
    </main>
  );
}
