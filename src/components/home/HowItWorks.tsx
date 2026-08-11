'use client';

import { CalendarCheck, ClipboardList, Search, Star } from 'lucide-react';
import { Reveal, Stagger } from '@/components/motion';
import { SectionHeading } from '@/components/ui';

const STEPS = [
  {
    Icon: Search,
    title: 'Tell us what broke',
    body: 'Search or pick a category. Every listing shows the price, how long it usually takes, and who is doing the work.',
  },
  {
    Icon: CalendarCheck,
    title: 'Pick a time that suits you',
    body: 'Choose a slot, set the urgency, and add a note. The provider gets it instantly and confirms or declines.',
  },
  {
    Icon: ClipboardList,
    title: 'Track it end to end',
    body: 'Watch the job move from accepted to in progress to complete, right from your dashboard.',
  },
  {
    Icon: Star,
    title: 'Rate what actually happened',
    body: 'Reviews only unlock after a job is marked complete, so the ratings you read come from real bookings.',
  },
];

export default function HowItWorks() {
  return (
    <section className="section bg-ink-50">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow="How it works"
            title="Four steps, about two minutes"
            description="No phone tag, no vague quotes, no wondering whether someone will turn up."
          />
        </Reveal>

        <Stagger className="relative mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-4" stagger={0.12}>
          {/* Connector line on wide screens */}
          <div className="pointer-events-none absolute left-0 right-0 top-7 hidden h-px bg-gradient-to-r from-transparent via-brand-200 to-transparent lg:block" />

          {STEPS.map((step, index) => (
            <Stagger.Item key={step.title} className="relative">
              <div className="flex flex-col items-start">
                <span className="relative z-10 grid h-14 w-14 place-items-center rounded-2xl bg-white text-brand-600 shadow-soft ring-1 ring-ink-200">
                  <step.Icon className="h-6 w-6" strokeWidth={1.9} />
                  <span className="absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full bg-brand-600 text-[11px] font-bold text-white">
                    {index + 1}
                  </span>
                </span>
                <h3 className="mt-5 font-display text-base font-semibold text-ink-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">{step.body}</p>
              </div>
            </Stagger.Item>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
