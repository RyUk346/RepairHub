'use client';

import { CreditCard, LifeBuoy, MessageCircleQuestion, Users, Wrench } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import Accordion from '@/components/Accordion';
import { Reveal } from '@/components/motion';
import { SectionHeading } from '@/components/ui';
import { FAQS, type Faq } from '@/lib/faq';

const GROUPS: { key: Faq['group'] | 'all'; label: string; Icon: React.ElementType }[] = [
  { key: 'all', label: 'All questions', Icon: MessageCircleQuestion },
  { key: 'customers', label: 'For customers', Icon: Users },
  { key: 'providers', label: 'For providers', Icon: Wrench },
  { key: 'payments', label: 'Payments & disputes', Icon: CreditCard },
];

export default function FaqPage() {
  const [group, setGroup] = useState<Faq['group'] | 'all'>('all');
  const [query, setQuery] = useState('');

  const filtered = FAQS.filter((faq) => {
    const matchesGroup = group === 'all' || faq.group === group;
    const term = query.trim().toLowerCase();
    const matchesQuery =
      !term ||
      faq.question.toLowerCase().includes(term) ||
      faq.answer.toLowerCase().includes(term);
    return matchesGroup && matchesQuery;
  });

  return (
    <>
      <section className="relative overflow-hidden border-b border-ink-200 bg-ink-50">
        <div className="pointer-events-none absolute inset-0 bg-grid-slate opacity-40" />
        <div className="container-page relative py-16 text-center sm:py-20">
          <Reveal className="mx-auto max-w-2xl">
            <span className="eyebrow">
              <LifeBuoy className="h-3.5 w-3.5" /> Help centre
            </span>
            <h1 className="h1 mt-5 text-balance">Frequently asked questions</h1>
            <p className="lede mx-auto mt-5 text-balance">
              Everything customers and providers ask us most. If yours isn&apos;t here, send us a message.
            </p>

            <div className="mx-auto mt-8 max-w-md">
              <input
                className="input text-center"
                placeholder="Search the FAQ…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container-page max-w-3xl">
          <Reveal className="flex flex-wrap justify-center gap-2">
            {GROUPS.map(({ key, label, Icon }) => (
              <button
                key={key}
                onClick={() => setGroup(key)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
                  group === key
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'bg-white text-ink-600 ring-1 ring-inset ring-ink-200 hover:bg-ink-50'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </Reveal>

          <Reveal delay={0.1} className="mt-8">
            {filtered.length > 0 ? (
              <Accordion key={`${group}-${query}`} items={filtered} />
            ) : (
              <div className="card px-6 py-14 text-center">
                <p className="font-medium text-ink-800">Nothing matched &ldquo;{query}&rdquo;</p>
                <p className="mt-1 text-sm text-ink-500">Try a different word, or contact us directly.</p>
              </div>
            )}
          </Reveal>

          <Reveal delay={0.15} className="mt-12">
            <div className="card flex flex-col items-center gap-4 px-6 py-10 text-center">
              <SectionHeading title="Still stuck?" description="Our support team replies to most messages within a few hours." />
              <div className="mt-2 flex flex-wrap justify-center gap-3">
                <Link href="/contact" className="btn-primary">
                  Contact support
                </Link>
                <Link href="/how-it-works" className="btn-secondary">
                  Read how it works
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
