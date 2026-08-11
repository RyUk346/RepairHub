'use client';

import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  FolderTree,
  Plus,
  Search,
  Users,
  Wallet,
  Wrench,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Counter, Reveal, Stagger } from '@/components/motion';
import { Alert, RowSkeleton } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { currency, formatDateTime, label, STATUS_STYLE } from '@/lib/format';
import Avatar from '@/components/Avatar';
import type { ApiMeta, Booking, UserRole } from '@/lib/types';

type Stat = { label: string; value: number; Icon: React.ElementType; href?: string; prefix?: string };

const QUICK_ACTIONS: Record<UserRole, { href: string; label: string; Icon: React.ElementType }[]> = {
  CUSTOMER: [
    { href: '/services', label: 'Book a service', Icon: Search },
    { href: '/dashboard/bookings', label: 'My bookings', Icon: CalendarCheck },
    { href: '/dashboard/profile', label: 'Edit profile', Icon: Users },
  ],
  PROVIDER: [
    { href: '/dashboard/services', label: 'Add a service', Icon: Plus },
    { href: '/dashboard/bookings', label: 'Incoming jobs', Icon: CalendarCheck },
    { href: '/dashboard/profile', label: 'Edit profile', Icon: Users },
  ],
  ADMIN: [
    { href: '/dashboard/categories', label: 'Manage categories', Icon: FolderTree },
    { href: '/dashboard/users', label: 'Manage users', Icon: Users },
    { href: '/dashboard/bookings', label: 'All bookings', Icon: CalendarCheck },
  ],
};

