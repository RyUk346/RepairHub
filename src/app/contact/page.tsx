'use client';

import { CheckCircle2, Clock, Mail, MapPin, MessageSquare, Phone, Send } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Alert } from '@/components/ui';
import { Reveal, Stagger } from '@/components/motion';

const SUBJECTS = [
  'General enquiry',
  'Problem with a booking',
  'Becoming a provider',
  'Billing or refund',
  'Report a provider',
];

const CHANNELS = [
  {
    Icon: Phone,
    title: 'Call us',
    lines: ['+880 1700-000000', 'Sat–Thu, 9am – 8pm'],
    href: 'tel:+8801700000000',
    action: 'Call now',
  },
  {
    Icon: Mail,
    title: 'Email us',
    lines: ['hello@repairhub.com', 'Replies within a few hours'],
    href: 'mailto:hello@repairhub.com',
    action: 'Send an email',
  },
  {
    Icon: MapPin,
    title: 'Visit us',
    lines: ['House 42, Road 11', 'Banani, Dhaka 1213'],
    href: 'https://maps.google.com/?q=Banani,Dhaka',
    action: 'Open in Maps',
  },
];

type Errors = Partial<Record<'name' | 'email' | 'message', string>>;

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: SUBJECTS[0], message: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const set =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm((prev) => ({ ...prev, [key]: e.target.value }));
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    };

  const validate = (): boolean => {
    const next: Errors = {};
    if (form.name.trim().length < 2) next.name = 'Please tell us your name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email)) next.email = 'Enter a valid email address';
    if (form.message.trim().length < 20) next.message = 'Please give us at least 20 characters of detail';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSending(true);
    // No public contact endpoint on the API — this demonstrates the client-side flow.
    await new Promise((resolve) => setTimeout(resolve, 700));
    setSending(false);
    setSent(true);
    setForm({ name: '', email: '', phone: '', subject: SUBJECTS[0], message: '' });
  };

  return (
    <>
      <section className="relative overflow-hidden border-b border-ink-200 bg-ink-50">
        <div className="pointer-events-none absolute inset-0 bg-grid-slate opacity-40" />
        <div className="container-page relative py-16 text-center sm:py-20">
          <Reveal className="mx-auto max-w-2xl">
            <span className="eyebrow">
              <MessageSquare className="h-3.5 w-3.5" /> Contact
            </span>
            <h1 className="h1 mt-5 text-balance">We&apos;d like to hear from you</h1>
            <p className="lede mx-auto mt-5 text-balance">
              Question about a booking, interested in joining as a provider, or something went wrong —
              this is the fastest way to reach a person.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.3fr]">
          {/* Channels */}
          <Stagger className="space-y-4" stagger={0.09}>
            {CHANNELS.map((channel) => (
              <Stagger.Item key={channel.title}>
                <div className="card p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                    <channel.Icon className="h-5 w-5" strokeWidth={1.9} />
                  </span>
                  <h3 className="mt-4 font-display text-base font-semibold text-ink-900">{channel.title}</h3>
                  {channel.lines.map((line) => (
                    <p key={line} className="mt-1 text-sm text-ink-600">
                      {line}
                    </p>
                  ))}
                  <a
                    href={channel.href}
                    target={channel.href.startsWith('http') ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    className="mt-3 inline-block text-sm font-medium text-brand-700 hover:underline"
                  >
                    {channel.action} →
                  </a>
                </div>
              </Stagger.Item>
            ))}

            <Stagger.Item>
              <div className="card flex items-start gap-3 bg-brand-50/60 p-5 ring-brand-100">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                <div>
                  <p className="text-sm font-semibold text-ink-900">Already have a booking?</p>
                  <p className="mt-1 text-sm text-ink-600">
                    You can message your provider and track the job status directly from your{' '}
                    <Link href="/dashboard/bookings" className="font-medium text-brand-700 hover:underline">
                      bookings dashboard
                    </Link>
                    .
                  </p>
                </div>
              </div>
            </Stagger.Item>
          </Stagger>

          {/* Form */}
          <Reveal delay={0.1}>
            <div className="card p-7 sm:p-8">
              {sent ? (
                <div className="grid place-items-center gap-4 py-12 text-center">
                  <span className="grid h-16 w-16 place-items-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                    <CheckCircle2 className="h-8 w-8" />
                  </span>
                  <h2 className="h3">Message sent</h2>
                  <p className="max-w-sm text-sm text-ink-600">
                    Thanks for getting in touch. We reply to most messages within a few hours during
                    working days.
                  </p>
                  <button onClick={() => setSent(false)} className="btn-secondary btn-sm mt-2">
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={submit} className="space-y-5" noValidate>
                  <div>
                    <h2 className="h3">Send us a message</h2>
                    <p className="mt-1 text-sm text-ink-500">
                      Fields marked with an asterisk are required.
                    </p>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="label" htmlFor="name">
                        Your name *
                      </label>
                      <input
                        id="name"
                        className={`input ${errors.name ? 'ring-rose-300 focus:ring-rose-500' : ''}`}
                        value={form.name}
                        onChange={set('name')}
                        placeholder="Ayesha Siddiqua"
                      />
                      {errors.name && <p className="mt-1.5 text-xs text-rose-600">{errors.name}</p>}
                    </div>

                    <div>
                      <label className="label" htmlFor="email">
                        Email *
                      </label>
                      <input
                        id="email"
                        type="email"
                        className={`input ${errors.email ? 'ring-rose-300 focus:ring-rose-500' : ''}`}
                        value={form.email}
                        onChange={set('email')}
                        placeholder="you@example.com"
                      />
                      {errors.email && <p className="mt-1.5 text-xs text-rose-600">{errors.email}</p>}
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="label" htmlFor="phone">
                        Phone
                      </label>
                      <input
                        id="phone"
                        className="input"
                        value={form.phone}
                        onChange={set('phone')}
                        placeholder="+880 1812-345678"
                      />
                    </div>

                    <div>
                      <label className="label" htmlFor="subject">
                        Subject
                      </label>
                      <select id="subject" className="input" value={form.subject} onChange={set('subject')}>
                        {SUBJECTS.map((subject) => (
                          <option key={subject} value={subject}>
                            {subject}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="label" htmlFor="message">
                      Message *
                    </label>
                    <textarea
                      id="message"
                      rows={6}
                      className={`input resize-y ${errors.message ? 'ring-rose-300 focus:ring-rose-500' : ''}`}
                      value={form.message}
                      onChange={set('message')}
                      placeholder="Tell us what's going on, and include a booking reference if you have one."
                    />
                    <div className="mt-1.5 flex items-center justify-between">
                      {errors.message ? (
                        <p className="text-xs text-rose-600">{errors.message}</p>
                      ) : (
                        <span />
                      )}
                      <p className="text-xs text-ink-400">{form.message.length} characters</p>
                    </div>
                  </div>

                  <Alert kind="info">
                    This form is a front-end demo — the API has no public contact endpoint, so nothing
                    is sent to a server.
                  </Alert>

                  <button type="submit" className="btn-primary w-full" disabled={sending}>
                    {sending ? (
                      'Sending…'
                    ) : (
                      <>
                        <Send className="h-4 w-4" /> Send message
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
