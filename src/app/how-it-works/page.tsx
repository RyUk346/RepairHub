'use client';

import {
  BadgeCheck,
  CalendarCheck,
  ClipboardList,
  CreditCard,
  Search,
  Star,
  UserPlus,
  Wallet,
  Wrench,
} from 'lucide-react';
import Link from 'next/link';
import { Reveal, Stagger } from '@/components/motion';
import { SectionHeading } from '@/components/ui';

const CUSTOMER_STEPS = [
  {
    Icon: Search,
    title: 'Find the right service',
    body: 'Search by problem or browse a category. Filter by price, and sort by whatever matters to you. Every listing shows the base price, the typical duration, and the provider’s rating from completed jobs.',
    image: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=800&q=80',
  },
  {
    Icon: CalendarCheck,
    title: 'Book a slot',
    body: 'Pick a date and time, confirm the address, set the urgency and add anything the provider should know. The price is locked in at the moment you book — it cannot be changed afterwards.',
    image: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=800&q=80',
  },
  {
    Icon: ClipboardList,
    title: 'Follow the job',
    body: 'The provider accepts or declines, then moves the job through in-progress to complete. You see each change from your dashboard, so you never have to ring and ask.',
    image: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=800&q=80',
  },
  {
    Icon: Star,
    title: 'Leave an honest review',
    body: 'Once the job is marked complete, your review unlocks. One booking, one review — which is exactly why the ratings on this site are worth reading.',
    image: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=800&q=80',
  },
];

const PROVIDER_STEPS = [
  { Icon: UserPlus, title: 'Create your profile', body: 'Sign up as a provider, add your bio, years of experience, hourly rate and service area.' },
  { Icon: BadgeCheck, title: 'Get verified', body: 'Submit ID and trade credentials. Verified providers carry a badge and rank higher in search.' },
  { Icon: Wrench, title: 'List your services', body: 'Publish as many services as you like. You set the title, description, base price and duration for each.' },
  { Icon: Wallet, title: 'Accept the work you want', body: 'Requests arrive with a proposed time. Accept or decline — nothing is ever auto-assigned to you.' },
];

const PRICING = [
  { label: 'Signup fee', value: 'Free' },
  { label: 'Monthly subscription', value: 'None' },
  { label: 'Cost per lead', value: 'None' },
  { label: 'You set your prices', value: 'Always' },
];

export default function HowItWorksPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-ink-200 bg-ink-50">
        <div className="pointer-events-none absolute inset-0 bg-grid-slate opacity-40" />
        <div className="container-page relative py-16 text-center sm:py-24">
          <Reveal className="mx-auto max-w-3xl">
            <span className="eyebrow">How it works</span>
            <h1 className="h1 mt-5 text-balance">From broken to fixed, without the guesswork</h1>
            <p className="lede mx-auto mt-6 max-w-2xl text-balance">
              Here is exactly what happens after you tap book — and what it looks like from the
              other side if you are the one holding the wrench.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="#customers" className="btn-primary">
                I need a service
              </Link>
              <Link href="#providers" className="btn-secondary">
                I provide services
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Customer journey */}
      <section id="customers" className="section scroll-mt-20">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="For customers"
              title="Four steps, start to finish"
              description="Most bookings take under two minutes to place."
            />
          </Reveal>

          <div className="mt-16 space-y-20">
            {CUSTOMER_STEPS.map((step, index) => (
              <Reveal key={step.title} delay={0.05}>
                <div
                  className={`grid items-center gap-10 lg:grid-cols-2 ${
                    index % 2 === 1 ? 'lg:[&>*:first-child]:order-2' : ''
                  }`}
                >
                  <div>
                    <span className="inline-flex items-center gap-3">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-600 text-white shadow-glow">
                        <step.Icon className="h-6 w-6" strokeWidth={1.9} />
                      </span>
                      <span className="font-display text-sm font-bold uppercase tracking-widest text-brand-600">
                        Step {index + 1}
                      </span>
                    </span>
                    <h3 className="h3 mt-5 text-2xl">{step.title}</h3>
                    <p className="mt-3 leading-relaxed text-ink-600">{step.body}</p>
                  </div>

                  <div className="overflow-hidden rounded-3xl shadow-lift ring-1 ring-ink-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={step.image}
                      alt=""
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Status explainer */}
      <section className="section bg-ink-50">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="Job status"
              title="What each status actually means"
              description="A booking can only move forward along this path — a completed job can never be quietly reopened."
            />
          </Reveal>

          <Reveal delay={0.1} className="mt-12">
            <div className="card overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-ink-200 bg-ink-50 text-left text-xs uppercase tracking-wider text-ink-500">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Status</th>
                    <th className="px-5 py-3.5 font-semibold">What it means</th>
                    <th className="px-5 py-3.5 font-semibold">Who can change it</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {[
                    ['Pending', 'Sent to the provider, awaiting their answer.', 'Customer can still edit or cancel'],
                    ['Accepted', 'The provider has confirmed the slot.', 'Provider starts it, either side can cancel'],
                    ['In progress', 'Work has begun.', 'Provider marks it complete'],
                    ['Completed', 'Job finished — your review unlocks here.', 'Nobody, this is final'],
                    ['Cancelled', 'Called off before completion.', 'Nobody, this is final'],
                    ['Rejected', 'The provider could not take the job.', 'Nobody, book someone else'],
                  ].map(([status, meaning, who]) => (
                    <tr key={status}>
                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink-900">{status}</td>
                      <td className="px-5 py-4 text-ink-600">{meaning}</td>
                      <td className="px-5 py-4 text-ink-500">{who}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Provider journey */}
      <section id="providers" className="section scroll-mt-20">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="For providers"
              title="Get listed, get booked, get paid"
              description="No lead fees, no subscription. You keep control of your prices and your calendar."
            />
          </Reveal>

          <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" stagger={0.1}>
            {PROVIDER_STEPS.map((step, index) => (
              <Stagger.Item key={step.title}>
                <div className="card h-full p-6">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                    <step.Icon className="h-6 w-6" strokeWidth={1.9} />
                  </span>
                  <p className="mt-5 text-xs font-bold uppercase tracking-widest text-brand-600">
                    Step {index + 1}
                  </p>
                  <h3 className="mt-1.5 font-display text-base font-semibold text-ink-900">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">{step.body}</p>
                </div>
              </Stagger.Item>
            ))}
          </Stagger>

          <Reveal delay={0.15} className="mt-12">
            <div className="card grid gap-6 p-8 sm:grid-cols-2 lg:grid-cols-4">
              {PRICING.map((row) => (
                <div key={row.label} className="text-center">
                  <p className="font-display text-2xl font-bold text-brand-700">{row.value}</p>
                  <p className="mt-1 text-sm text-ink-500">{row.label}</p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.2} className="mt-10 text-center">
            <Link href="/register" className="btn-primary btn-lg">
              <CreditCard className="h-4 w-4" /> Create a provider account
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
