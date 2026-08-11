'use client';

import { motion } from 'framer-motion';
import { BadgeCheck, Briefcase, MapPin, SearchX, Users } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { HoverLift, Reveal } from '@/components/motion';
import { Alert, CardSkeleton, EmptyState, Pagination, Stars } from '@/components/ui';
import { api } from '@/lib/api';
import { currency } from '@/lib/format';
import Avatar from '@/components/Avatar';
import type { ApiMeta, ProviderProfile } from '@/lib/types';

export default function ProvidersPage() {
  const [providers, setProviders] = useState<ProviderProfile[]>([]);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [minRating, setMinRating] = useState('');
  const [sort, setSort] = useState('avgRating:desc');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchTerm(searchInput);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const [sortBy, sortOrder] = sort.split(':');

    try {
      const res = await api.get<ProviderProfile[]>(
        '/providers',
        {
          page,
          limit: 9,
          searchTerm,
          minRating,
          isVerified: verifiedOnly ? 'true' : undefined,
          sortBy,
          sortOrder,
        },
        false,
      );
      setProviders(res.data);
      setMeta(res.meta ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load providers');
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, minRating, verifiedOnly, sort]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <>
      <section className="border-b border-ink-200 bg-ink-50">
        <div className="container-page py-10 sm:py-14">
          <Reveal>
            <span className="eyebrow">
              <Users className="h-3.5 w-3.5" /> Providers
            </span>
            <h1 className="h2 mt-4">The professionals behind the work</h1>
            <p className="lede mt-3 max-w-2xl">
              {meta
                ? `${meta.total} professional${meta.total === 1 ? '' : 's'} on the platform, each rated by customers who actually booked them.`
                : 'Loading providers…'}
            </p>
          </Reveal>
        </div>
      </section>

      <div className="sticky top-16 z-30 border-b border-ink-200 bg-white/90 backdrop-blur lg:top-18">
        <div className="container-page flex flex-wrap items-center gap-3 py-4">
          <input
            className="input min-w-[200px] flex-1"
            placeholder="Search by name, bio or service area…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />

          <select
            className="input w-full sm:w-40"
            value={minRating}
            onChange={(e) => {
              setMinRating(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Any rating</option>
            <option value="4.5">4.5★ and up</option>
            <option value="4">4★ and up</option>
            <option value="3">3★ and up</option>
          </select>

          <select className="input w-full sm:w-48" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="avgRating:desc">Highest rated</option>
            <option value="totalJobs:desc">Most jobs done</option>
            <option value="experienceYears:desc">Most experienced</option>
            <option value="hourlyRate:asc">Lowest hourly rate</option>
          </select>

          <label className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink-600 ring-1 ring-inset ring-ink-200 transition hover:bg-ink-50">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => {
                setVerifiedOnly(e.target.checked);
                setPage(1);
              }}
              className="h-4 w-4 rounded border-ink-300 text-brand-600 focus:ring-brand-500"
            />
            Verified only
          </label>
        </div>
      </div>

      <section className="container-page py-10 sm:py-14">
        {error && <Alert>{error}</Alert>}

        {loading ? (
          <CardSkeleton count={9} />
        ) : providers.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No providers matched"
            description="Try clearing the search or lowering the minimum rating."
          />
        ) : (
          <>
            <motion.div
              key={`${searchTerm}-${minRating}-${verifiedOnly}-${sort}-${page}`}
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
            >
              {providers.map((provider) => {
                const rating = Number(provider.avgRating);

                return (
                  <motion.div
                    key={provider.id}
                    variants={{
                      hidden: { opacity: 0, y: 18 },
                      show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
                    }}
                  >
                    <HoverLift>
                      <Link href={`/providers/${provider.id}`} className="card-hover group block p-6">
                        <div className="flex items-start gap-4">
                          <div className="relative shrink-0">
                            <Avatar
                              name={provider.user?.name}
                              src={provider.user?.avatarUrl}
                              size="h-16 w-16"
                              rounded="rounded-2xl"
                              className="transition-transform duration-300 group-hover:scale-105"
                            />
                            {provider.isVerified && (
                              <span
                                className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full bg-brand-600 text-white ring-2 ring-white"
                                title="Verified"
                              >
                                <BadgeCheck className="h-3.5 w-3.5" />
                              </span>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <h3 className="truncate font-display text-base font-semibold text-ink-900 transition-colors group-hover:text-brand-700">
                              {provider.user?.name}
                            </h3>
                            <Stars rating={rating} size={13} showValue className="mt-1" />
                            <p className="mt-1 text-xs text-ink-500">
                              {provider.experienceYears} years experience
                            </p>
                          </div>
                        </div>

                        {provider.bio && (
                          <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-ink-600">
                            {provider.bio}
                          </p>
                        )}

                        <div className="mt-5 flex items-center justify-between border-t border-ink-100 pt-4 text-xs text-ink-500">
                          <span className="inline-flex items-center gap-1.5">
                            <Briefcase className="h-3.5 w-3.5" />
                            {provider.totalJobs} jobs · {provider._count?.services ?? 0} services
                          </span>
                          <span className="font-semibold text-ink-900">
                            {currency(provider.hourlyRate)}/hr
                          </span>
                        </div>

                        {provider.serviceArea && (
                          <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-ink-500">
                            <MapPin className="h-3.5 w-3.5" /> {provider.serviceArea}
                          </p>
                        )}
                      </Link>
                    </HoverLift>
                  </motion.div>
                );
              })}
            </motion.div>

            <Pagination page={meta?.page ?? 1} totalPages={meta?.totalPages ?? 1} onChange={setPage} />
          </>
        )}
      </section>
    </>
  );
}
