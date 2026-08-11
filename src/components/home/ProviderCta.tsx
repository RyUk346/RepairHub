'use client';

import { ArrowRight, CalendarRange, TrendingUp, Wallet } from 'lucide-react';
import Link from 'next/link';
import { Reveal, Stagger } from '@/components/motion';

const PERKS = [
  { Icon: Wallet, title: 'Keep what you earn', body: 'You set your own base price for every service you list.' },
  { Icon: CalendarRange, title: 'Work when you want', body: 'Accept or decline each request. Nothing is assigned to you.' },
  { Icon: TrendingUp, title: 'Build a real reputation', body: 'Ratings come from completed jobs only, so good work compounds.' },
];

export default function ProviderCta() {
  return (
    <section className="section bg-white">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-3xl bg-ink-900 px-6 py-14 sm:px-12 lg:px-16">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-600/25 blur-3xl" />
            <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-emerald-500/15 blur-3xl" />
          </div>

          <div className="relative grid gap-12 lg:grid-cols-2 lg:items-center">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-200 ring-1 ring-inset ring-white/15">
                For professionals
              </span>
              <h2 className="mt-5 font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
                Got a trade? Put it in front of thousands of households.
              </h2>
              <p className="mt-4 max-w-lg leading-relaxed text-ink-300">
                Publish your services, set your own prices, and let customers come to you.
                No monthly fee, no lead-buying — you just manage the jobs you accept.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/register" className="btn-white group">
                  Join as a provider
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/how-it-works#providers"
                  className="btn border border-white/20 text-white hover:bg-white/10"
                >
                  How it works
                </Link>
              </div>
            </Reveal>

            <Stagger className="space-y-4" stagger={0.1}>
              {PERKS.map((perk) => (
                <Stagger.Item key={perk.title}>
                  <div className="flex items-start gap-4 rounded-2xl bg-white/5 p-5 ring-1 ring-inset ring-white/10">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-600/20 text-brand-300">
                      <perk.Icon className="h-5 w-5" strokeWidth={1.9} />
                    </span>
                    <div>
                      <p className="font-semibold text-white">{perk.title}</p>
                      <p className="mt-1 text-sm text-ink-400">{perk.body}</p>
                    </div>
                  </div>
                </Stagger.Item>
              ))}
            </Stagger>
          </div>
        </div>
      </div>
    </section>
  );
}
