import type { ReactElement } from 'react';

// Banderas dibujadas a mano en SVG. Los emoji de bandera (🇲🇽, 🇪🇸…) no se
// pintan en Windows —salen como dos letras— y dependen de la fuente del
// sistema, asi que no sirven para una barra de marca. Estas son
// esquematicas a proposito: a 22px de ancho el escudo no se distingue.

const VIEW = '0 0 60 40';

function Flag({ children }: { children: ReactElement }) {
  return (
    <svg
      viewBox={VIEW}
      className="h-[1.05rem] w-[1.575rem] shrink-0 rounded-[2px]"
      role="presentation"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/** Tricolor de tres franjas iguales. `dir` decide si van en vertical u horizontal. */
function Tricolor({ colors, dir }: { colors: [string, string, string]; dir: 'v' | 'h' }) {
  return (
    <Flag>
      <g>
        {colors.map((c, i) =>
          dir === 'v' ? (
            <rect key={c + i} x={i * 20} y={0} width={20} height={40} fill={c} />
          ) : (
            <rect key={c + i} x={0} y={i * (40 / 3)} width={60} height={40 / 3} fill={c} />
          ),
        )}
      </g>
    </Flag>
  );
}

export function FlagMexico() {
  return <Tricolor dir="v" colors={['#006847', '#FFFFFF', '#CE1126']} />;
}

export function FlagNetherlands() {
  return <Tricolor dir="h" colors={['#AE1C28', '#FFFFFF', '#21468B']} />;
}

export function FlagLuxembourg() {
  return <Tricolor dir="h" colors={['#ED2939', '#FFFFFF', '#00A1DE']} />;
}

/** España: rojo / amarillo (doble alto) / rojo. */
export function FlagSpain() {
  return (
    <Flag>
      <g>
        <rect width={60} height={40} fill="#AA151B" />
        <rect y={10} width={60} height={20} fill="#F1BF00" />
      </g>
    </Flag>
  );
}

/** República Dominicana: cuatro cuarteles alternos partidos por una cruz blanca. */
export function FlagDominican() {
  return (
    <Flag>
      <g>
        <rect width={30} height={20} fill="#002D62" />
        <rect x={30} width={30} height={20} fill="#CE1126" />
        <rect y={20} width={30} height={20} fill="#CE1126" />
        <rect x={30} y={20} width={30} height={20} fill="#002D62" />
        <path d="M30 0V40M0 20H60" stroke="#FFFFFF" strokeWidth={7} />
      </g>
    </Flag>
  );
}

/** Reino Unido: aspas blancas y rojas sobre azul, mas la cruz de San Jorge. */
export function FlagUnitedKingdom() {
  return (
    <Flag>
      <g>
        <rect width={60} height={40} fill="#012169" />
        <path d="M0 0L60 40M60 0L0 40" stroke="#FFFFFF" strokeWidth={8} />
        <path d="M0 0L60 40M60 0L0 40" stroke="#C8102E" strokeWidth={4} />
        <path d="M30 0V40M0 20H60" stroke="#FFFFFF" strokeWidth={13} />
        <path d="M30 0V40M0 20H60" stroke="#C8102E" strokeWidth={7} />
      </g>
    </Flag>
  );
}

export function FlagItaly() {
  return <Tricolor dir="v" colors={['#009246', '#FFFFFF', '#CE2B37']} />;
}
