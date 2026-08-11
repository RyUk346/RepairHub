'use client';

import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  CalendarClock,
  Clock,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Star,
} from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import DateTimePicker from '@/components/DateTimePicker';
import { Reveal } from '@/components/motion';
import { Alert, Spinner, Stars } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { currency, duration, formatDate } from '@/lib/format';
import { categoryIcon } from '@/lib/icons';
import Avatar from '@/components/Avatar';
import { serviceImage } from '@/lib/images';
import type { BookedSlots, Service, UrgencyLevel } from '@/lib/types';

const URGENCIES: { value: UrgencyLevel; label: string; hint: string }[] = [
  { value: 'LOW', label: 'Low', hint: 'Whenever suits' },
  { value: 'NORMAL', label: 'Normal', hint: 'Within a few days' },
  { value: 'HIGH', label: 'High', hint: 'As soon as possible' },
  { value: 'EMERGENCY', label: 'Emergency', hint: 'Needs attention today' },
];

const GUARANTEES = [
  { Icon: ShieldCheck, text: 'Identity-checked professional' },
  { Icon: CalendarClock, text: 'Free to cancel before it starts' },
  { Icon: Star, text: 'Rated only by real customers' },
];

export default function ServiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();

  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [bookedSlots, setBookedSlots] = useState<Date[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [scheduledAt, setScheduledAt] = useState<Date | null>(null);
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [urgency, setUrgency] = useState<UrgencyLevel>('NORMAL');
  const [booking, setBooking] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [success, setSuccess] = useState('');

  // Providers need an hour's notice, so nothing sooner than that is offered.
  // Memoised so the picker's derived slot list stays stable between renders.
  // Must stay above the early returns below — every hook has to run on every
  // render, or React sees a different hook count and throws.
  const earliestSlot = useMemo(() => new Date(Date.now() + 60 * 60 * 1000), []);

  const load = useCallback(async () => {
    try {
      const res = await api.get<Service>(`/services/${id}`, undefined, false);
      setService(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load this service');
    } finally {
      setLoading(false);
    }
  }, [id]);

  /**
   * Times this provider already holds, so the picker can grey them out rather
   * than letting the customer submit and get a 409 back.
   */
  const loadBookedSlots = useCallback(async (providerId: string) => {
    setLoadingSlots(true);
    try {
      const res = await api.get<BookedSlots>(`/providers/${providerId}/booked-slots`, undefined, false);
      setBookedSlots(res.data.slots.map((iso) => new Date(iso)));
    } catch {
      // Not fatal — the picker just shows every slot as open, and the API
      // still rejects a clash on submit.
      setBookedSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (service?.provider?.id) void loadBookedSlots(service.provider.id);
  }, [service?.provider?.id, loadBookedSlots]);

  useEffect(() => {
    if (user?.address && !address) setAddress(user.address);
  }, [user, address]);

  const onBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError('');
    setSuccess('');

    if (!user) {
      router.push('/login');
      return;
    }

    if (!scheduledAt) {
      setBookingError('Please choose a date and time for the visit');
      return;
    }

    setBooking(true);
    try {
      await api.post('/bookings', {
        serviceId: id,
        scheduledAt: scheduledAt.toISOString(),
        address,
        notes: notes || undefined,
        urgency,
      });
      setSuccess('Booking requested. Track it from your dashboard.');
      setScheduledAt(null);
      setNotes('');
      if (service?.provider?.id) void loadBookedSlots(service.provider.id);
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <Spinner label="Loading service…" />;
  if (error || !service) {
    return (
      <div className="container-page py-16">
        <Alert>{error || 'Service not found'}</Alert>
        <Link href="/services" className="btn-secondary mt-6">
          <ArrowLeft className="h-4 w-4" /> Back to services
        </Link>
      </div>
    );
  }

  const rating = Number(service.provider?.avgRating ?? 0);
  const reviews = service.reviews ?? [];
  const Icon = categoryIcon(service.category?.icon, service.category?.name);
  const canBook = !user || user.role === 'CUSTOMER';

  const ratingSpread = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));

  return (
    <>
      {/* Hero image */}
      <section className="relative h-[280px] overflow-hidden bg-ink-900 sm:h-[380px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={serviceImage(service.imageUrl, service.category?.slug)}
          alt={service.title}
          className="h-full w-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/60 to-ink-900/20" />

        <div className="container-page absolute inset-x-0 bottom-0 pb-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm text-white/80 transition hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" /> All services
            </Link>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="badge bg-white/15 text-white ring-white/25 backdrop-blur">
                <Icon className="h-3.5 w-3.5" /> {service.category?.name}
              </span>
              <span className="badge bg-white/15 text-white ring-white/25 backdrop-blur">
                <Clock className="h-3.5 w-3.5" /> {duration(service.durationMinutes)}
              </span>
              {service.provider?.isVerified && (
                <span className="badge bg-emerald-500/25 text-emerald-100 ring-emerald-300/30 backdrop-blur">
                  <BadgeCheck className="h-3.5 w-3.5" /> Verified provider
                </span>
              )}
            </div>

            <h1 className="mt-4 max-w-3xl font-display text-3xl font-bold leading-tight text-white text-balance sm:text-4xl">
              {service.title}
            </h1>

            <div className="mt-3 flex items-center gap-2">
              <Stars rating={rating} size={16} />
              <span className="text-sm text-white/80">
                {rating > 0 ? `${rating.toFixed(1)} · ` : ''}
                {service._count?.reviews ?? reviews.length} review
                {(service._count?.reviews ?? reviews.length) === 1 ? '' : 's'}
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="container-page grid gap-10 py-12 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-10 lg:col-span-2">
          <Reveal>
            <h2 className="h3">About this service</h2>
            <p className="mt-4 whitespace-pre-line leading-relaxed text-ink-600">{service.description}</p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {GUARANTEES.map((item) => (
                <div key={item.text} className="flex items-center gap-2.5 rounded-xl bg-ink-50 px-4 py-3">
                  <item.Icon className="h-4.5 w-4.5 shrink-0 text-brand-600" />
                  <span className="text-xs text-ink-700">{item.text}</span>
                </div>
              ))}
            </div>
          </Reveal>

          {/* Provider */}
          {service.provider && (
            <Reveal>
              <h2 className="h3">Your provider</h2>
              <div className="card mt-4 p-6">
                <div className="flex flex-wrap items-start gap-5">
                  <Avatar
                    name={service.provider.user?.name}
                    src={service.provider.user?.avatarUrl}
                    size="h-16 w-16"
                    rounded="rounded-2xl"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 font-display text-lg font-semibold text-ink-900">
                      {service.provider.user?.name}
                      {service.provider.isVerified && (
                        <span className="badge bg-emerald-50 text-emerald-700 ring-emerald-200">
                          <BadgeCheck className="h-3.5 w-3.5" /> Verified
                        </span>
                      )}
                    </p>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-500">
                      <Stars rating={rating} size={13} showValue />
                      <span className="inline-flex items-center gap-1.5">
                        <Briefcase className="h-3.5 w-3.5" /> {service.provider.totalJobs} jobs done
                      </span>
                      {service.provider.serviceArea && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5" /> {service.provider.serviceArea}
                        </span>
                      )}
                    </div>

                    {service.provider.bio && (
                      <p className="mt-3 text-sm leading-relaxed text-ink-600">{service.provider.bio}</p>
                    )}
                  </div>

                  <Link href={`/providers/${service.provider.id}`} className="btn-secondary btn-sm shrink-0">
                    Full profile
                  </Link>
                </div>
              </div>
            </Reveal>
          )}

          {/* Reviews */}
          <Reveal>
            <div className="flex items-center justify-between">
              <h2 className="h3">Reviews ({reviews.length})</h2>
            </div>

            {reviews.length === 0 ? (
              <div className="card mt-4 flex flex-col items-center gap-2 px-6 py-12 text-center">
                <MessageSquare className="h-8 w-8 text-ink-300" />
                <p className="text-sm font-medium text-ink-700">No reviews yet</p>
                <p className="max-w-xs text-sm text-ink-500">
                  Be the first to book this service and share how it went.
                </p>
              </div>
            ) : (
              <>
                {/* Distribution */}
                <div className="card mt-4 flex flex-wrap items-center gap-8 p-6">
                  <div className="text-center">
                    <p className="font-display text-4xl font-bold text-ink-900">{rating.toFixed(1)}</p>
                    <Stars rating={rating} size={14} className="mt-1" />
                    <p className="mt-1 text-xs text-ink-500">{reviews.length} reviews</p>
                  </div>

                  <div className="min-w-[200px] flex-1 space-y-1.5">
                    {ratingSpread.map(({ star, count }) => (
                      <div key={star} className="flex items-center gap-2.5 text-xs">
                        <span className="w-3 text-ink-500">{star}</span>
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-100">
                          <motion.div
                            className="h-full rounded-full bg-amber-400"
                            initial={{ width: 0 }}
                            whileInView={{ width: `${(count / reviews.length) * 100}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                          />
                        </div>
                        <span className="w-6 text-right text-ink-500">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  {reviews.map((review, index) => (
                    <motion.div
                      key={review.id}
                      className="card p-5"
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: index * 0.05 }}
                    >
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
                    </motion.div>
                  ))}
                </div>
              </>
            )}
          </Reveal>
        </div>

        {/* Booking panel */}
        <aside>
          <div className="sticky top-24">
            <motion.div
              className="card p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <div className="flex items-end justify-between">
                <div>
                  <p className="font-display text-3xl font-bold text-ink-900">
                    {currency(service.basePrice)}
                  </p>
                  <p className="mt-1 text-sm text-ink-500">
                    Base price · {duration(service.durationMinutes)}
                  </p>
                </div>
              </div>

              {!canBook ? (
                <div className="mt-5">
                  <Alert kind="info">
                    You&apos;re signed in as a {user?.role.toLowerCase()}. Only customer accounts can
                    book services.
                  </Alert>
                </div>
              ) : (
                <form onSubmit={onBook} className="mt-6 space-y-4">
                  {bookingError && <Alert>{bookingError}</Alert>}
                  {success && (
                    <Alert kind="success">
                      {success}{' '}
                      <Link href="/dashboard/bookings" className="font-medium underline">
                        View bookings
                      </Link>
                    </Alert>
                  )}

                  <div>
                    <label className="label">When should we come?</label>
                    <DateTimePicker
                      value={scheduledAt}
                      onChange={setScheduledAt}
                      minDate={earliestSlot}
                      bookedSlots={bookedSlots}
                      loadingSlots={loadingSlots}
                    />
                  </div>

                  <div>
                    <label className="label">Service address</label>
                    <input
                      required
                      className="input"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House, road, area"
                    />
                  </div>

                  <div>
                    <label className="label">How urgent is it?</label>
                    <div className="grid grid-cols-2 gap-2">
                      {URGENCIES.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setUrgency(option.value)}
                          className={`rounded-xl px-3 py-2.5 text-left transition ${
                            urgency === option.value
                              ? 'bg-brand-600 text-white shadow-sm'
                              : 'bg-white text-ink-700 ring-1 ring-inset ring-ink-200 hover:bg-ink-50'
                          }`}
                        >
                          <span className="block text-sm font-medium">{option.label}</span>
                          <span
                            className={`block text-[11px] ${
                              urgency === option.value ? 'text-brand-100' : 'text-ink-400'
                            }`}
                          >
                            {option.hint}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="label">Notes (optional)</label>
                    <textarea
                      rows={3}
                      className="input resize-y"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Anything the provider should know before arriving"
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn-primary w-full"
                    disabled={booking || (!!user && !scheduledAt)}
                  >
                    {booking ? 'Requesting…' : user ? 'Request booking' : 'Log in to book'}
                  </button>

                  <p className="text-center text-xs text-ink-400">
                    You won&apos;t be charged now — you pay the provider once the job is done.
                  </p>
                </form>
              )}
            </motion.div>
          </div>
        </aside>
      </section>
    </>
  );
}
