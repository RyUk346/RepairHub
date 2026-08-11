'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, Info, Star, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';

export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-sm text-ink-500">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-ink-200 border-t-brand-600" />
      {label}
    </div>
  );
}

/** Card-shaped placeholders so lists don't jump when data arrives. */
export function CardSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card overflow-hidden">
          <div className="skeleton h-44 w-full rounded-none" />
          <div className="space-y-3 p-5">
            <div className="skeleton h-3 w-20" />
            <div className="skeleton h-4 w-3/4" />
            <div className="skeleton h-3 w-full" />
            <div className="flex items-center justify-between pt-3">
              <div className="skeleton h-8 w-28" />
              <div className="skeleton h-5 w-16" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function RowSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card space-y-3 p-5">
          <div className="skeleton h-4 w-1/3" />
          <div className="skeleton h-3 w-1/2" />
          <div className="skeleton h-3 w-full" />
        </div>
      ))}
    </div>
  );
}

const ALERT_STYLES = {
  error: { cls: 'bg-rose-50 text-rose-800 ring-rose-200', Icon: AlertCircle },
  success: { cls: 'bg-emerald-50 text-emerald-800 ring-emerald-200', Icon: CheckCircle2 },
  info: { cls: 'bg-sky-50 text-sky-800 ring-sky-200', Icon: Info },
};

export function Alert({
  kind = 'error',
  children,
}: {
  kind?: keyof typeof ALERT_STYLES;
  children: React.ReactNode;
}) {
  const { cls, Icon } = ALERT_STYLES[kind];
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm ring-1 ring-inset ${cls}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div>{children}</div>
    </motion.div>
  );
}

export function EmptyState({
  title,
  description,
  actionHref,
  actionLabel,
  icon: IconComponent,
}: {
  title: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
  icon?: React.ElementType;
}) {
  return (
    <div className="card grid place-items-center gap-3 px-6 py-16 text-center">
      {IconComponent && (
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-ink-100 text-ink-400">
          <IconComponent className="h-6 w-6" />
        </span>
      )}
      <p className="text-base font-semibold text-ink-800">{title}</p>
      {description && <p className="max-w-sm text-sm text-ink-500">{description}</p>}
      {actionHref && actionLabel && (
        <Link href={actionHref} className="btn-primary btn-sm mt-2">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

export function Stars({
  rating,
  size = 14,
  showValue = false,
  className = '',
}: {
  rating: number;
  size?: number;
  showValue?: boolean;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          width={size}
          height={size}
          className={n <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'fill-ink-200 text-ink-200'}
        />
      ))}
      {showValue && (
        <span className="ml-1 text-xs font-medium text-ink-600">
          {rating > 0 ? rating.toFixed(1) : 'New'}
        </span>
      )}
    </span>
  );
}

export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === totalPages || Math.abs(n - page) <= 1,
  );

  return (
    <nav className="flex items-center justify-center gap-1.5 pt-10">
      <button
        className="btn-secondary btn-sm"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {pages.map((n, i) => (
        <span key={n} className="flex items-center gap-1.5">
          {i > 0 && n - pages[i - 1] > 1 && <span className="px-1 text-ink-400">…</span>}
          <button
            onClick={() => onChange(n)}
            className={`h-8 w-8 rounded-lg text-sm font-medium transition ${
              n === page
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-ink-600 ring-1 ring-inset ring-ink-200 hover:bg-ink-50'
            }`}
          >
            {n}
          </button>
        </span>
      ))}

      <button
        className="btn-secondary btn-sm"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    if (open) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 grid place-items-center bg-ink-900/50 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="card max-h-[90vh] w-full max-w-lg overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <h3 className="h3">{title}</h3>
              <button
                onClick={onClose}
                className="grid h-8 w-8 place-items-center rounded-lg text-ink-400 transition hover:bg-ink-100 hover:text-ink-700"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Section heading used across the marketing pages. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'center' | 'left';
}) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2 className={`h2 ${eyebrow ? 'mt-4' : ''} text-balance`}>{title}</h2>
      {description && <p className="lede mt-4 text-balance">{description}</p>}
    </div>
  );
}
