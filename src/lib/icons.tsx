import {
  Armchair,
  Bug,
  Droplet,
  Hammer,
  Home,
  Key,
  Leaf,
  Paintbrush,
  Plug,
  Refrigerator,
  Sparkles,
  Truck,
  Wind,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';

/**
 * Maps the `icon` string stored on a ServiceCategory to a Lucide component,
 * with sensible keyword fallbacks so a new category still renders something.
 */
const ICONS: Record<string, LucideIcon> = {
  droplet: Droplet,
  zap: Zap,
  plug: Plug,
  sparkles: Sparkles,
  wind: Wind,
  hammer: Hammer,
  paintbrush: Paintbrush,
  wrench: Wrench,
  leaf: Leaf,
  bug: Bug,
  truck: Truck,
  key: Key,
  armchair: Armchair,
  refrigerator: Refrigerator,
  home: Home,
};

const KEYWORDS: [string, LucideIcon][] = [
  ['plumb', Droplet],
  ['water', Droplet],
  ['electric', Zap],
  ['wiring', Plug],
  ['clean', Sparkles],
  ['ac', Wind],
  ['air', Wind],
  ['cool', Wind],
  ['carpent', Hammer],
  ['wood', Hammer],
  ['paint', Paintbrush],
  ['garden', Leaf],
  ['pest', Bug],
  ['mov', Truck],
  ['appliance', Refrigerator],
  ['furnit', Armchair],
  ['lock', Key],
];

export const categoryIcon = (icon?: string | null, name?: string | null): LucideIcon => {
  if (icon && ICONS[icon.toLowerCase()]) return ICONS[icon.toLowerCase()];

  const haystack = `${name ?? ''} ${icon ?? ''}`.toLowerCase();
  const match = KEYWORDS.find(([keyword]) => haystack.includes(keyword));
  return match ? match[1] : Wrench;
};

/** Deterministic accent per category so colours stay stable across renders. */
const ACCENTS = [
  'bg-sky-50 text-sky-600 ring-sky-100',
  'bg-amber-50 text-amber-600 ring-amber-100',
  'bg-emerald-50 text-emerald-600 ring-emerald-100',
  'bg-violet-50 text-violet-600 ring-violet-100',
  'bg-rose-50 text-rose-600 ring-rose-100',
  'bg-teal-50 text-teal-600 ring-teal-100',
  'bg-indigo-50 text-indigo-600 ring-indigo-100',
  'bg-orange-50 text-orange-600 ring-orange-100',
];

export const categoryAccent = (seed: string): string => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return ACCENTS[hash % ACCENTS.length];
};
