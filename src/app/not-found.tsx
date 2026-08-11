'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, Home, Search, Wrench } from 'lucide-react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="grid min-h-[70vh] place-items-center px-4 py-20">
      <motion.div
        className="text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <motion.span
          className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-brand-50 text-brand-600 ring-1 ring-brand-100"
          animate={{ rotate: [0, -12, 12, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 1.5 }}
        >
          <Wrench className="h-9 w-9" strokeWidth={1.9} />
        </motion.span>

        <p className="mt-8 font-display text-6xl font-bold text-ink-200">404</p>
        <h1 className="h2 mt-3">This page needs fixing</h1>
        <p className="lede mx-auto mt-3 max-w-md">
          The page you were looking for doesn&apos;t exist, or it may have moved somewhere else.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">
            <Home className="h-4 w-4" /> Back to home
          </Link>
          <Link href="/services" className="btn-secondary">
            <Search className="h-4 w-4" /> Browse services
          </Link>
        </div>

        <Link
          href="/contact"
          className="mt-8 inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-800"
        >
          <ArrowLeft className="h-4 w-4" /> Think this is a mistake? Tell us
        </Link>
      </motion.div>
    </div>
  );
}
