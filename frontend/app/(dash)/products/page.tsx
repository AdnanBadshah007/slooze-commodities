'use client';

import { useMutation, useQuery } from '@apollo/client/react';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  CREATE_PRODUCT,
  PRODUCTS,
  UPDATE_PRODUCT,
} from '@/lib/graphql';
import { formatUsdFromCents } from '@/lib/format';
import { useAuth } from '@/lib/auth-context';

type ProductRow = {
  id: string;
  name: string;
  sku: string;
  category: string;
  unit: string;
  quantity: number;
  priceCents: number;
  commodityType: string | null;
  updatedAt: string;
};

export default function ProductsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
  }, [authLoading, user, router]);

  const { data, loading, error, refetch } = useQuery<{ products: ProductRow[] }>(
    PRODUCTS,
    { skip: authLoading || !user },
  );

  const products = useMemo(() => data?.products ?? [], [data?.products]);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ProductRow | null>(null);

  const [mutateCreate] = useMutation(CREATE_PRODUCT);
  const [mutateUpdate] = useMutation(UPDATE_PRODUCT);

  if (authLoading || !user) {
    return (
      <div className="flex flex-1 items-center justify-center text-slate-500">
        Loading…
      </div>
    );
  }

  if (loading && !data) {
    return (
      <div className="flex flex-1 flex-col gap-4">
        <h1 className="text-2xl font-semibold">Products</h1>
        <div className="h-40 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  if (error || !data) {
    const errRecord = error as { message?: string; networkError?: unknown } | undefined;
    const detail =
      errRecord?.message ??
      (errRecord?.networkError != null
        ? 'Network error — is the API running on port 4000?'
        : undefined);
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-900 dark:border-red-900 dark:bg-red-950/80 dark:text-red-100">
        <p className="font-medium">Could not load products.</p>
        <p className="mt-1 text-sm opacity-90">
          The UI calls <code className="rounded bg-red-100 px-1 dark:bg-red-900/60">/api/graphql</code>{' '}
          (proxied to the Nest server). Start the API on port{' '}
          <code className="rounded bg-red-100 px-1 dark:bg-red-900/60">4000</code>, then refresh.
          {detail && (
            <span className="mt-2 block text-xs">{detail}</span>
          )}
        </p>
      </div>
    );
  }

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(p: ProductRow) {
    setEditing(p);
    setDialogOpen(true);
  }

  async function onSubmitForm(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const raw = {
      name: String(fd.get('name') ?? '').trim(),
      sku: String(fd.get('sku') ?? '').trim(),
      category: String(fd.get('category') ?? '').trim(),
      unit: String(fd.get('unit') ?? '').trim(),
      quantity: Number(fd.get('quantity')),
      priceCents: Number(fd.get('priceCents')),
      commodityType: String(fd.get('commodityType') ?? '').trim() || null,
    };

    try {
      if (editing) {
        await mutateUpdate({
          variables: {
            id: editing.id,
            input: {
              name: raw.name,
              sku: raw.sku,
              category: raw.category,
              unit: raw.unit,
              quantity: raw.quantity,
              priceCents: raw.priceCents,
              commodityType: raw.commodityType,
            },
          },
        });
      } else {
        await mutateCreate({
          variables: {
            input: {
              name: raw.name,
              sku: raw.sku,
              category: raw.category,
              unit: raw.unit,
              quantity: raw.quantity,
              priceCents: raw.priceCents,
              commodityType: raw.commodityType,
            },
          },
        });
      }
      setDialogOpen(false);
      void refetch();
    } catch {
      alert('Save failed. Check SKU uniqueness and numeric fields.');
    }
  }

  const canEdit = user.role === 'MANAGER' || user.role === 'STORE_KEEPER';

  return (
    <div className="flex flex-1 flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">All products</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            Available to Managers and Store Keepers. List price is per {` `}
            <span className="font-medium">listing unit</span> (USD × 100 cents).
          </p>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={openCreate}
            className="rounded-xl bg-emerald-600 px-4 py-2.5 font-medium text-white hover:bg-emerald-700"
          >
            Add product
          </button>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="min-w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
            <tr>
              <th className="px-4 py-3 font-medium">SKU</th>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium text-right">Qty</th>
              <th className="px-4 py-3 font-medium">Unit</th>
              <th className="px-4 py-3 font-medium text-right">Price</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium" />
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr
                key={p.id}
                className="border-t border-slate-200 odd:bg-white even:bg-slate-50 dark:border-slate-800 dark:odd:bg-slate-950 dark:even:bg-slate-900/50"
              >
                <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-400">
                  {p.sku}
                </td>
                <td className="px-4 py-3 font-medium">{p.name}</td>
                <td className="px-4 py-3">{p.category}</td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {p.quantity.toLocaleString()}
                </td>
                <td className="px-4 py-3">{p.unit}</td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {formatUsdFromCents(p.priceCents)}
                </td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                  {p.commodityType ?? '—'}
                </td>
                <td className="px-4 py-3 text-right">
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="text-emerald-700 hover:underline dark:text-emerald-400"
                    >
                      Edit
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {dialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            className="absolute inset-0"
            role="presentation"
            aria-hidden
            onClick={() => setDialogOpen(false)}
          />
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-950">
            <h2 className="text-lg font-semibold">
              {editing ? 'Edit product' : 'New product'}
            </h2>
            <form onSubmit={onSubmitForm} className="mt-4 flex flex-col gap-3">
              <label className="flex flex-col gap-1 text-sm">
                Name
                <input
                  name="name"
                  required
                  defaultValue={editing?.name}
                  className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                SKU
                <input
                  name="sku"
                  required
                  defaultValue={editing?.sku}
                  disabled={Boolean(editing)}
                  className="rounded-lg border border-slate-300 px-3 py-2 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900"
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1 text-sm">
                  Category
                  <input
                    name="category"
                    required
                    defaultValue={editing?.category}
                    className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  Unit
                  <input
                    name="unit"
                    required
                    defaultValue={editing?.unit}
                    className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                  />
                </label>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1 text-sm">
                  Quantity (whole units)
                  <input
                    name="quantity"
                    type="number"
                    min={0}
                    required
                    defaultValue={editing?.quantity ?? 0}
                    className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  Price (US cents per unit)
                  <input
                    name="priceCents"
                    type="number"
                    min={0}
                    required
                    defaultValue={editing?.priceCents ?? 0}
                    className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1 text-sm">
                Commodity label (optional)
                <input
                  name="commodityType"
                  defaultValue={editing?.commodityType ?? ''}
                  className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                />
              </label>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  className="rounded-lg border border-slate-300 px-4 py-2 dark:border-slate-700"
                  onClick={() => setDialogOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
