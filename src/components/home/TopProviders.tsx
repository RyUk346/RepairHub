'use client';

import { ArrowRight, BadgeCheck, Briefcase, MapPin } from 'lucide-react';
import Link from 'next/link';
import { HoverLift, Reveal, Stagger } from '@/components/motion';
import { SectionHeading, Stars } from '@/components/ui';
import { currency } from '@/lib/format';
import Avatar from '@/components/Avatar';
import type { ProviderProfile } from '@/lib/types';

export default function TopProviders({ providers }: { providers: ProviderProfile[] }) {
  if (providers.length === 0) return null;

  return (
    <section className="section bg-ink-50">
      <div className="container-page">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            align="left"
            eyebrow="Meet the team"
            title="Top-rated professionals"
            description="Every provider is identity-checked before their first job, and rated only by customers who booked them."
          />
          <Link href="/providers" className="btn-secondary group shrink-0">
            See all providers
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>

        <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" stagger={0.09}>
          {providers.map((provider) => {
            const rating = Number(provider.avgRating);

            return (
              <Stagger.Item key={provider.id}>
                <HoverLift>
                  <Link href={`/providers/${provider.id}`} className="card-hover group block p-6 text-center">
                    <div className="relative mx-auto w-fit">
                      <Avatar
                        name={provider.user?.name}
                        src={provider.user?.avatarUrl}
                        size="h-20 w-20"
                        rounded="rounded-2xl"
                        className="transition-transform duration-300 group-hover:scale-105"
                      />
                      {provider.isVerified && (
                        <span
                          className="absolute -bottom-1.5 -right-1.5 grid h-7 w-7 place-items-center rounded-full bg-brand-600 text-white ring-2 ring-white"
                          title="Verified provider"
                        >
                          <BadgeCheck className="h-4 w-4" />
                        </span>
                      )}
                    </div>

                    <h3 className="mt-4 font-display text-base font-semibold text-ink-900 transition-colors group-hover:text-brand-700">
                      {provider.user?.name}
                    </h3>

                    <div className="mt-1.5 flex justify-center">
                      <Stars rating={rating} size={13} showValue />
                    </div>

                    {provider.bio && (
                      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-ink-500">{provider.bio}</p>
                    )}

                    <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-ink-100 pt-4 text-xs text-ink-600">
                      <div className="flex items-center justify-center gap-1.5">
                        <Briefcase className="h-3.5 w-3.5 text-ink-400" />
                        {provider.totalJobs} jobs
                      </div>
                      <div className="flex items-center justify-center gap-1.5">
                        {currency(provider.hourlyRate)}/hr
                      </div>
                    </dl>

                    {provider.serviceArea && (
                      <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-ink-500">
                        <MapPin className="h-3.5 w-3.5" /> {provider.serviceArea}
                      </p>
                    )}
                  </Link>
                </HoverLift>
              </Stagger.Item>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}
