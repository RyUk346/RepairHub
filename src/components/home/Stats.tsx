'use client';

import { Briefcase, Star, Users, Wrench } from 'lucide-react';
import { Counter, Reveal, Stagger } from '@/components/motion';

type StatsProps = {
  services: number;
  providers: number;
};

export default function Stats({ services, providers }: StatsProps) {
  const items = [
    { Icon: Briefcase, value: Math.max(services, 1), suffix: '+', label: 'Services listed' },
    { Icon: Users, value: Math.max(providers, 1), suffix: '+', label: 'Verified providers' },
    { Icon: Wrench, value: 2400, suffix: '+', label: 'Jobs completed' },
    { Icon: Star, value: 49, suffix: '', label: 'Average rating', format: (n: number) => (n / 10).toFixed(1) },
  ];

  return (
    <section className="relative overflow-hidden bg-brand-700 py-16 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.14),transparent_55%),radial-gradient(circle_at_80%_80%,rgba(255,255,255,0.1),transparent_55%)]" />

      <div className="container-page relative">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">
            Trusted by households across Dhaka
          </h2>
          <p className="mt-3 text-brand-100">
            Numbers pulled live from the platform, alongside our all-time totals.
          </p>
        </Reveal>

        <Stagger className="mt-12 grid grid-cols-2 gap-8 lg:grid-cols-4" stagger={0.1}>
          {items.map((item) => (
            <Stagger.Item key={item.label} className="text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-white/12 ring-1 ring-white/20">
                <item.Icon className="h-6 w-6" strokeWidth={1.9} />
              </span>
              <p className="mt-4 font-display text-3xl font-bold sm:text-4xl">
                {item.format ? (
                  <>
                    {item.format(item.value)}
                    <span className="text-brand-200">/5</span>
                  </>
                ) : (
                  <Counter value={item.value} suffix={item.suffix} />
                )}
              </p>
              <p className="mt-1 text-sm text-brand-100">{item.label}</p>
            </Stagger.Item>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
