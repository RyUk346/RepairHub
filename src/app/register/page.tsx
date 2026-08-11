'use client';

import { motion } from 'framer-motion';
import {
  ArrowRight,
  Briefcase,
  Eye,
  EyeOff,
  Home,
  Lock,
  Mail,
  MapPin,
  Phone,
  User as UserIcon,
  Wallet,
  Wrench,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Alert } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import type { UserRole } from '@/lib/types';

const ROLE_OPTIONS: { value: UserRole; title: string; body: string; Icon: React.ElementType }[] = [
  { value: 'CUSTOMER', title: 'I need a service', body: 'Book vetted professionals', Icon: Home },
  { value: 'PROVIDER', title: 'I provide services', body: 'List your trade and get booked', Icon: Wrench },
];

const CUSTOMER_PERKS = [
  'See the price before you commit',
  'Track the job from request to review',
  'Free to cancel before work starts',
];

const PROVIDER_PERKS = [
  'No signup fee and no lead charges',
  'You set your own prices and schedule',
  'Ratings from completed jobs build your profile',
];

/** Rough strength meter, purely to guide the user — the API enforces 6+ characters. */
const strengthOf = (password: string): { score: number; label: string; colour: string } => {
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  const levels = [
    { label: 'Too short', colour: 'bg-rose-500' },
    { label: 'Weak', colour: 'bg-rose-500' },
    { label: 'Fair', colour: 'bg-amber-500' },
    { label: 'Good', colour: 'bg-emerald-500' },
    { label: 'Strong', colour: 'bg-emerald-600' },
    { label: 'Very strong', colour: 'bg-emerald-600' },
  ];
  return { score, ...levels[score] };
};

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();

  const [role, setRole] = useState<UserRole>('CUSTOMER');
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    bio: '',
    experienceYears: '',
    hourlyRate: '',
    serviceArea: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const set =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const strength = strengthOf(form.password);
  const perks = role === 'PROVIDER' ? PROVIDER_PERKS : CUSTOMER_PERKS;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone || undefined,
        address: form.address || undefined,
        role,
        ...(role === 'PROVIDER'
          ? {
              bio: form.bio || undefined,
              experienceYears: form.experienceYears ? Number(form.experienceYears) : undefined,
              hourlyRate: form.hourlyRate ? Number(form.hourlyRate) : undefined,
              serviceArea: form.serviceArea || undefined,
            }
          : {}),
      });
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-[1.1fr_0.9fr]">
      {/* Form side */}
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <motion.div
          className="w-full max-w-xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="h2">Create your account</h1>
          <p className="mt-2 text-ink-500">Takes about a minute. No card required.</p>

          {/* Role switch */}
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            {ROLE_OPTIONS.map((option) => {
              const active = role === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setRole(option.value)}
                  className={`relative rounded-2xl p-4 text-left transition ${
                    active
                      ? 'bg-brand-50 ring-2 ring-brand-600'
                      : 'bg-white ring-1 ring-ink-200 hover:ring-ink-300'
                  }`}
                >
                  <span
                    className={`grid h-10 w-10 place-items-center rounded-xl ${
                      active ? 'bg-brand-600 text-white' : 'bg-ink-100 text-ink-500'
                    }`}
                  >
                    <option.Icon className="h-5 w-5" strokeWidth={1.9} />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-ink-900">{option.title}</p>
                  <p className="mt-0.5 text-xs text-ink-500">{option.body}</p>
                </button>
              );
            })}
          </div>

          <form onSubmit={onSubmit} className="mt-7 space-y-5">
            {error && <Alert>{error}</Alert>}

            <div>
              <label className="label">Full name *</label>
              <div className="relative">
                <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  required
                  className="input pl-10"
                  value={form.name}
                  onChange={set('name')}
                  placeholder="Ayesha Siddiqua"
                />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="label">Email *</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    className="input pl-10"
                    value={form.email}
                    onChange={set('email')}
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="label">Password *</label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                  <input
                    required
                    minLength={6}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className="input pl-10 pr-10"
                    value={form.password}
                    onChange={set('password')}
                    placeholder="At least 6 characters"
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

                {form.password && (
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex h-1 flex-1 gap-1">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <span
                          key={i}
                          className={`h-full flex-1 rounded-full transition-colors ${
                            i < strength.score ? strength.colour : 'bg-ink-200'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-ink-500">{strength.label}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="label">Phone</label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                  <input
                    className="input pl-10"
                    value={form.phone}
                    onChange={set('phone')}
                    placeholder="+880 1812-345678"
                  />
                </div>
              </div>

              <div>
                <label className="label">Address</label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                  <input
                    className="input pl-10"
                    value={form.address}
                    onChange={set('address')}
                    placeholder="Dhanmondi, Dhaka"
                  />
                </div>
              </div>
            </div>

            {role === 'PROVIDER' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                transition={{ duration: 0.3 }}
                className="space-y-5 overflow-hidden rounded-2xl bg-ink-50 p-5 ring-1 ring-ink-200"
              >
                <p className="flex items-center gap-2 text-sm font-semibold text-ink-800">
                  <Briefcase className="h-4 w-4 text-brand-600" /> Provider details
                </p>

                <div>
                  <label className="label">Short bio</label>
                  <textarea
                    rows={3}
                    className="input resize-y"
                    value={form.bio}
                    onChange={set('bio')}
                    placeholder="Licensed plumber with 10 years of residential experience."
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="label">Years</label>
                    <input
                      type="number"
                      min={0}
                      className="input"
                      value={form.experienceYears}
                      onChange={set('experienceYears')}
                      placeholder="10"
                    />
                  </div>
                  <div>
                    <label className="label">Hourly rate</label>
                    <div className="relative">
                      <Wallet className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                      <input
                        type="number"
                        min={0}
                        className="input pl-9"
                        value={form.hourlyRate}
                        onChange={set('hourlyRate')}
                        placeholder="850"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="label">Service area</label>
                    <input
                      className="input"
                      value={form.serviceArea}
                      onChange={set('serviceArea')}
                      placeholder="Dhanmondi"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            <button type="submit" className="btn-primary w-full" disabled={submitting}>
              {submitting ? (
                'Creating account…'
              ) : (
                <>
                  Create account <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <p className="text-center text-xs text-ink-400">
              By signing up you agree to our terms of service and privacy policy.
            </p>
          </form>

          <p className="mt-6 text-center text-sm text-ink-500">
            Already registered?{' '}
            <Link href="/login" className="font-semibold text-brand-700 hover:underline">
              Log in
            </Link>
          </p>
        </motion.div>
      </div>

      {/* Brand side */}
      <div className="relative hidden overflow-hidden bg-ink-900 lg:block">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 top-16 h-96 w-96 rounded-full bg-brand-600/25 blur-3xl" />
          <div className="absolute -bottom-20 -right-16 h-80 w-80 rounded-full bg-emerald-500/15 blur-3xl" />
        </div>

        <div className="relative flex h-full flex-col justify-center px-12 xl:px-16">
          <motion.div
            key={role}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-200 ring-1 ring-inset ring-white/15">
              {role === 'PROVIDER' ? 'For professionals' : 'For households'}
            </span>

            <h2 className="mt-6 font-display text-3xl font-bold leading-tight text-white">
              {role === 'PROVIDER'
                ? 'Turn your trade into a steady stream of bookings.'
                : 'Book a professional you can actually count on.'}
            </h2>

            <ul className="mt-8 space-y-4">
              {perks.map((perk, i) => (
                <motion.li
                  key={perk}
                  className="flex items-start gap-3 text-sm text-ink-300"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35, delay: 0.15 + i * 0.09 }}
                >
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-600/25 text-[11px] font-bold text-brand-300">
                    {i + 1}
                  </span>
                  {perk}
                </motion.li>
              ))}
            </ul>

            <div className="mt-12 rounded-2xl bg-white/5 p-5 ring-1 ring-inset ring-white/10">
              <p className="text-sm leading-relaxed text-ink-300">
                &ldquo;Booked a plumber at 9pm for a burst pipe and someone was at the door by 10.&rdquo;
              </p>
              <p className="mt-3 text-xs text-ink-500">Ayesha S. · Dhanmondi</p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
