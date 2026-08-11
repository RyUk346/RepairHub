'use client';

import { ImageIcon, KeyRound, Trash2, UserCog } from 'lucide-react';
import { useEffect, useState } from 'react';
import Avatar from '@/components/Avatar';
import { Reveal } from '@/components/motion';
import { Alert, Spinner } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { AVATAR_PRESETS } from '@/lib/images';
import type { ProviderProfile } from '@/lib/types';

export default function ProfilePage() {
  const { user, refresh, loading } = useAuth();

  const [profile, setProfile] = useState({ name: '', phone: '', address: '', avatarUrl: '' });
  const [provider, setProvider] = useState({
    bio: '',
    experienceYears: '',
    hourlyRate: '',
    serviceArea: '',
  });
  const [providerId, setProviderId] = useState('');
  const [passwords, setPasswords] = useState({ oldPassword: '', newPassword: '' });

  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setProfile({
      name: user.name,
      phone: user.phone ?? '',
      address: user.address ?? '',
      avatarUrl: user.avatarUrl ?? '',
    });

    const linked = user.providerProfile as ProviderProfile | null | undefined;
    if (linked) {
      setProviderId(linked.id);
      setProvider({
        bio: linked.bio ?? '',
        experienceYears: String(linked.experienceYears),
        hourlyRate: String(linked.hourlyRate),
        serviceArea: linked.serviceArea ?? '',
      });
    }
  }, [user]);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError('');
    setNotice('');
    setSaving(true);

    try {
      await api.patch(`/users/${user.id}`, {
        name: profile.name,
        phone: profile.phone || undefined,
        address: profile.address || undefined,
        // Sending an empty string clears the photo back to generated initials.
        avatarUrl: profile.avatarUrl.trim(),
      });

      if (user.role === 'PROVIDER' && providerId) {
        await api.patch(`/providers/${providerId}`, {
          bio: provider.bio || undefined,
          serviceArea: provider.serviceArea || undefined,
          experienceYears: provider.experienceYears ? Number(provider.experienceYears) : undefined,
          hourlyRate: provider.hourlyRate ? Number(provider.hourlyRate) : undefined,
        });
      }

      await refresh();
      setNotice('Profile saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your profile');
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      await api.patch('/auth/change-password', passwords);
      setPasswords({ oldPassword: '', newPassword: '' });
      setNotice('Password changed.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not change your password');
    }
  };

  if (loading) return <Spinner />;
  if (!user) return null;

  return (
    <div className="max-w-2xl space-y-6">
      <Reveal className="flex items-center gap-4">
        <Avatar name={profile.name} src={profile.avatarUrl} size="h-16 w-16" rounded="rounded-2xl" priority />
        <div>
          <h1 className="h2">Profile</h1>
          <p className="mt-1 text-sm text-ink-500">{user.email}</p>
        </div>
      </Reveal>

      {error && <Alert>{error}</Alert>}
      {notice && <Alert kind="success">{notice}</Alert>}

      <form onSubmit={saveProfile} className="card space-y-6 p-6 sm:p-7">
        <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-ink-900">
          <UserCog className="h-5 w-5 text-brand-600" /> Account details
        </h2>

        {/* ── Profile photo ─────────────────────────────── */}
        <section className="rounded-2xl bg-ink-50 p-5 ring-1 ring-ink-200">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-800">
            <ImageIcon className="h-4 w-4 text-brand-600" /> Profile photo
          </h3>

          <div className="mt-4 flex flex-wrap items-center gap-5">
            <Avatar
              name={profile.name}
              src={profile.avatarUrl}
              size="h-20 w-20"
              rounded="rounded-2xl"
              ring="ring-2 ring-white"
              className="shadow-soft"
            />

            <div className="min-w-[220px] flex-1">
              <label className="label" htmlFor="avatarUrl">
                Image URL
              </label>
              <input
                id="avatarUrl"
                type="url"
                className="input"
                value={profile.avatarUrl}
                onChange={(e) => setProfile({ ...profile, avatarUrl: e.target.value })}
                placeholder="https://example.com/your-photo.jpg"
              />
              <p className="mt-1.5 text-xs text-ink-400">
                Paste a link to any public image. Leave it empty to use your initials instead.
              </p>
            </div>

            {profile.avatarUrl && (
              <button
                type="button"
                onClick={() => setProfile({ ...profile, avatarUrl: '' })}
                className="btn-ghost btn-sm text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            )}
          </div>

          {/* Quick picks */}
          <div className="mt-5">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-400">
              Or pick one of these
            </p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {AVATAR_PRESETS.map((preset) => {
                const selected = profile.avatarUrl === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setProfile({ ...profile, avatarUrl: preset })}
                    className={`rounded-xl transition ${
                      selected
                        ? 'ring-2 ring-brand-600 ring-offset-2'
                        : 'ring-1 ring-ink-200 hover:ring-brand-300'
                    }`}
                    aria-label="Use this photo"
                  >
                    <Avatar name="" src={preset} size="h-12 w-12" rounded="rounded-xl" ring="" />
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── Details ───────────────────────────────────── */}
        <div>
          <label className="label">Email</label>
          <input className="input" value={user.email} disabled />
          <p className="mt-1 text-xs text-ink-400">Email cannot be changed.</p>
        </div>

        <div>
          <label className="label">Full name</label>
          <input
            required
            className="input"
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label">Phone</label>
            <input
              className="input"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              placeholder="+880 1812-345678"
            />
          </div>
          <div>
            <label className="label">Address</label>
            <input
              className="input"
              value={profile.address}
              onChange={(e) => setProfile({ ...profile, address: e.target.value })}
              placeholder="Dhanmondi, Dhaka"
            />
          </div>
        </div>

        {user.role === 'PROVIDER' && (
          <div className="space-y-4 rounded-2xl bg-ink-50 p-5 ring-1 ring-ink-200">
            <h3 className="text-sm font-semibold text-ink-800">Provider details</h3>

            <div>
              <label className="label">Bio</label>
              <textarea
                rows={3}
                className="input resize-y"
                value={provider.bio}
                onChange={(e) => setProvider({ ...provider, bio: e.target.value })}
                placeholder="Tell customers what you specialise in."
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="label">Years</label>
                <input
                  type="number"
                  min={0}
                  className="input"
                  value={provider.experienceYears}
                  onChange={(e) => setProvider({ ...provider, experienceYears: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Hourly rate</label>
                <input
                  type="number"
                  min={0}
                  className="input"
                  value={provider.hourlyRate}
                  onChange={(e) => setProvider({ ...provider, hourlyRate: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Area</label>
                <input
                  className="input"
                  value={provider.serviceArea}
                  onChange={(e) => setProvider({ ...provider, serviceArea: e.target.value })}
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>

      <form onSubmit={changePassword} className="card space-y-5 p-6 sm:p-7">
        <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-ink-900">
          <KeyRound className="h-5 w-5 text-brand-600" /> Change password
        </h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label">Current password</label>
            <input
              required
              type="password"
              autoComplete="current-password"
              className="input"
              value={passwords.oldPassword}
              onChange={(e) => setPasswords({ ...passwords, oldPassword: e.target.value })}
            />
          </div>
          <div>
            <label className="label">New password</label>
            <input
              required
              type="password"
              minLength={6}
              autoComplete="new-password"
              className="input"
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" className="btn-secondary">
            Update password
          </button>
        </div>
      </form>
    </div>
  );
}
