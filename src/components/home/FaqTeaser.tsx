'use client';

import { ArrowRight, MessageCircleQuestion } from 'lucide-react';
import Link from 'next/link';
import Accordion from '@/components/Accordion';
import { Reveal } from '@/components/motion';
import { FAQS } from '@/lib/faq';

export default function FaqTeaser() {
  return (
    <section className="section bg-ink-50">
      <div className="container-page grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
        <Reveal>
          <span className="eyebrow">
            <MessageCircleQuestion className="h-3.5 w-3.5" /> FAQ
          </span>
          <h2 className="h2 mt-4 text-balance">Questions people ask before their first booking</h2>
          <p className="lede mt-4">
            If yours is not here, our team replies to most messages within a few hours.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/faq" className="btn-secondary group">
              All questions
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link href="/contact" className="btn-primary">
              Contact support
            </Link>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <Accordion items={FAQS.filter((f) => f.group === 'customers').slice(0, 4)} />
        </Reveal>
      </div>
    </section>
  );
}
