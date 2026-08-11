'use client';

import { useEffect, useState } from 'react';
import Categories from '@/components/home/Categories';
import FaqTeaser from '@/components/home/FaqTeaser';
import FeaturedServices from '@/components/home/FeaturedServices';
import Hero from '@/components/home/Hero';
import HowItWorks from '@/components/home/HowItWorks';
import ProviderCta from '@/components/home/ProviderCta';
import Stats from '@/components/home/Stats';
import Testimonials from '@/components/home/Testimonials';
import TopProviders from '@/components/home/TopProviders';
import { Alert, CardSkeleton } from '@/components/ui';
import { api } from '@/lib/api';
import type { Category, ProviderProfile, Review, Service } from '@/lib/types';

type HomeData = {
  categories: Category[];
  services: Service[];
  providers: ProviderProfile[];
  reviews: Review[];
  serviceTotal: number;
  providerTotal: number;
};

const EMPTY: HomeData = {
  categories: [],
  services: [],
  providers: [],
  reviews: [],
  serviceTotal: 0,
  providerTotal: 0,
};

export default function HomePage() {
  const [data, setData] = useState<HomeData>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        // One round of parallel public reads — nothing here needs a token.
        const [categories, services, providers, reviews] = await Promise.all([
          api.get<Category[]>('/categories', { limit: 12, sortBy: 'name', sortOrder: 'asc' }, false),
          api.get<Service[]>('/services', { limit: 6, sortBy: 'createdAt', sortOrder: 'desc' }, false),
          api.get<ProviderProfile[]>(
            '/providers',
            { limit: 4, sortBy: 'avgRating', sortOrder: 'desc' },
            false,
          ),
          api.get<Review[]>('/reviews', { limit: 6, minRating: 4, sortBy: 'createdAt', sortOrder: 'desc' }, false),
        ]);

        setData({
          categories: categories.data,
          services: services.data,
          providers: providers.data,
          reviews: reviews.data,
          serviceTotal: services.meta?.total ?? services.data.length,
          providerTotal: providers.meta?.total ?? providers.data.length,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not load the homepage');
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  return (
    <>
      <Hero />

      {error && (
        <div className="container-page py-10">
          <Alert>
            {error} — make sure the API is running on port 5000 and that you have run{' '}
            <code className="font-mono text-xs">npm run seed</code>.
          </Alert>
        </div>
      )}

      {loading ? (
        <div className="container-page section">
          <CardSkeleton count={6} />
        </div>
      ) : (
        <>
          <Categories categories={data.categories} />
          <HowItWorks />
          <FeaturedServices services={data.services} />
          <Stats services={data.serviceTotal} providers={data.providerTotal} />
          <TopProviders providers={data.providers} />
          <Testimonials reviews={data.reviews} />
          <ProviderCta />
          <FaqTeaser />
        </>
      )}
    </>
  );
}
