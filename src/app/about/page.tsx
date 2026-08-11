'use client';

import { Award, HeartHandshake, ShieldCheck, Sparkles, Target, Users } from 'lucide-react';
import Link from 'next/link';
import { Counter, Reveal, Stagger } from '@/components/motion';
import { SectionHeading } from '@/components/ui';

const VALUES = [
  {
    Icon: ShieldCheck,
    title: 'Verify before we list',
    body: 'Identity documents and trade credentials are checked before a provider profile ever goes live. Verification is a badge you earn, not a setting you toggle.',
  },
  {
    Icon: Target,
    title: 'Price it upfront',
    body: 'Every listing carries a base price and a typical duration. No doorstep haggling, no quote that doubles once the job starts.',
  },
  {
    Icon: HeartHandshake,
    title: 'Reviews you can believe',
    body: 'A review can only be written by the customer whose booking was marked complete. One booking, one review — so ratings cannot be manufactured.',
  },
  {
    Icon: Users,
    title: 'Fair to both sides',
    body: 'Providers set their own prices and choose which jobs to take. We do not sell leads or auto-assign work.',
  },
];

const MILESTONES = [
  { year: '2023', title: 'The frustrating leak', body: 'Founded after a burst pipe took four days and three no-shows to fix. We thought booking a plumber should be no harder than booking a table.' },
  { year: '2024', title: 'First 100 providers', body: 'Started in Dhanmondi with plumbers and electricians, then added cleaning and AC work as customers kept asking for them.' },
  { year: '2025', title: 'Tracked jobs launch', body: 'Introduced end-to-end job status so customers stopped having to phone and ask "is someone coming?"' },
  { year: '2026', title: 'City-wide', body: 'Now covering all of Dhaka across six trades, with verified reviews on every completed booking.' },
];

const TEAM = [
  { name: 'Sadia Rahman', role: 'Co-founder & CEO', seed: 'Sadia Rahman' },
  { name: 'Imran Chowdhury', role: 'Co-founder & CTO', seed: 'Imran Chowdhury' },
  { name: 'Nabila Haque', role: 'Head of Provider Trust', seed: 'Nabila Haque' },
  { name: 'Rifat Karim', role: 'Head of Operations', seed: 'Rifat Karim' },
];

