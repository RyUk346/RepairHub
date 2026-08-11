'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Wrench } from 'lucide-react';
import { Reveal, Stagger } from '@/components/motion';
import { Alert, EmptyState, Modal, Pagination, RowSkeleton } from '@/components/ui';
import { api } from '@/lib/api';
import { currency, duration, label } from '@/lib/format';
import { serviceImage } from '@/lib/images';
import type { ApiMeta, Category, Service, ServiceStatus } from '@/lib/types';

const EMPTY = {
  title: '',
  description: '',
  basePrice: '',
  durationMinutes: '60',
  categoryId: '',
  status: 'ACTIVE' as ServiceStatus,
};

const STATUS_STYLE: Record<ServiceStatus, string> = {
  ACTIVE: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  DRAFT: 'bg-amber-50 text-amber-700 ring-amber-200',
  INACTIVE: 'bg-ink-100 text-ink-600 ring-ink-200',
};

export default function MyServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get<Service[]>('/services/my-services', { page, limit: 10 });
      setServices(res.data);
      setMeta(res.meta ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load services');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    api
      .get<Category[]>('/categories', { limit: 50, sortBy: 'name', sortOrder: 'asc' }, false)
      .then((res) => setCategories(res.data))
      .catch(() => undefined);
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (service: Service) => {
    setEditing(service);
    setForm({
      title: service.title,
      description: service.description,
      basePrice: String(service.basePrice),
      durationMinutes: String(service.durationMinutes),
      categoryId: service.categoryId,
      status: service.status,
    });
    setFormError('');
    setModalOpen(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    const body = {
      title: form.title,
      description: form.description,
      basePrice: Number(form.basePrice),
      durationMinutes: Number(form.durationMinutes),
      categoryId: form.categoryId,
      status: form.status,
    };

    try {
      if (editing) {
        await api.patch(`/services/${editing.id}`, body);
        setNotice('Service updated.');
      } else {
        await api.post('/services', body);
        setNotice('Service published.');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save the service');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (service: Service) => {
    if (!window.confirm(`Delete "${service.title}"?`)) return;
    setError('');
    try {
      await api.del(`/services/${service.id}`);
      setNotice('Service deleted.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete the service');
    }
  };

  return (
    <div className="space-y-5">
      <Reveal className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="h2">My services</h1>
          <p className="mt-2 text-ink-500">
            {meta ? `${meta.total} listing${meta.total === 1 ? '' : 's'} published` : 'Loading…'}
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> New service
        </button>
      </Reveal>

      {error && <Alert>{error}</Alert>}
      {notice && <Alert kind="success">{notice}</Alert>}
      {loading && <RowSkeleton count={4} />}

      {!loading && services.length === 0 && !error && (
        <EmptyState
          icon={Wrench}
          title="No services published yet"
          description="Add your first listing and customers will be able to book it straight away."
        />
      )}

      {!loading && services.length > 0 && (
        <>
          <Stagger className="card divide-y divide-ink-100" stagger={0.05}>
            {services.map((service) => (
              <Stagger.Item key={service.id}>
                <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={serviceImage(service.imageUrl, service.category?.slug)}
                      alt=""
                      loading="lazy"
                      className="h-12 w-16 shrink-0 rounded-lg object-cover ring-1 ring-ink-200"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium text-ink-900">{service.title}</p>
                        <span className={`badge ${STATUS_STYLE[service.status]}`}>
                          {label(service.status)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-ink-500">
                        {service.category?.name} · {duration(service.durationMinutes)} ·{' '}
                        {service._count?.reviews ?? 0} reviews
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-ink-900">{currency(service.basePrice)}</span>
                    <button onClick={() => openEdit(service)} className="btn-secondary btn-sm">
                      Edit
                    </button>
                    <button onClick={() => remove(service)} className="btn-ghost btn-sm text-rose-600">
                      Delete
                    </button>
                  </div>
                </div>
              </Stagger.Item>
            ))}
          </Stagger>
          <Pagination page={meta?.page ?? 1} totalPages={meta?.totalPages ?? 1} onChange={setPage} />
        </>
      )}

      <Modal open={modalOpen} title={editing ? 'Edit service' : 'New service'} onClose={() => setModalOpen(false)}>
        <form onSubmit={save} className="space-y-4">
          {formError && <Alert>{formError}</Alert>}

          <div>
            <label className="label">Title</label>
            <input
              required
              className="input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Emergency Leak & Pipe Repair"
            />
          </div>

          <div>
            <label className="label">Description</label>
            <textarea
              required
              rows={3}
              className="input"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What is included in this service?"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Base price (৳)</label>
              <input
                required
                type="number"
                min={1}
                className="input"
                value={form.basePrice}
                onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Duration (minutes)</label>
              <input
                required
                type="number"
                min={15}
                step={15}
                className="input"
                value={form.durationMinutes}
                onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Category</label>
              <select
                required
                className="input"
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              >
                <option value="">Select a category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select
                className="input"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as ServiceStatus })}
              >
                <option value="ACTIVE">Active</option>
                <option value="DRAFT">Draft</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Publish service'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
