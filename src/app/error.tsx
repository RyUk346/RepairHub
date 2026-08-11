'use client';

import { AlertTriangle, Home, RotateCw } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="grid min-h-[70vh] place-items-center px-4 py-20">
      <div className="max-w-md text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-100">
          <AlertTriangle className="h-8 w-8" strokeWidth={1.9} />
        </span>

        <h1 className="h2 mt-6">Something went wrong</h1>
        <p className="lede mt-3">
          An unexpected error stopped this page from loading. Trying again usually fixes it.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button onClick={reset} className="btn-primary">
            <RotateCw className="h-4 w-4" /> Try again
          </button>
          <Link href="/" className="btn-secondary">
            <Home className="h-4 w-4" /> Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
