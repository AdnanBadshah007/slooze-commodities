'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { ThemeToggle } from '@/components/theme-toggle';
import type { Role } from '@/lib/types';

function roleLabel(role: Role) {
  return role === 'MANAGER' ? 'Manager' : 'Store Keeper';
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-6">
            <Link
              href="/products"
              className="font-semibold tracking-tight text-emerald-700 dark:text-emerald-400"
            >
              Slooze Commodities
            </Link>
            <nav className="hidden sm:flex items-center gap-1 text-sm">
              {user?.role === 'MANAGER' && (
                <NavLink href="/dashboard" current={pathname}>
                  Dashboard
                </NavLink>
              )}
              <NavLink href="/products" current={pathname}>
                Products
              </NavLink>
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm">
            {user && (
              <span className="hidden xs:inline text-slate-600 dark:text-slate-400">
                {user.email}
                <span className="mx-1 opacity-50">·</span>
                {roleLabel(user.role)}
              </span>
            )}
            <ThemeToggle />
            {user ? (
              <button
                type="button"
                onClick={() => {
                  logout();
                  window.location.href = '/login';
                }}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-900"
              >
                Sign out
              </button>
            ) : (
              <Link
                href="/login"
                className="rounded-lg bg-emerald-600 px-3 py-1.5 font-medium text-white hover:bg-emerald-700"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8">
        {children}
      </main>
    </div>
  );
}

function NavLink({
  href,
  current,
  children,
}: {
  href: string;
  current: string;
  children: React.ReactNode;
}) {
  const active = current === href || current.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      className={
        active
          ? 'rounded-md bg-emerald-100 px-3 py-1.5 font-medium text-emerald-900 dark:bg-emerald-950/80 dark:text-emerald-100'
          : 'rounded-md px-3 py-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900'
      }
    >
      {children}
    </Link>
  );
}
