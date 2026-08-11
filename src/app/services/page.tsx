'use client';

import { motion } from 'framer-motion';
import { LayoutGrid, SearchX, SlidersHorizontal, X } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState } from 'react';
import ServiceCard from '@/components/ServiceCard';
import { Reveal, Stagger } from '@/components/motion';
import { Alert, CardSkeleton, EmptyState, Pagination } from '@/components/ui';
import { api } from '@/lib/api';
import { categoryIcon } from '@/lib/icons';
import type { ApiMeta, Category, Service } from '@/lib/types';

const SORTS = [
  { value: 'createdAt:desc', label: 'Newest first' },
  { value: 'basePrice:asc', label: 'Price: low to high' },
  { value: 'basePrice:desc', label: 'Price: high to low' },
  { value: 'title:asc', label: 'Title: A–Z' },
  { value: 'durationMinutes:asc', label: 'Quickest first' },
];

const PRICE_BANDS = [
  { label: 'Any price', min: '', max: '' },
  { label: 'Under ৳1,000', min: '', max: '1000' },
  { label: '৳1,000 – ৳2,500', min: '1000', max: '2500' },
  { label: '৳2,500 – ৳5,000', min: '2500', max: '5000' },
  { label: 'Over ৳5,000', min: '5000', max: '' },
];

function ServicesBrowser() {
  const params = useSearchParams();

  const [categories, setCategories] = useState<Category[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState(params.get('searchTerm') ?? '');
  const [searchTerm, setSearchTerm] = useState(params.get('searchTerm') ?? '');
  const [categorySlug, setCategorySlug] = useState(params.get('categorySlug') ?? '');
  const [band, setBand] = useState(0);
  const [sort, setSort] = useState('createdAt:desc');
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Debounce the search box so we don't fire a request per keystroke.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchTerm(searchInput);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    api
      .get<Category[]>('/categories', { limit: 50, sortBy: 'name', sortOrder: 'asc' }, false)
      .then((res) => setCategories(res.data))
      .catch(() => undefined);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const [sortBy, sortOrder] = sort.split(':');
    const { min, max } = PRICE_BANDS[band];

    try {
      const res = await api.get<Service[]>(
        '/services',
        {
          page,
          limit: 9,
          status: 'ACTIVE',
          searchTerm,
          categorySlug,
          minPrice: min,
          maxPrice: max,
          sortBy,
          sortOrder,
        },
        false,
      );
      setServices(res.data);
      setMeta(res.meta ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load services');
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, categorySlug, band, sort]);

  useEffect(() => {
    void load();
  }, [load]);

  const activeCount = [searchTerm, categorySlug, band > 0 ? 'band' : ''].filter(Boolean).length;

  const reset = () => {
    setSearchInput('');
    setSearchTerm('');
    setCategorySlug('');
    setBand(0);
    setSort('createdAt:desc');
    setPage(1);
  };

  return (
    <>
      {/* Header */}
      <section className="border-b border-ink-200 bg-ink-50">
        <div className="container-page py-10 sm:py-14">
          <Reveal>
            <span className="eyebrow">
              <LayoutGrid className="h-3.5 w-3.5" /> Services
            </span>
            <h1 className="h2 mt-4">Find the right professional</h1>
            <p className="lede mt-3 max-w-2xl">
              {meta
                ? `${meta.total} service${meta.total === 1 ? '' : 's'} available right now, all with upfront pricing.`
                : 'Loading available services…'}
            </p>
          </Reveal>

          {/* Category pills */}
          {categories.length > 0 && (
            <Stagger className="mt-7 flex flex-wrap gap-2" stagger={0.04}>
              <Stagger.Item>
                <button
                  onClick={() => {
                    setCategorySlug('');
                    setPage(1);
                  }}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
                    !categorySlug
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'bg-white text-ink-600 ring-1 ring-inset ring-ink-200 hover:bg-white hover:ring-ink-300'
                  }`}
                >
                  All
                </button>
              </Stagger.Item>

              {categories.map((category) => {
                const Icon = categoryIcon(category.icon, category.name);
                const active = categorySlug === category.slug;

                return (
                  <Stagger.Item key={category.id}>
                    <button
                      onClick={() => {
                        setCategorySlug(active ? '' : category.slug);
                        setPage(1);
                      }}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
                        active
                          ? 'bg-brand-600 text-white shadow-sm'
                          : 'bg-white text-ink-600 ring-1 ring-inset ring-ink-200 hover:ring-ink-300'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {category.name}
                    </button>
                  </Stagger.Item>
                );
              })}
            </Stagger>
          )}
        </div>
      </section>

      {/* Toolbar */}
      <div className="sticky top-16 z-30 border-b border-ink-200 bg-white/90 backdrop-blur lg:top-18">
        <div className="container-page flex flex-wrap items-center gap-3 py-4">
          <div className="relative min-w-[200px] flex-1">
            <input
              className="input pr-9"
              placeholder="Search by title, description or provider…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            {searchInput && (
              <button
                onClick={() => setSearchInput('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            onClick={() => setFiltersOpen((open) => !open)}
            className="btn-secondary sm:hidden"
            aria-expanded={filtersOpen}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeCount > 0 && (
              <span className="grid h-5 w-5 place-items-center rounded-full bg-brand-600 text-[11px] text-white">
                {activeCount}
              </span>
            )}
          </button>

          <div className={`${filtersOpen ? 'flex' : 'hidden'} w-full gap-3 sm:flex sm:w-auto`}>
            <select
              className="input sm:w-48"
              value={band}
              onChange={(e) => {
                setBand(Number(e.target.value));
                setPage(1);
              }}
            >
              {PRICE_BANDS.map((option, i) => (
                <option key={option.label} value={i}>
                  {option.label}
                </option>
              ))}
            </select>

            <select className="input sm:w-52" value={sort} onChange={(e) => setSort(e.target.value)}>
              {SORTS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {activeCount > 0 && (
              <button onClick={reset} className="btn-ghost shrink-0 text-sm">
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results */}
      <section className="container-page py-10 sm:py-14">
        {error && <Alert>{error}</Alert>}

        {loading ? (
          <CardSkeleton count={9} />
        ) : services.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No services matched your filters"
            description="Try a different category, widen the price range, or clear the search box."
            actionHref="/services"
            actionLabel="Reset filters"
          />
        ) : (
          <>
            <motion.div
              key={`${searchTerm}-${categorySlug}-${band}-${sort}-${page}`}
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
            >
              {services.map((service) => (
                <motion.div
                  key={service.id}
                  variants={{
                    hidden: { opacity: 0, y: 18 },
                    show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
                  }}
                >
                  <ServiceCard service={service} />
                </motion.div>
              ))}
            </motion.div>

            <Pagination page={meta?.page ?? 1} totalPages={meta?.totalPages ?? 1} onChange={setPage} />
          </>
        )}
      </section>
    </>
  );
}

export default function ServicesPage() {
  return (
    <Suspense fallback={<div className="container-page py-14"><CardSkeleton count={9} /></div>}>
      <ServicesBrowser />
    </Suspense>
  );
}
