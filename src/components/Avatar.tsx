'use client';

import { useEffect, useState } from 'react';
import { avatarFor, initialsAvatar } from '@/lib/images';

type AvatarProps = {
  name?: string | null;
  src?: string | null;
  /** Tailwind size classes, e.g. "h-10 w-10". */
  size?: string;
  /** Tailwind rounding, e.g. "rounded-full" or "rounded-xl". */
  rounded?: string;
  ring?: string;
  className?: string;
  priority?: boolean;
};

/**
 * Profile photo with a guaranteed fallback.
 *
 * A user's `avatarUrl` can be any URL they pasted in, so it may 404, be
 * rate-limited, or fail offline. When that happens we swap to a generated
 * initials avatar instead of leaving a broken image icon on the page.
 */
export default function Avatar({
  name,
  src,
  size = 'h-10 w-10',
  rounded = 'rounded-full',
  ring = 'ring-1 ring-ink-200',
  className = '',
  priority = false,
}: AvatarProps) {
  const resolved = avatarFor(name, src);
  const [current, setCurrent] = useState(resolved);

  // Reset when the underlying user changes, otherwise a failed image would
  // stay stuck on the fallback after navigating to a different person.
  useEffect(() => setCurrent(resolved), [resolved]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={current}
      alt={name ? `${name}'s profile photo` : ''}
      loading={priority ? 'eager' : 'lazy'}
      onError={() => {
        const fallback = initialsAvatar(name);
        if (current !== fallback) setCurrent(fallback);
      }}
      className={`shrink-0 bg-ink-100 object-cover ${size} ${rounded} ${ring} ${className}`}
    />
  );
}
