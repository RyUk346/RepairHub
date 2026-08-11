'use client';

import { motion } from 'framer-motion';
import { ArrowRight, BadgeCheck, Clock3, Search, ShieldCheck, Star } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { EASE } from '@/components/motion';

const POPULAR = ['Leaking tap', 'AC servicing', 'Deep cleaning', 'Wiring fault'];

const TRUST = [
  { Icon: ShieldCheck, label: 'Background-checked pros' },
  { Icon: Clock3, label: 'Same-day availability' },
  { Icon: BadgeCheck, label: 'Fixed, upfront pricing' },
];

const FLOATING = [
  {
    className: 'left-2 top-8 sm:-left-6',
    delay: 0.9,
    body: (
      <>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
          <BadgeCheck className="h-5 w-5" />
        </span>
        <div>
          <p className="text-xs font-semibold text-ink-900">Booking confirmed</p>
          <p className="text-[11px] text-ink-500">Rahim arrives at 10:00</p>
        </div>
      </>
    ),
  },
  {
    className: 'bottom-10 right-2 sm:-right-6',
    delay: 1.1,
    body: (
      <>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-500">
          <Star className="h-5 w-5 fill-amber-400" />
        </span>
        <div>
          <p className="text-xs font-semibold text-ink-900">4.9 average</p>
          <p className="text-[11px] text-ink-500">from 2,400+ jobs</p>
        </div>
      </>
    ),
  },
];

export default function Hero() {
  const [query, setQuery] = useState('');
  const router = useRouter();

  const search = (term?: string) => {
    const value = (term ?? query).trim();
    router.push(value ? `/services?searchTerm=${encodeURIComponent(value)}` : '/services');
  };

  return (
    <section className="relative overflow-hidden bg-white">
      {/* Background wash */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-grid-slate opacity-[0.4]" />
        <div className="absolute inset-x-0 top-0 h-[520px] bg-gradient-to-b from-brand-50/80 via-white to-white" />
        <motion.div
          className="absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full bg-brand-200/35 blur-3xl"
          animate={{ scale: [1, 1.12, 1], opacity: [0.5, 0.75, 0.5] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -left-32 top-40 h-[380px] w-[380px] rounded-full bg-emerald-200/25 blur-3xl"
          animate={{ scale: [1, 1.18, 1], opacity: [0.4, 0.65, 0.4] }}
          transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
        />
      </div>

      <div className="container-page grid items-center gap-14 py-16 lg:grid-cols-2 lg:gap-10 lg:py-24">
        {/* Copy */}
        <div>
          <motion.span
            className="eyebrow"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-600" />
            </span>
            Now serving Dhaka
          </motion.span>

          <motion.h1
            className="h1 mt-5 text-balance"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.08 }}
          >
            Home repairs, handled by{' '}
            <span className="relative whitespace-nowrap">
              <span className="relative z-10 text-brand-600">people you can trust</span>
              <motion.span
                className="absolute -bottom-1 left-0 -z-0 h-3 w-full rounded-full bg-brand-200/60"
                initial={{ scaleX: 0, originX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.7, ease: EASE, delay: 0.7 }}
              />
            </span>
          </motion.h1>

          <motion.p
            className="lede mt-6 max-w-xl"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.18 }}
          >
            Book a vetted plumber, electrician, cleaner or AC technician in under two minutes.
            See the price before you book, and track the job from request to review.
          </motion.p>

          {/* Search */}
          <motion.div
            className="mt-8"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.26 }}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                search();
              }}
              className="flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-lift ring-1 ring-ink-200 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-ink-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="What needs fixing? e.g. leaking tap"
                  className="w-full rounded-xl border-0 bg-transparent py-3 pl-11 pr-4 text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-0"
                />
              </div>
              <button type="submit" className="btn-primary shrink-0 sm:px-7">
                Find a pro <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs text-ink-500">Popular:</span>
              {POPULAR.map((term) => (
                <button
                  key={term}
                  onClick={() => search(term)}
                  className="rounded-full bg-white px-3 py-1 text-xs font-medium text-ink-600 ring-1 ring-ink-200 transition hover:bg-brand-50 hover:text-brand-700 hover:ring-brand-200"
                >
                  {term}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Trust row */}
          <motion.ul
            className="mt-9 flex flex-wrap gap-x-7 gap-y-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            {TRUST.map(({ Icon, label }) => (
              <li key={label} className="flex items-center gap-2 text-sm text-ink-600">
                <Icon className="h-4.5 w-4.5 text-brand-600" />
                {label}
              </li>
            ))}
          </motion.ul>
        </div>

        {/* Image collage */}
        <motion.div
          className="relative"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.2 }}
        >
          <div className="relative aspect-[4/5] w-full max-w-md overflow-hidden rounded-3xl shadow-lift ring-1 ring-ink-200 lg:ml-auto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=900&q=80"
              alt="A technician working on a home electrical panel"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-900/25 to-transparent" />
          </div>

          {FLOATING.map((card, i) => (
            <motion.div
              key={i}
              className={`absolute flex items-center gap-3 rounded-2xl bg-white/95 p-3 shadow-lift ring-1 ring-ink-200 backdrop-blur ${card.className}`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: [0, -8, 0] }}
              transition={{
                opacity: { duration: 0.5, delay: card.delay },
                y: { duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: card.delay },
              }}
            >
              {card.body}
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Bottom CTA strip */}
      <div className="container-page pb-4">
        <Link
          href="/how-it-works"
          className="group inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline"
        >
          See how a booking works
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
