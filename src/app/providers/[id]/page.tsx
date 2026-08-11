'use client';

import { ArrowLeft, BadgeCheck, Briefcase, Clock, MapPin, MessageSquare, Star } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import ServiceCard from '@/components/ServiceCard';
import { Counter, Reveal, Stagger } from '@/components/motion';
import { Alert, Spinner, Stars } from '@/components/ui';
import { api } from '@/lib/api';
import { currency, formatDate } from '@/lib/format';
import Avatar from '@/components/Avatar';
import type { ProviderProfile } from '@/lib/types';

export default function ProviderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [provider, setProvider] = useState<ProviderProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<ProviderProfile>(`/providers/${id}`, undefined, false)
      .then((res) => setProvider(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load this provider'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner label="Loading profile…" />;
  if (error || !provider) {
    return (
      <div className="container-page py-16">
        <Alert>{error || 'Provider not found'}</Alert>
        <Link href="/providers" className="btn-secondary mt-6">
          <ArrowLeft className="h-4 w-4" /> Back to providers
        </Link>
      </div>
    );
  }

  const rating = Number(provider.avgRating);
  const services = provider.services ?? [];
  const reviews = provider.reviews ?? [];

  const stats = [
    { Icon: Briefcase, value: provider.totalJobs, label: 'Jobs completed' },
    { Icon: Clock, value: provider.experienceYears, label: 'Years experience' },
    { Icon: Star, value: services.length, label: 'Services offered' },
  ];

  return (
    <>
      {/* Cover */}
      <section className="relative overflow-hidden bg-ink-900 pb-24 pt-12">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-brand-600/25 blur-3xl" />
          <div className="absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-emerald-500/12 blur-3xl" />
        </div>

        <div className="container-page relative">
          <Link
            href="/providers"
            className="inline-flex items-center gap-1.5 text-sm text-white/70 transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> All providers
          </Link>
        </div>
      </section>

      {/* Profile card pulled up over the cover */}
      <div className="container-page -mt-20">
        <Reveal>
          <div className="card p-6 sm:p-8">
            <div className="flex flex-wrap items-start gap-6">
              <div className="relative shrink-0">
                <Avatar
                  name={provider.user?.name}
                  src={provider.user?.avatarUrl}
                  size="h-24 w-24 sm:h-28 sm:w-28"
                  rounded="rounded-3xl"
                  ring="ring-4 ring-white"
                  priority
                />
                {provider.isVerified && (
                  <span
                    className="absolute -bottom-1 -right-1 grid h-9 w-9 place-items-center rounded-full bg-brand-600 text-white ring-4 ring-white"
                    title="Verified provider"
                  >
                    <BadgeCheck className="h-5 w-5" />
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h1 className="font-display text-2xl font-bold text-ink-900 sm:text-3xl">
                  {provider.user?.name}
                </h1>

                <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-500">
                  <Stars rating={rating} size={15} showValue />
                  <span>
                    {reviews.length} review{reviews.length === 1 ? '' : 's'}
                  </span>
                  {provider.serviceArea && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4" /> {provider.serviceArea}
                    </span>
                  )}
                </div>

                {provider.bio && (
                  <p className="mt-4 max-w-2xl leading-relaxed text-ink-600">{provider.bio}</p>
                )}
              </div>

              <div className="rounded-2xl bg-brand-50 px-6 py-4 text-center ring-1 ring-brand-100">
                <p className="font-display text-2xl font-bold text-brand-700">
                  {currency(provider.hourlyRate)}
                </p>
                <p className="mt-0.5 text-xs text-brand-600">per hour</p>
              </div>
            </div>

            {/* Stats */}
            <Stagger className="mt-8 grid grid-cols-3 gap-4 border-t border-ink-100 pt-6" stagger={0.08}>
              {stats.map((stat) => (
                <Stagger.Item key={stat.label} className="text-center">
                  <stat.Icon className="mx-auto h-5 w-5 text-brand-600" strokeWidth={1.9} />
                  <p className="mt-2 font-display text-2xl font-bold text-ink-900">
                    <Counter value={stat.value} />
                  </p>
                  <p className="text-xs text-ink-500">{stat.label}</p>
                </Stagger.Item>
              ))}
            </Stagger>
          </div>
        </Reveal>
      </div>

      {/* Services */}
      <section className="container-page py-14">
        <Reveal>
          <h2 className="h3 text-2xl">Services offered ({services.length})</h2>
        </Reveal>

        {services.length > 0 ? (
          <Stagger className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" stagger={0.08}>
            {services.map((service) => (
              <Stagger.Item key={service.id}>
                <ServiceCard service={{ ...service, provider }} />
              </Stagger.Item>
            ))}
          </Stagger>
        ) : (
          <div className="card mt-6 px-6 py-12 text-center text-sm text-ink-500">
            This provider has not published any services yet.
          </div>
        )}
      </section>

      {/* Reviews */}
      <section className="bg-ink-50 py-14">
        <div className="container-page">
          <Reveal>
            <h2 className="h3 text-2xl">Recent reviews ({reviews.length})</h2>
          </Reveal>

          {reviews.length > 0 ? (
            <Stagger className="mt-6 grid gap-4 lg:grid-cols-2" stagger={0.07}>
              {reviews.map((review) => (
                <Stagger.Item key={review.id}>
                  <div className="card h-full p-5">
                    <div className="flex items-start gap-3">
                      <Avatar name={review.customer?.name} src={review.customer?.avatarUrl} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-medium text-ink-900">{review.customer?.name ?? 'Customer'}</p>
                          <Stars rating={review.rating} size={13} />
                        </div>
                        {review.comment && (
                          <p className="mt-2 text-sm leading-relaxed text-ink-600">{review.comment}</p>
                        )}
                        <p className="mt-2 text-xs text-ink-400">{formatDate(review.createdAt)}</p>
                      </div>
                    </div>
                  </div>
                </Stagger.Item>
              ))}
            </Stagger>
          ) : (
            <div className="card mt-6 flex flex-col items-center gap-2 px-6 py-12 text-center">
              <MessageSquare className="h-8 w-8 text-ink-300" />
              <p className="text-sm font-medium text-ink-700">No reviews yet</p>
              <p className="max-w-xs text-sm text-ink-500">
                Book one of their services and be the first to leave feedback.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
