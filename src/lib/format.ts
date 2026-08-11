import type { RequestStatus, UrgencyLevel } from './types';

export const currency = (value: string | number): string =>
  `৳${Number(value).toLocaleString('en-BD', { maximumFractionDigits: 0 })}`;

export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export const formatDateTime = (iso: string): string =>
  new Date(iso).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

export const duration = (minutes: number): string => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h}h`;
  return `${m}m`;
};

export const STATUS_STYLE: Record<RequestStatus, string> = {
  PENDING: 'bg-amber-50 text-amber-700 ring-amber-200',
  ACCEPTED: 'bg-sky-50 text-sky-700 ring-sky-200',
  IN_PROGRESS: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  CANCELLED: 'bg-ink-100 text-ink-600 ring-ink-200',
  REJECTED: 'bg-rose-50 text-rose-700 ring-rose-200',
};

export const URGENCY_STYLE: Record<UrgencyLevel, string> = {
  LOW: 'bg-ink-100 text-ink-600 ring-ink-200',
  NORMAL: 'bg-sky-50 text-sky-700 ring-sky-200',
  HIGH: 'bg-orange-50 text-orange-700 ring-orange-200',
  EMERGENCY: 'bg-rose-50 text-rose-700 ring-rose-200',
};

/** Mirrors the server's state machine so the UI only offers legal moves. */
export const NEXT_STATUSES: Record<RequestStatus, RequestStatus[]> = {
  PENDING: ['ACCEPTED', 'REJECTED', 'CANCELLED'],
  ACCEPTED: ['IN_PROGRESS', 'CANCELLED'],
  IN_PROGRESS: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
  REJECTED: [],
};

export const label = (value: string): string =>
  value.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
