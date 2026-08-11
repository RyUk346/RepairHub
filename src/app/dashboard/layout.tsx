'use client';

import { motion } from 'framer-motion';
import {
  CalendarCheck,
  FolderTree,
  LayoutDashboard,
  LogOut,
  User as UserIcon,
  Users,
  Wrench,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Spinner } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import Avatar from '@/components/Avatar';
import type { UserRole } from '@/lib/types';

const NAV: { href: string; label: string; Icon: React.ElementType; roles: UserRole[] }[] = [
  { href: '/dashboard', label: 'Overview', Icon: LayoutDashboard, roles: ['CUSTOMER', 'PROVIDER', 'ADMIN'] },
  { href: '/dashboard/bookings', label: 'Bookings', Icon: CalendarCheck, roles: ['CUSTOMER', 'PROVIDER', 'ADMIN'] },
  { href: '/dashboard/services', label: 'My services', Icon: Wrench, roles: ['PROVIDER'] },
  { href: '/dashboard/categories', label: 'Categories', Icon: FolderTree, roles: ['ADMIN'] },
  { href: '/dashboard/users', label: 'Users', Icon: Users, roles: ['ADMIN'] },
  { href: '/dashboard/profile', label: 'Profile', Icon: UserIcon, roles: ['CUSTOMER', 'PROVIDER', 'ADMIN'] },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  if (loading) return <Spinner label="Loading your dashboard…" />;
  if (!user) return null;

  const links = NAV.filter((item) => item.roles.includes(user.role));

  return (
    <div className="bg-ink-50 min-h-[calc(100vh-4rem)]">
      <div className="container-page grid gap-8 py-8 lg:grid-cols-[248px_1fr]">
        {/* Sidebar */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5">
            <div className="flex items-center gap-3">
              <Avatar name={user.name} src={user.avatarUrl} size="h-11 w-11" rounded="rounded-xl" priority />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink-900">{user.name}</p>
                <span className="badge mt-0.5 bg-brand-50 text-brand-700 ring-brand-100">
                  {user.role}
                </span>
              </div>
            </div>
          </div>

          <nav className="mt-4 space-y-1 overflow-x-auto lg:overflow-visible">
            <div className="flex gap-1 lg:block lg:space-y-1">
              {links.map((item) => {
                const active = pathname === item.href;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      active ? 'text-white' : 'text-ink-600 hover:bg-white hover:text-ink-900'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="dash-nav"
                        className="absolute inset-0 rounded-xl bg-brand-600 shadow-sm"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
                    <item.Icon className="relative z-10 h-4.5 w-4.5" strokeWidth={1.9} />
                    <span className="relative z-10 whitespace-nowrap">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </nav>

          <button
            onClick={logout}
            className="mt-4 hidden w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50 lg:flex"
          >
            <LogOut className="h-4.5 w-4.5" /> Log out
          </button>
        </aside>

        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
