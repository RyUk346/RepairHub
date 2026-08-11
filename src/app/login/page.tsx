'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck, Sparkles, Wrench } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Alert } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';

const DEMO = [
  { label: 'Customer', email: 'ayesha@example.com', hint: 'Browse, book and review' },
  { label: 'Provider', email: 'rahim@repairhub.com', hint: 'Manage services and jobs' },
  { label: 'Admin', email: 'admin@repairhub.com', hint: 'Moderate the platform' },
];

const HIGHLIGHTS = [
  'Track every booking from request to review',
  'Message the provider assigned to your job',
  'Rate work only after it is actually completed',
];

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Pass123!');
    setError('');
  };

  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      {/* Form side */}
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="h2">Welcome back</h1>
          <p className="mt-2 text-ink-500">Log in to manage your bookings.</p>

          <form onSubmit={onSubmit} className="mt-8 space-y-5">
            {error && <Alert>{error}</Alert>}

            <div>
              <label className="label" htmlFor="email">
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  className="input pl-10"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  className="input pl-10 pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((show) => !show)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-400 transition hover:text-ink-700"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn-primary w-full" disabled={submitting}>
              {submitting ? (
                'Logging in…'
              ) : (
                <>
                  Log in <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-500">
            No account yet?{' '}
            <Link href="/register" className="font-semibold text-brand-700 hover:underline">
              Create one
            </Link>
          </p>

          {/* Demo accounts */}
          <div className="mt-8 rounded-2xl bg-ink-50 p-5 ring-1 ring-ink-200">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-500">
              <Sparkles className="h-3.5 w-3.5" /> Demo accounts
            </p>
            <div className="mt-3 space-y-2">
              {DEMO.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => fillDemo(account.email)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl bg-white px-4 py-2.5 text-left ring-1 ring-ink-200 transition hover:ring-brand-300"
                >
                  <span>
                    <span className="block text-sm font-medium text-ink-900">{account.label}</span>
                    <span className="block text-xs text-ink-500">{account.hint}</span>
                  </span>
                  <span className="text-xs font-medium text-brand-600">Use</span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-center text-xs text-ink-400">
              All demo accounts use the password <code className="font-mono">Pass123!</code>
            </p>
          </div>
        </motion.div>
      </div>

      {/* Brand side */}
      <div className="relative hidden overflow-hidden bg-ink-900 lg:block">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -right-20 top-10 h-96 w-96 rounded-full bg-brand-600/25 blur-3xl" />
          <div className="absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-emerald-500/15 blur-3xl" />
        </div>

        <div className="relative flex h-full flex-col justify-center px-12 xl:px-20">
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-600 text-white">
              <Wrench className="h-6 w-6" strokeWidth={2.2} />
            </span>

            <h2 className="mt-8 font-display text-3xl font-bold leading-tight text-white xl:text-4xl">
              Your home, sorted — without the phone tag.
            </h2>
            <p className="mt-4 max-w-md leading-relaxed text-ink-400">
              One account gives you verified professionals, upfront pricing and a job status you can
              actually follow.
            </p>

            <ul className="mt-10 space-y-4">
              {HIGHLIGHTS.map((item, i) => (
                <motion.li
                  key={item}
                  className="flex items-start gap-3 text-sm text-ink-300"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.35 + i * 0.1 }}
                >
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-400" />
                  {item}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
