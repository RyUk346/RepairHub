'use client';

import { Clock, MapPin } from 'lucide-react';
import Link from 'next/link';
import { HoverLift } from '@/components/motion';
import { Stars } from '@/components/ui';
import { currency, duration } from '@/lib/format';
import { categoryAccent, categoryIcon } from '@/lib/icons';
import Avatar from '@/components/Avatar';
import { serviceImage } from '@/lib/images';
import type { Service } from '@/lib/types';

export default function ServiceCard({ service }: { service: Service }) {
  const rating = Number(service.provider?.avgRating ?? 0);
  const Icon = categoryIcon(service.category?.icon, service.category?.name);
  const accent = categoryAccent(service.category?.slug ?? service.categoryId);

  return (
    <HoverLift>
      <Link
        href={`/services/${service.id}`}
        className="card-hover group flex h-full flex-col overflow-hidden"
      >
        {/* Photo */}
        <div className="relative h-44 overflow-hidden bg-ink-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={serviceImage(service.imageUrl, service.category?.slug)}
            alt={service.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900/45 via-transparent to-transparent" />

          <span className={`badge absolute left-3 top-3 bg-white/95 ring-white/60 ${accent.split(' ')[1]}`}>
            <Icon className="h-3.5 w-3.5" />
            {service.category?.name ?? 'Service'}
          </span>

          <span className="absolute bottom-3 right-3 rounded-lg bg-white/95 px-2.5 py-1 text-sm font-bold text-ink-900 shadow-sm">
            {currency(service.basePrice)}
          </span>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col p-5">
          <h3 className="line-clamp-2 font-display text-base font-semibold leading-snug text-ink-900 transition-colors group-hover:text-brand-700">
            {service.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-500">{service.description}</p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-500">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" /> {duration(service.durationMinutes)}
            </span>
            {service.provider?.serviceArea && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" /> {service.provider.serviceArea}
              </span>
            )}
          </div>

          {/* Provider */}
          <div className="mt-auto flex items-center gap-2.5 border-t border-ink-100 pt-4">
            <Avatar
              name={service.provider?.user?.name}
              src={service.provider?.user?.avatarUrl}
              size="h-9 w-9"
            />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1 truncate text-sm font-medium text-ink-800">
                {service.provider?.user?.name ?? 'Provider'}
                {service.provider?.isVerified && (
                  <span className="text-brand-600" title="Verified provider">
                    ✓
                  </span>
                )}
              </p>
              <div className="flex items-center gap-1.5">
                <Stars rating={rating} size={12} />
                <span className="text-xs text-ink-500">
                  {rating > 0 ? rating.toFixed(1) : 'New'}
                  {service._count?.reviews ? ` (${service._count.reviews})` : ''}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </HoverLift>
  );
}