export default function DashboardOverview() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [serviceCount, setServiceCount] = useState<number | null>(null);
  const [userCount, setUserCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;

    const load = async () => {
      try {
        const path = user.role === 'ADMIN' ? '/bookings' : '/bookings/my-bookings';
        const res = await api.get<Booking[]>(path, { limit: 5, sortBy: 'createdAt', sortOrder: 'desc' });
        setBookings(res.data);
        setMeta(res.meta ?? null);

        if (user.role === 'PROVIDER') {
          const services = await api.get<unknown[]>('/services/my-services', { limit: 1 });
          setServiceCount(services.meta?.total ?? 0);
        }
        if (user.role === 'ADMIN') {
          const [services, users] = await Promise.all([
            api.get<unknown[]>('/services', { limit: 1 }, false),
            api.get<unknown[]>('/users', { limit: 1 }),
          ]);
          setServiceCount(services.meta?.total ?? 0);
          setUserCount(users.meta?.total ?? 0);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load your dashboard');
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [user]);

  if (!user) return null;

  const active = bookings.filter((b) => ['PENDING', 'ACCEPTED', 'IN_PROGRESS'].includes(b.status)).length;
  const completed = bookings.filter((b) => b.status === 'COMPLETED').length;
  const earned = bookings
    .filter((b) => b.status === 'COMPLETED')
    .reduce((sum, b) => sum + Number(b.totalPrice), 0);

  const stats: Stat[] = [
    {
      label: user.role === 'ADMIN' ? 'Total bookings' : 'Your bookings',
      value: meta?.total ?? 0,
      Icon: CalendarCheck,
      href: '/dashboard/bookings',
    },
    { label: 'Active right now', value: active, Icon: Clock },
    ...(user.role === 'PROVIDER'
      ? [
          { label: 'Your services', value: serviceCount ?? 0, Icon: Wrench, href: '/dashboard/services' },
          { label: 'Earned (recent)', value: earned, Icon: Wallet, prefix: '৳' },
        ]
      : []),
    ...(user.role === 'ADMIN'
      ? [
          { label: 'Live services', value: serviceCount ?? 0, Icon: Wrench },
          { label: 'Registered users', value: userCount ?? 0, Icon: Users, href: '/dashboard/users' },
        ]
      : []),
    ...(user.role === 'CUSTOMER' ? [{ label: 'Completed', value: completed, Icon: CheckCircle2 }] : []),
  ];

  const subtitle = {
    CUSTOMER: 'Track your service requests and leave reviews once a job is done.',
    PROVIDER: 'Manage your listings and respond to incoming jobs.',
    ADMIN: 'Moderate categories, accounts and every booking on the platform.',
  }[user.role];

  return (
    <div className="space-y-8">
      <Reveal>
        <h1 className="h2">Welcome back, {user.name.split(' ')[0]}</h1>
        <p className="mt-2 text-ink-500">{subtitle}</p>
      </Reveal>

      {error && <Alert>{error}</Alert>}

      {/* Stats */}
      <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" stagger={0.07}>
        {stats.map((stat) => {
          const body = (
            <>
              <div className="flex items-start justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                  <stat.Icon className="h-5 w-5" strokeWidth={1.9} />
                </span>
                {stat.href && <ArrowRight className="h-4 w-4 text-ink-300" />}
              </div>
              <p className="mt-4 font-display text-3xl font-bold text-ink-900">
                {stat.prefix}
                <Counter value={stat.value} />
              </p>
              <p className="mt-0.5 text-sm text-ink-500">{stat.label}</p>
            </>
          );

          return (
            <Stagger.Item key={stat.label}>
              {stat.href ? (
                <Link href={stat.href} className="card-hover block p-5">
                  {body}
                </Link>
              ) : (
                <div className="card p-5">{body}</div>
              )}
            </Stagger.Item>
          );
        })}
      </Stagger>

      {/* Quick actions */}
      <Reveal>
        <div className="grid gap-3 sm:grid-cols-3">
          {QUICK_ACTIONS[user.role].map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="group flex items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-ink-200 transition hover:ring-brand-300"
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink-100 text-ink-600 transition group-hover:bg-brand-600 group-hover:text-white">
                <action.Icon className="h-5 w-5" strokeWidth={1.9} />
              </span>
              <span className="text-sm font-medium text-ink-800">{action.label}</span>
              <ArrowRight className="ml-auto h-4 w-4 text-ink-300 transition-transform group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
      </Reveal>

      {/* Recent bookings */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="h3">Recent bookings</h2>
          <Link
            href="/dashboard/bookings"
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline"
          >
            View all
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {loading ? (
          <RowSkeleton count={3} />
        ) : bookings.length === 0 ? (
          <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-ink-100 text-ink-400">
              <CalendarCheck className="h-6 w-6" />
            </span>
            <p className="font-medium text-ink-800">No bookings yet</p>
            {user.role === 'CUSTOMER' && (
              <>
                <p className="max-w-xs text-sm text-ink-500">
                  Browse services and book your first professional.
                </p>
                <Link href="/services" className="btn-primary btn-sm mt-1">
                  Browse services
                </Link>
              </>
            )}
            {user.role === 'PROVIDER' && (
              <p className="max-w-xs text-sm text-ink-500">
                Once customers book your services, their requests appear here.
              </p>
            )}
          </div>
        ) : (
          <Stagger className="card divide-y divide-ink-100" stagger={0.06}>
            {bookings.map((booking) => (
              <Stagger.Item key={booking.id}>
                <Link
                  href="/dashboard/bookings"
                  className="flex flex-wrap items-center gap-4 p-4 transition hover:bg-ink-50"
                >
                  <Avatar
                    name={user.role === 'PROVIDER' ? booking.customer?.name : booking.provider?.user?.name}
                    src={
                      user.role === 'PROVIDER'
                        ? booking.customer?.avatarUrl
                        : booking.provider?.user?.avatarUrl
                    }
                    rounded="rounded-xl"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-ink-900">{booking.service?.title}</p>
                    <p className="truncate text-xs text-ink-500">
                      {formatDateTime(booking.scheduledAt)} ·{' '}
                      {user.role === 'PROVIDER' ? booking.customer?.name : booking.provider?.user?.name}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-ink-900">
                      {currency(booking.totalPrice)}
                    </span>
                    <span className={`badge ${STATUS_STYLE[booking.status]}`}>
                      {label(booking.status)}
                    </span>
                  </div>
                </Link>
              </Stagger.Item>
            ))}
          </Stagger>
        )}
      </section>
    </div>
  );
}
