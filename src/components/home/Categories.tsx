'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { HoverLift, Reveal, Stagger } from '@/components/motion';
import { SectionHeading } from '@/components/ui';
import { categoryAccent, categoryIcon } from '@/lib/icons';
import type { Category } from '@/lib/types';

export default function Categories({ categories }: { categories: Category[] }) {
  if (categories.length === 0) return null;

  return (
    <section className="section bg-white">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow="Browse by need"
            title="Whatever's broken, there's a pro for it"
            description="Every category is staffed by providers we've verified, rated by customers who actually booked them."
          />
        </Reveal>

        <Stagger className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6" stagger={0.06}>
          {categories.map((category) => {
            const Icon = categoryIcon(category.icon, category.name);
            const accent = categoryAccent(category.slug);

            return (
              <Stagger.Item key={category.id}>
                <HoverLift lift={-4}>
                  <Link
                    href={`/services?categorySlug=${category.slug}`}
                    className="card-hover group flex h-full flex-col items-center gap-3 p-5 text-center"
                  >
                    <span
                      className={`grid h-14 w-14 place-items-center rounded-2xl ring-1 transition-transform duration-300 group-hover:scale-110 ${accent}`}
                    >
                      <Icon className="h-6 w-6" strokeWidth={1.9} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink-900">{category.name}</p>
                      <p className="mt-0.5 text-xs text-ink-500">
                        {category._count?.services ?? 0} service
                        {category._count?.services === 1 ? '' : 's'}
                      </p>
                    </div>
                  </Link>
                </HoverLift>
              </Stagger.Item>
            );
          })}
        </Stagger>

        <Reveal delay={0.15} className="mt-10 text-center">
          <Link href="/services" className="btn-secondary group">
            Browse every service
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
