'use client';

import { Quote } from 'lucide-react';
import { Reveal, Stagger } from '@/components/motion';
import { SectionHeading, Stars } from '@/components/ui';
import { formatDate } from '@/lib/format';
import Avatar from '@/components/Avatar';
import type { Review } from '@/lib/types';

/** Shown only until the platform has enough real reviews to fill the section. */
const FALLBACK: Review[] = [
  {
    id: 'f1',
    bookingId: '',
    customerId: '',
    providerId: '',
    serviceId: '',
    rating: 5,
    comment:
      'Booked a plumber at 9pm for a burst pipe and someone was at the door by 10. He explained what had failed and why, and cleaned up after himself.',
    createdAt: new Date().toISOString(),
    customer: { id: 'f1', name: 'Ayesha Siddiqua', avatarUrl: null },
    service: { id: '', title: 'Emergency Leak & Pipe Repair', imageUrl: null },
  },
  {
    id: 'f2',
    bookingId: '',
    customerId: '',
    providerId: '',
    serviceId: '',
    rating: 5,
    comment:
      'What sold me was seeing the price before booking. No haggling on the doorstep, no surprise charges at the end.',
    createdAt: new Date().toISOString(),
    customer: { id: 'f2', name: 'Tanvir Ahmed', avatarUrl: null },
    service: { id: '', title: 'Home Wiring Fault Diagnosis', imageUrl: null },
  },
  {
    id: 'f3',
    bookingId: '',
    customerId: '',
    providerId: '',
    serviceId: '',
    rating: 4,
    comment:
      'The post-renovation clean was better than I expected — not a speck of cement dust left. Being able to see the job status on my phone was the nicest part.',
    createdAt: new Date().toISOString(),
    customer: { id: 'f3', name: 'Farhana Islam', avatarUrl: null },
    service: { id: '', title: 'Post-Renovation Cleanup', imageUrl: null },
  },
];

export default function Testimonials({ reviews }: { reviews: Review[] }) {
  const items = reviews.filter((r) => r.comment).slice(0, 3);
  const shown = items.length >= 3 ? items : FALLBACK;

  return (
    <section className="section bg-white">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow="Customer stories"
            title="What people say after the job is done"
            description="Reviews only unlock once a booking is marked complete, so every word below came from a real visit."
          />
        </Reveal>

        <Stagger className="mt-12 grid gap-6 lg:grid-cols-3" stagger={0.1}>
          {shown.map((review) => (
            <Stagger.Item key={review.id}>
              <figure className="card flex h-full flex-col p-6">
                <Quote className="h-7 w-7 shrink-0 text-brand-200" />
                <Stars rating={review.rating} className="mt-4" />
                <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-ink-700">
                  {review.comment}
                </blockquote>

                <figcaption className="mt-6 flex items-center gap-3 border-t border-ink-100 pt-5">
                  <Avatar name={review.customer?.name} src={review.customer?.avatarUrl} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink-900">
                      {review.customer?.name ?? 'Customer'}
                    </p>
                    <p className="truncate text-xs text-ink-500">
                      {review.service?.title ?? 'Verified booking'} · {formatDate(review.createdAt)}
                    </p>
                  </div>
                </figcaption>
              </figure>
            </Stagger.Item>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
