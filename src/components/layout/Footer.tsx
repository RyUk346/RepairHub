'use client';

import {
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Send,
  Twitter,
  Wrench,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

const COLUMNS = [
  {
    title: 'Services',
    links: [
      { href: '/services?categorySlug=plumbing', label: 'Plumbing' },
      { href: '/services?categorySlug=electrical', label: 'Electrical' },
      { href: '/services?categorySlug=cleaning', label: 'Cleaning' },
      { href: '/services?categorySlug=ac-repair', label: 'AC Repair' },
      { href: '/services', label: 'Browse all' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/about', label: 'About us' },
      { href: '/how-it-works', label: 'How it works' },
      { href: '/providers', label: 'Our providers' },
      { href: '/faq', label: 'FAQ' },
      { href: '/contact', label: 'Contact' },
    ],
  },
  {
    title: 'For providers',
    links: [
      { href: '/register', label: 'Join as a provider' },
      { href: '/how-it-works#providers', label: 'How payouts work' },
      { href: '/faq', label: 'Provider FAQ' },
      { href: '/login', label: 'Provider login' },
    ],
  },
];

const SOCIALS = [
  { href: 'https://facebook.com', label: 'Facebook', Icon: Facebook },
  { href: 'https://twitter.com', label: 'Twitter', Icon: Twitter },
  { href: 'https://instagram.com', label: 'Instagram', Icon: Instagram },
  { href: 'https://linkedin.com', label: 'LinkedIn', Icon: Linkedin },
];

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const subscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="mt-24 bg-ink-900 text-ink-300">
      {/* Newsletter strip */}
      <div className="border-b border-white/10">
        <div className="container-page grid gap-6 py-12 lg:grid-cols-2 lg:items-center">
          <div>
            <h3 className="font-display text-2xl font-bold text-white">
              Get maintenance tips and offers
            </h3>
            <p className="mt-2 text-sm text-ink-400">
              One short email a month. Seasonal checklists, and the occasional discount. No spam.
            </p>
          </div>

          <form onSubmit={subscribe} className="flex gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border-0 bg-white/10 px-4 py-3 text-sm text-white ring-1 ring-inset ring-white/15 placeholder:text-ink-500 focus:ring-2 focus:ring-inset focus:ring-brand-400"
            />
            <button type="submit" className="btn-primary shrink-0">
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Subscribe</span>
            </button>
          </form>
          {subscribed && (
            <p className="text-sm text-emerald-400 lg:col-start-2">
              Thanks — you&apos;re on the list.
            </p>
          )}
        </div>
      </div>

      {/* Link columns */}
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white">
              <Wrench className="h-5 w-5" strokeWidth={2.4} />
            </span>
            <span className="font-display text-lg font-bold text-white">
              Repair<span className="text-brand-400">Hub</span>
            </span>
          </Link>

          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-400">
            RepairHub connects households with background-checked home service professionals.
            Book in minutes, track the job end to end, and only rate what actually got done.
          </p>

          <ul className="mt-6 space-y-2.5 text-sm">
            <li className="flex items-center gap-3">
              <MapPin className="h-4 w-4 shrink-0 text-brand-400" />
              House 42, Road 11, Banani, Dhaka 1213
            </li>
            <li className="flex items-center gap-3">
              <Phone className="h-4 w-4 shrink-0 text-brand-400" />
              <a href="tel:+8801700000000" className="transition hover:text-white">
                +880 1700-000000
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="h-4 w-4 shrink-0 text-brand-400" />
              <a href="mailto:hello@repairhub.com" className="transition hover:text-white">
                hello@repairhub.com
              </a>
            </li>
          </ul>
        </div>

        {COLUMNS.map((column) => (
          <div key={column.title}>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              {column.title}
            </h4>
            <ul className="mt-4 space-y-2.5">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-ink-400 transition hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-4 py-6 sm:flex-row">
          <p className="text-xs text-ink-500">
            © {new Date().getFullYear()} RepairHub. Built with Express, Prisma, PostgreSQL and Next.js.
          </p>

          <div className="flex items-center gap-2">
            {SOCIALS.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="grid h-9 w-9 place-items-center rounded-lg bg-white/5 text-ink-400 transition hover:bg-brand-600 hover:text-white"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
