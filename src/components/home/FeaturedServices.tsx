'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import ServiceCard from '@/components/ServiceCard';
import { Reveal, Stagger } from '@/components/motion';
import { SectionHeading } from '@/components/ui';
import type { Service } from '@/lib/types';

export default function FeaturedServices({ services }: { services: Service[] }) {
  if (services.length === 0) return null;

  return (
    <section className="section bg-white">
      <div className="container-page">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            align="left"
            eyebrow="Most booked"
            title="Popular right now"
            description="The services customers in your area are booking most this month."
          />
          <Link href="/services" className="btn-secondary group shrink-0">
            View all
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>

        <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" stagger={0.09}>
          {services.map((service) => (
            <Stagger.Item key={service.id}>
              <ServiceCard service={service} />
            </Stagger.Item>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