const avatar = (seed: string) =>
  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(seed)}&backgroundType=gradientLinear&fontWeight=600`;

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-ink-200 bg-ink-50">
        <div className="pointer-events-none absolute inset-0 bg-grid-slate opacity-40" />
        <div className="container-page relative py-16 sm:py-24">
          <Reveal className="mx-auto max-w-3xl text-center">
            <span className="eyebrow">
              <Sparkles className="h-3.5 w-3.5" /> About RepairHub
            </span>
            <h1 className="h1 mt-5 text-balance">
              We started because getting a plumber shouldn&apos;t take four days
            </h1>
            <p className="lede mx-auto mt-6 max-w-2xl text-balance">
              RepairHub exists to make home repair boringly reliable — a known price,
              a named professional, and a job you can watch progress from your phone.
            </p>
          </Reveal>

          <Stagger className="mt-14 grid grid-cols-2 gap-6 sm:grid-cols-4" stagger={0.09}>
            {[
              { value: 2400, suffix: '+', label: 'Jobs completed' },
              { value: 180, suffix: '+', label: 'Active providers' },
              { value: 6, suffix: '', label: 'Trades covered' },
              { value: 96, suffix: '%', label: 'Rated 4★ or above' },
            ].map((stat) => (
              <Stagger.Item key={stat.label} className="text-center">
                <p className="font-display text-3xl font-bold text-brand-700 sm:text-4xl">
                  <Counter value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="mt-1 text-sm text-ink-600">{stat.label}</p>
              </Stagger.Item>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Story + image */}
      <section className="section">
        <div className="container-page grid gap-12 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <div className="overflow-hidden rounded-3xl shadow-lift ring-1 ring-ink-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=1000&q=80"
                alt="Two technicians reviewing a job together"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <SectionHeading
              align="left"
              eyebrow="Our story"
              title="Built by people who got tired of waiting in"
            />
            <div className="mt-6 space-y-4 leading-relaxed text-ink-600">
              <p>
                In 2023 a pipe burst in our co-founder&apos;s flat in Dhanmondi. Four days, three
                no-shows and one wildly inflated quote later, it was fixed. The frustrating part
                wasn&apos;t the leak — it was never knowing whether anyone was actually coming.
              </p>
              <p>
                Good tradespeople existed. They just had no way to be found, and no reason to be
                trusted by someone who had never met them. Meanwhile customers had no way to compare
                a fair price against a bad one.
              </p>
              <p>
                RepairHub is our answer to both problems. Providers get a profile that earns them
                work on the strength of completed jobs. Customers get a price before they commit and
                a status they can check without picking up the phone.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/services" className="btn-primary">
                Browse services
              </Link>
              <Link href="/register" className="btn-secondary">
                Join as a provider
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Values */}
      <section className="section bg-ink-50">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="What we stand for"
              title="Four rules we don't bend"
              description="These are enforced in the product, not just written on a page."
            />
          </Reveal>

          <Stagger className="mt-12 grid gap-6 sm:grid-cols-2" stagger={0.1}>
            {VALUES.map((value) => (
              <Stagger.Item key={value.title}>
                <div className="card h-full p-6">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                    <value.Icon className="h-6 w-6" strokeWidth={1.9} />
                  </span>
                  <h3 className="mt-5 font-display text-lg font-semibold text-ink-900">{value.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">{value.body}</p>
                </div>
              </Stagger.Item>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Timeline */}
      <section className="section">
        <div className="container-page">
          <Reveal>
            <SectionHeading eyebrow="Milestones" title="How we got here" />
          </Reveal>

          <Stagger className="mx-auto mt-12 max-w-3xl" stagger={0.12}>
            {MILESTONES.map((milestone, index) => (
              <Stagger.Item key={milestone.year}>
                <div className="relative flex gap-6 pb-10 last:pb-0">
                  {index < MILESTONES.length - 1 && (
                    <span className="absolute left-[27px] top-14 h-[calc(100%-3.5rem)] w-px bg-ink-200" />
                  )}
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-brand-600 font-display text-sm font-bold text-white shadow-glow">
                    {milestone.year}
                  </span>
                  <div className="pt-2">
                    <h3 className="font-display text-lg font-semibold text-ink-900">{milestone.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{milestone.body}</p>
                  </div>
                </div>
              </Stagger.Item>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Team */}
      <section className="section bg-ink-50">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="The team"
              title="Small team, obsessive about follow-through"
              description="Between us: a decade in marketplaces, and far too many opinions about scheduling."
            />
          </Reveal>

          <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" stagger={0.09}>
            {TEAM.map((member) => (
              <Stagger.Item key={member.name}>
                <div className="card group p-6 text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={avatar(member.seed)}
                    alt=""
                    loading="lazy"
                    className="mx-auto h-20 w-20 rounded-2xl object-cover ring-1 ring-ink-200 transition-transform duration-300 group-hover:scale-105"
                  />
                  <h3 className="mt-4 font-display text-base font-semibold text-ink-900">{member.name}</h3>
                  <p className="mt-1 text-sm text-ink-500">{member.role}</p>
                </div>
              </Stagger.Item>
            ))}
          </Stagger>
        </div>
      </section>

      {/* CTA */}
      <section className="section">
        <div className="container-page">
          <Reveal>
            <div className="card flex flex-col items-center gap-5 px-6 py-14 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                <Award className="h-7 w-7" strokeWidth={1.9} />
              </span>
              <h2 className="h2 max-w-xl text-balance">Ready to get that job off your list?</h2>
              <p className="lede max-w-lg">
                Browse verified professionals near you and book a slot in about two minutes.
              </p>
              <div className="mt-2 flex flex-wrap justify-center gap-3">
                <Link href="/services" className="btn-primary btn-lg">
                  Find a professional
                </Link>
                <Link href="/contact" className="btn-secondary btn-lg">
                  Talk to us
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
