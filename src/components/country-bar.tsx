'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { setFocus, useFocus, useReducedMotion } from '@/particles';
import { SEDES, COPYRIGHT } from '@/lib/contenido-italia';
import {
  FlagDominican,
  FlagItaly,
  FlagLuxembourg,
  FlagMexico,
  FlagNetherlands,
  FlagSpain,
  FlagUnitedKingdom,
} from './flags';

interface Sede {
  id: string;
  name: string;
  flag: ReactNode;
  lat: number;
  lon: number;
  href?: string;
}

const FLAGS: Record<string, ReactNode> = {
  mx: <FlagMexico />,
  es: <FlagSpain />,
  nl: <FlagNetherlands />,
  do: <FlagDominican />,
  uk: <FlagUnitedKingdom />,
  lu: <FlagLuxembourg />,
  it: <FlagItaly />,
};

const OFFICES: Sede[] = SEDES.map((s) => ({
  id: s.id,
  name: s.name,
  flag: FLAGS[s.id]!,
  lat: s.lat,
  lon: s.lon,
  href: 'href' in s ? s.href : undefined,
}));

const EXPAND_AT = 24;

/**
 * Franja de sedes en cristal líquido (liquid glass), con las 7 sedes del grupo.
 * Italia enlaza a https://app.rondo.technology.
 */
export function CountryBar() {
  const [scrolled, setScrolled] = useState(false);
  const focus = useFocus();
  const reduced = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > EXPAND_AT);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!focus) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFocus(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focus]);

  // Italia navega a app.rondo.technology
  useEffect(() => {
    const href = OFFICES.find((o) => o.id === focus?.id)?.href;
    if (!href) return;
    const id = window.setTimeout(() => {
      window.location.href = href;
    }, reduced ? 400 : 2400);
    return () => window.clearTimeout(id);
  }, [focus, reduced]);

  const expanded = scrolled || focus !== null;

  return (
    <footer
      className={`fixed inset-x-0 bottom-0 z-10 transition-[padding] duration-500 ease-out ${
        expanded ? 'px-3 pb-3 sm:px-5 sm:pb-5' : 'px-4 pb-4 sm:px-6 sm:pb-6'
      }`}
    >
      <div
        className={`relative mx-auto overflow-hidden rounded-[1.5rem] transition-[max-width,padding] duration-500 ease-out sm:rounded-[1.75rem] ${
          expanded
            ? 'max-w-[86rem] px-3 pb-3 pt-4 sm:px-5 sm:pb-4 sm:pt-5'
            : 'max-w-[42rem] px-2.5 pb-2.5 pt-2.5'
        }`}
        style={{
          backdropFilter: 'blur(10px) saturate(150%) brightness(0.3)',
          WebkitBackdropFilter: 'blur(10px) saturate(150%) brightness(0.3)',
          background: 'rgba(12,55,108,0.8)',
          boxShadow: [
            '0 16px 48px -14px rgba(12,55,108,0.4)',
            'inset 0 1px 0 rgba(255,255,255,0.3)',
            'inset 0 -1px 0 rgba(0,0,0,0.25)',
          ].join(', '),
        }}
      >
        <nav aria-label="Sedi Dinvbox">
          <ul
            className={`grid transition-[gap] duration-500 ease-out ${
              expanded
                ? 'grid-cols-4 gap-2 sm:grid-cols-7 sm:gap-2.5'
                : 'grid-cols-7 gap-1.5'
            }`}
          >
            {OFFICES.map((office) => {
              const active = focus?.id === office.id;
              return (
                <li key={office.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFocus(active ? null : office)}
                    className={`flex w-full items-center justify-center rounded-xl ring-1 ring-inset backdrop-blur-[2px] transition-[height,padding,gap,background-color] duration-500 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                      active
                        ? 'bg-white/30 ring-white/60'
                        : 'bg-white/[0.14] ring-white/25 hover:bg-white/[0.24]'
                    } ${
                      expanded
                        ? 'h-[2.875rem] gap-2 px-2.5 sm:gap-2.5 sm:px-3'
                        : 'h-[2.125rem] gap-0 px-1.5'
                    }`}
                  >
                    {office.flag}
                    <span
                      className={`overflow-hidden whitespace-nowrap font-semibold tracking-[-0.01em] text-white transition-[max-width,opacity,margin] duration-500 ease-out ${
                        expanded
                          ? 'ml-0 max-w-[12rem] text-[0.8125rem] opacity-100 sm:text-[0.875rem]'
                          : '-ml-px max-w-0 text-[0.8125rem] opacity-0'
                      }`}
                    >
                      {office.name}
                    </span>
                    {office.href && <span className="sr-only">Vai a {office.name}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div
          className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${
            expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <p className="mt-3.5 text-center text-[0.78125rem] font-medium text-white/70">
              {COPYRIGHT}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
