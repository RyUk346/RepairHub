'use client';

import { useCallback, useEffect, useState } from 'react';
import { FolderTree, Plus } from 'lucide-react';
import { Reveal, Stagger } from '@/components/motion';
import { Alert, EmptyState, Modal, Pagination, RowSkeleton } from '@/components/ui';
import { categoryAccent, categoryIcon } from '@/lib/icons';
import { api } from '@/lib/api';
import type { ApiMeta, Category } from '@/lib/types';

const EMPTY = { name: '', description: '', icon: '' };

export default function CategoriesAdminPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get<Category[]>('/categories', {
        page,
        limit: 10,
        searchTerm,
        sortBy: 'name',
        sortOrder: 'asc',
      });
      setCategories(res.data);
      setMeta(res.meta ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm]);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    setForm({ name: category.name, description: category.description ?? '', icon: category.icon ?? '' });
    setFormError('');
    setModalOpen(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    const body = {
      name: form.name,
      description: form.description || undefined,
      icon: form.icon || undefined,
    };

    try {
      if (editing) {
        await api.patch(`/categories/${editing.id}`, body);
        setNotice('Category updated.');
      } else {
        await api.post('/categories', body);
        setNotice('Category created.');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save the category');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (category: Category) => {
    if (!window.confirm(`Delete "${category.name}"? Its services will be hidden too.`)) return;
    setError('');
    try {
      await api.del(`/categories/${category.id}`);
      setNotice('Category deleted.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete the category');
    }
  };

  return (
    <div className="space-y-5">
      <Reveal className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="h2">Categories</h1>
          <p className="mt-2 text-ink-500">
            {meta ? `${meta.total} categor${meta.total === 1 ? 'y' : 'ies'} on the platform` : 'Loading…'}
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> New category
        </button>
      </Reveal>

      <div className="card p-4">
        <input
          className="input"
          placeholder="Search categories…"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {error && <Alert>{error}</Alert>}
      {notice && <Alert kind="success">{notice}</Alert>}
      {loading && <RowSkeleton count={4} />}

      {!loading && categories.length > 0 && (
        <>
          <Stagger className="card divide-y divide-ink-100" stagger={0.05}>
            {categories.map((category) => {
              const Icon = categoryIcon(category.icon, category.name);
              const accent = categoryAccent(category.slug);

              return (
                <Stagger.Item key={category.id}>
                  <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ring-1 ${accent}`}>
                        <Icon className="h-5 w-5" strokeWidth={1.9} />
                      </span>
                      <div className="min-w-0">
                        <p className="font-medium text-ink-900">{category.name}</p>
                        <p className="mt-0.5 text-xs text-ink-500">
                          <span className="font-mono">{category.slug}</span> ·{' '}
                          {category._count?.services ?? 0} services
                        </p>
                        {category.description && (
                          <p className="mt-1 line-clamp-1 text-sm text-ink-500">{category.description}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button onClick={() => openEdit(category)} className="btn-secondary btn-sm">
                        Edit
                      </button>
                      <button onClick={() => remove(category)} className="btn-ghost btn-sm text-rose-600">
                        Delete
                      </button>
                    </div>
                  </div>
                </Stagger.Item>
              );
            })}
          </Stagger>
          <Pagination page={meta?.page ?? 1} totalPages={meta?.totalPages ?? 1} onChange={setPage} />
        </>
      )}

      {!loading && categories.length === 0 && !error && (
        <EmptyState icon={FolderTree} title="No categories found" description="Create one to start grouping services." />
      )}

      <Modal open={modalOpen} title={editing ? 'Edit category' : 'New category'} onClose={() => setModalOpen(false)}>
        <form onSubmit={save} className="space-y-4">
          {formError && <Alert>{formError}</Alert>}

          <div>
            <label className="label">Name</label>
            <input
              required
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Plumbing"
            />
            <p className="mt-1 text-xs text-ink-400">The URL slug is generated automatically.</p>
          </div>

          <div>
            <label className="label">Description</label>
            <textarea
              rows={3}
              className="input"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Leaks, pipes, taps, water heaters and drainage."
            />
          </div>

          <div>
            <label className="label">Icon name (optional)</label>
            <input
              className="input"
              value={form.icon}
              onChange={(e) => setForm({ ...form, icon: e.target.value })}
              placeholder="droplet"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Create category'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
