'use client';

import {
  CalendarCheck,
  Clock,
  MapPin,
  MessageSquare,
  Phone,
  Star,
  Trash2,
  Wallet,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Reveal, Stagger } from '@/components/motion';
import { Alert, EmptyState, Modal, Pagination, RowSkeleton, Stars } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import {
  currency,
  formatDateTime,
  label,
  NEXT_STATUSES,
  STATUS_STYLE,
  URGENCY_STYLE,
} from '@/lib/format';
import Avatar from '@/components/Avatar';
import type { ApiMeta, Booking, RequestStatus } from '@/lib/types';

const STATUSES: RequestStatus[] = [
  'PENDING',
  'ACCEPTED',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
  'REJECTED',
];

export default function BookingsPage() {
  const { user } = useAuth();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState('');

  const [status, setStatus] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);

  const [reviewTarget, setReviewTarget] = useState<Booking | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  const isAdmin = user?.role === 'ADMIN';
  const isProvider = user?.role === 'PROVIDER';

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchTerm(searchInput);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const path = isAdmin ? '/bookings' : '/bookings/my-bookings';
      const res = await api.get<Booking[]>(path, {
        page,
        limit: 10,
        status,
        searchTerm,
        sortBy: 'scheduledAt',
        sortOrder: 'desc',
      });
      setBookings(res.data);
      setMeta(res.meta ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, [user, isAdmin, page, status, searchTerm]);

  useEffect(() => {
    void load();
  }, [load]);

  const changeStatus = async (booking: Booking, next: RequestStatus) => {
    setBusyId(booking.id);
    setError('');
    setNotice('');
    try {
      await api.patch(`/bookings/${booking.id}/status`, { status: next });
      setNotice(`Booking moved to ${label(next)}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the status');
    } finally {
      setBusyId('');
    }
  };

  const remove = async (booking: Booking) => {
    if (!window.confirm('Delete this booking? It will be hidden but kept for records.')) return;
    setBusyId(booking.id);
    setError('');
    try {
      await api.del(`/bookings/${booking.id}`);
      setNotice('Booking deleted.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete the booking');
    } finally {
      setBusyId('');
    }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setReviewError('');
    try {
      await api.post('/reviews', { bookingId: reviewTarget.id, rating, comment: comment || undefined });
      setReviewTarget(null);
      setComment('');
      setRating(5);
      setNotice('Thanks — your review is live.');
      await load();
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Could not submit the review');
    }
  };

  /** Only offer transitions this role is actually allowed to make. */
  const allowedMoves = (booking: Booking): RequestStatus[] => {
    const moves = NEXT_STATUSES[booking.status];
    if (isAdmin || isProvider) return moves;
    return moves.filter((move) => move === 'CANCELLED');
  };

  const counts = STATUSES.map((s) => ({ s, n: bookings.filter((b) => b.status === s).length }));

  return (
    <div className="space-y-6">
      <Reveal>
        <h1 className="h2">{isAdmin ? 'All bookings' : 'Your bookings'}</h1>
        <p className="mt-2 text-ink-500">
          {meta ? `${meta.total} record${meta.total === 1 ? '' : 's'} in total` : 'Loading…'}
        </p>
      </Reveal>

      {/* Filters */}
      <div className="card flex flex-wrap gap-3 p-4">
        <input
          className="input min-w-[200px] flex-1"
          placeholder="Search service, address or notes…"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <select
          className="input w-full sm:w-48"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {label(s)}
            </option>
          ))}
        </select>
      </div>

      {/* Status chips for the current page */}
      {!loading && bookings.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {counts
            .filter((c) => c.n > 0)
            .map((c) => (
              <span key={c.s} className={`badge ${STATUS_STYLE[c.s]}`}>
                {label(c.s)} · {c.n}
              </span>
            ))}
        </div>
      )}

      {error && <Alert>{error}</Alert>}
      {notice && <Alert kind="success">{notice}</Alert>}

      {loading ? (
        <RowSkeleton count={4} />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No bookings match these filters"
          description={
            user?.role === 'CUSTOMER'
              ? 'Browse services and book your first professional.'
              : 'Requests from customers will show up here.'
          }
          actionHref={user?.role === 'CUSTOMER' ? '/services' : undefined}
          actionLabel={user?.role === 'CUSTOMER' ? 'Browse services' : undefined}
        />
      ) : (
        <>
          <Stagger className="space-y-4" stagger={0.06}>
            {bookings.map((booking) => {
              const moves = allowedMoves(booking);
              const canReview =
                user?.role === 'CUSTOMER' && booking.status === 'COMPLETED' && !booking.review;
              const counterparty = isProvider || isAdmin ? booking.customer : booking.provider?.user;

              return (
                <Stagger.Item key={booking.id}>
                  <article className="card overflow-hidden">
                    {/* Header */}
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink-100 p-5">
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar
                          name={counterparty?.name}
                          src={counterparty?.avatarUrl}
                          size="h-11 w-11"
                          rounded="rounded-xl"
                        />
                        <div className="min-w-0">
                          <h3 className="truncate font-display text-base font-semibold text-ink-900">
                            {booking.service?.title}
                          </h3>
                          <p className="truncate text-sm text-ink-500">
                            {isProvider || isAdmin ? 'Customer' : 'Provider'}: {counterparty?.name}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`badge ${URGENCY_STYLE[booking.urgency]}`}>
                          {label(booking.urgency)}
                        </span>
                        <span className={`badge ${STATUS_STYLE[booking.status]}`}>
                          {label(booking.status)}
                        </span>
                      </div>
                    </div>

                    {/* Details */}
                    <dl className="grid gap-4 p-5 sm:grid-cols-3">
                      <div className="flex items-start gap-2.5">
                        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" />
                        <div>
                          <dt className="text-xs uppercase tracking-wide text-ink-400">Scheduled</dt>
                          <dd className="mt-0.5 text-sm text-ink-800">
                            {formatDateTime(booking.scheduledAt)}
                          </dd>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" />
                        <div className="min-w-0">
                          <dt className="text-xs uppercase tracking-wide text-ink-400">Address</dt>
                          <dd className="mt-0.5 text-sm text-ink-800">{booking.address}</dd>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" />
                        <div>
                          <dt className="text-xs uppercase tracking-wide text-ink-400">Price</dt>
                          <dd className="mt-0.5 text-sm font-semibold text-ink-900">
                            {currency(booking.totalPrice)}
                          </dd>
                        </div>
                      </div>
                    </dl>

                    {(booking.notes || ((isProvider || isAdmin) && booking.customer?.phone)) && (
                      <div className="space-y-2 px-5 pb-5">
                        {booking.notes && (
                          <p className="flex items-start gap-2 rounded-xl bg-ink-50 px-3.5 py-2.5 text-sm text-ink-600">
                            <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" />
                            {booking.notes}
                          </p>
                        )}
                        {(isProvider || isAdmin) && booking.customer?.phone && (
                          <a
                            href={`tel:${booking.customer.phone}`}
                            className="inline-flex items-center gap-2 text-sm font-medium text-brand-700 hover:underline"
                          >
                            <Phone className="h-4 w-4" /> {booking.customer.phone}
                          </a>
                        )}
                      </div>
                    )}

                    {booking.review && (
                      <div className="mx-5 mb-5 flex items-start gap-3 rounded-xl bg-amber-50 px-4 py-3 ring-1 ring-inset ring-amber-200">
                        <Stars rating={booking.review.rating} size={13} />
                        <p className="text-sm text-ink-700">
                          {booking.review.comment ?? 'Reviewed'}
                        </p>
                      </div>
                    )}

                    {/* Actions */}
                    {(moves.length > 0 || canReview) && (
                      <div className="flex flex-wrap gap-2 border-t border-ink-100 bg-ink-50/60 p-4">
                        {moves.map((next) => (
                          <button
                            key={next}
                            onClick={() => changeStatus(booking, next)}
                            disabled={busyId === booking.id}
                            className={
                              next === 'CANCELLED' || next === 'REJECTED'
                                ? 'btn-secondary btn-sm text-rose-600'
                                : 'btn-primary btn-sm'
                            }
                          >
                            {label(next)}
                          </button>
                        ))}

                        {canReview && (
                          <button onClick={() => setReviewTarget(booking)} className="btn-secondary btn-sm">
                            <Star className="h-3.5 w-3.5" /> Leave a review
                          </button>
                        )}

                        {(user?.role === 'CUSTOMER' || isAdmin) && booking.status !== 'IN_PROGRESS' && (
                          <button
                            onClick={() => remove(booking)}
                            disabled={busyId === booking.id}
                            className="btn-ghost btn-sm ml-auto text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>
                        )}
                      </div>
                    )}
                  </article>
                </Stagger.Item>
              );
            })}
          </Stagger>

          <Pagination page={meta?.page ?? 1} totalPages={meta?.totalPages ?? 1} onChange={setPage} />
        </>
      )}

      {/* Review modal */}
      <Modal open={!!reviewTarget} title="How did it go?" onClose={() => setReviewTarget(null)}>
        <form onSubmit={submitReview} className="space-y-5">
          {reviewError && <Alert>{reviewError}</Alert>}

          <p className="text-sm text-ink-600">{reviewTarget?.service?.title}</p>

          <div>
            <label className="label">Your rating</label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className="transition-transform hover:scale-110"
                  aria-label={`${n} star`}
                >
                  <Star
                    className={`h-8 w-8 ${
                      n <= rating ? 'fill-amber-400 text-amber-400' : 'fill-ink-200 text-ink-200'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Comment (optional)</label>
            <textarea
              rows={4}
              className="input resize-y"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What went well, and what could have been better?"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReviewTarget(null)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Submit review
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
