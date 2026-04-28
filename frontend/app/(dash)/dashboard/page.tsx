'use client';

import { useQuery } from '@apollo/client/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { DASHBOARD } from '@/lib/graphql';
import { formatUsdFromCents } from '@/lib/format';
import { useAuth } from '@/lib/auth-context';

type DashboardQueryResult = {
  dashboard: {
    totalProducts: number;
    totalQuantity: number;
    totalValueCents: number;
    byCategory: Array<{
      category: string;
      productCount: number;
      totalQuantity: number;
    }>;
    lowStockAlerts: Array<{
      id: string;
      name: string;
      sku: string;
      quantity: number;
      unit: string;
    }>;
  };
};

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (user.role !== 'MANAGER') {
      router.replace('/products');
    }
  }, [user, authLoading, router]);

  const { data, loading, error } = useQuery<DashboardQueryResult>(DASHBOARD, {
    skip:
      authLoading || !user || user.role !== 'MANAGER',
  });

  if (authLoading || !user || user.role !== 'MANAGER') {
    return (
      <div className="flex flex-1 items-center justify-center text-slate-500">
        Checking access…
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-1 flex-col gap-6">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <div className="h-48 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  if (error || !data?.dashboard) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-900 dark:border-red-900 dark:bg-red-950/80 dark:text-red-100">
        Could not load dashboard.
      </div>
    );
  }

  const d = data.dashboard;

  return (
    <div className="flex flex-1 flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Operations dashboard</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Manager-only commodity inventory snapshot.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard title="SKU count" value={String(d.totalProducts)} />
        <StatCard title="Units on hand" value={d.totalQuantity.toLocaleString()} />
        <StatCard
          title="Inventory value"
          subtitle="At list price × quantity"
          value={formatUsdFromCents(d.totalValueCents)}
        />
      </section>

      <section>
        <h2 className="mb-4 text-lg font-medium">Quantity by category</h2>
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-slate-100 dark:bg-slate-900">
              <tr>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Products</th>
                <th className="px-4 py-3 font-medium">Total qty</th>
              </tr>
            </thead>
            <tbody>
              {d.byCategory.map((row: { category: string; productCount: number; totalQuantity: number }) => (
                <tr
                  key={row.category}
                  className="border-t border-slate-200 odd:bg-white even:bg-slate-50 dark:border-slate-800 dark:odd:bg-slate-950 dark:even:bg-slate-900/80"
                >
                  <td className="px-4 py-2.5">{row.category}</td>
                  <td className="px-4 py-2.5">{row.productCount}</td>
                  <td className="px-4 py-2.5">{row.totalQuantity.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-medium">Low-stock watch (&lt; 250 units)</h2>
        <div className="flex flex-wrap gap-3">
          {d.lowStockAlerts.length === 0 ? (
            <p className="text-slate-500">No low-stock items.</p>
          ) : (
            d.lowStockAlerts.map(
              (p: {
                id: string;
                name: string;
                sku: string;
                quantity: number;
                unit: string;
              }) => (
                <div
                  key={p.id}
                  className="min-w-[200px] flex-1 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm dark:border-amber-900/60 dark:bg-amber-950/40"
                >
                  <p className="font-medium text-slate-900 dark:text-slate-100">{p.name}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{p.sku}</p>
                  <p className="mt-2 text-amber-900 dark:text-amber-200">
                    {p.quantity.toLocaleString()} {p.unit}
                  </p>
                </div>
              ),
            )
          )}
        </div>
      </section>
    </div>
  );
}

function StatCard({
  title,
  value,
  subtitle,
}: {
  title: string;
  value: string;
  subtitle?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{title}</p>
      {subtitle && (
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-500">{subtitle}</p>
      )}
      <p className="mt-3 text-2xl font-semibold tabular-nums tracking-tight">{value}</p>
    </div>
  );
}
