'use client';

import { useCallback, useEffect, useState } from 'react';
import { ShieldOff, Users as UsersIcon } from 'lucide-react';
import { Reveal } from '@/components/motion';
import { Alert, EmptyState, Pagination, RowSkeleton } from '@/components/ui';
import Avatar from '@/components/Avatar';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/format';
import type { ApiMeta, User, UserRole } from '@/lib/types';

const ROLES: UserRole[] = ['CUSTOMER', 'PROVIDER', 'ADMIN'];

const ROLE_STYLE: Record<UserRole, string> = {
  CUSTOMER: 'bg-sky-50 text-sky-700 ring-sky-200',
  PROVIDER: 'bg-violet-50 text-violet-700 ring-violet-200',
  ADMIN: 'bg-ink-800 text-white ring-ink-900',
};

export default function UsersAdminPage() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get<User[]>('/users', { page, limit: 10, searchTerm, role });
      setUsers(res.data);
      setMeta(res.meta ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, role]);

  useEffect(() => {
    void load();
  }, [load]);

  const toggleStatus = async (target: User) => {
    setBusyId(target.id);
    setError('');
    try {
      await api.patch(`/users/${target.id}`, { status: target.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE' });
      setNotice(`${target.name} is now ${target.status === 'ACTIVE' ? 'blocked' : 'active'}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the user');
    } finally {
      setBusyId('');
    }
  };

  const remove = async (target: User) => {
    if (!window.confirm(`Delete ${target.name}? The record is kept but hidden.`)) return;
    setBusyId(target.id);
    setError('');
    try {
      await api.del(`/users/${target.id}`);
      setNotice('User deleted.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete the user');
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="space-y-5">
      <Reveal>
        <h1 className="h2">Users</h1>
        <p className="mt-2 text-ink-500">
          {meta ? `${meta.total} account${meta.total === 1 ? '' : 's'} registered` : 'Loading…'}
        </p>
      </Reveal>

      <div className="card flex flex-wrap gap-3 p-4">
        <input
          className="input flex-1 min-w-[200px]"
          placeholder="Search name, email or phone…"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setPage(1);
          }}
        />
        <select
          className="input w-44"
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All roles</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      {error && <Alert>{error}</Alert>}
      {notice && <Alert kind="success">{notice}</Alert>}
      {loading && <RowSkeleton count={5} />}

      {!loading && users.length > 0 && (
        <>
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-ink-200 bg-ink-50 text-left text-xs uppercase tracking-wider text-ink-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {users.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={row.name} src={row.avatarUrl} size="h-9 w-9" rounded="rounded-lg" />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-ink-900">{row.name}</p>
                          <p className="truncate text-xs text-ink-500">{row.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${ROLE_STYLE[row.role]}`}>{row.role}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`badge ${
                          row.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                            : 'bg-rose-50 text-rose-700 ring-rose-200'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-ink-500">{row.createdAt ? formatDate(row.createdAt) : '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        {row.id !== me?.id && (
                          <>
                            <button
                              onClick={() => toggleStatus(row)}
                              disabled={busyId === row.id}
                              className="btn-secondary btn-sm"
                            >
                              {row.status === 'ACTIVE' ? 'Block' : 'Unblock'}
                            </button>
                            <button
                              onClick={() => remove(row)}
                              disabled={busyId === row.id}
                              className="btn-ghost btn-sm text-rose-600"
                            >
                              Delete
                            </button>
                          </>
                        )}
                        {row.id === me?.id && <span className="text-xs text-ink-400">That&apos;s you</span>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={meta?.page ?? 1} totalPages={meta?.totalPages ?? 1} onChange={setPage} />
        </>
      )}

      {!loading && users.length === 0 && !error && (
        <EmptyState icon={UsersIcon} title="No users match these filters" description="Try clearing the search or role filter." />
      )}
    </div>
  );
}
