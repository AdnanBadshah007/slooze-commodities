'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { LOGIN } from '@/lib/graphql';
import { useAuth } from '@/lib/auth-context';
import type { User } from '@/lib/types';

type LoginMutationResult = {
  login: {
    access_token: string;
    user: User;
  };
};

export default function LoginPage() {
  const { login, user } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('manager@slooze.xyz');
  const [password, setPassword] = useState('Manager123!');
  const [error, setError] = useState<string | null>(null);
  const [doLogin, { loading }] = useMutation<LoginMutationResult>(LOGIN);

  useEffect(() => {
    if (user) {
      router.replace('/products');
    }
  }, [user, router]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const { data } = await doLogin({
        variables: { email, password },
      });
      if (data?.login) {
        login(data.login.access_token, data.login.user);
        router.replace('/products');
      }
    } catch {
      setError('Invalid email or password.');
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 px-4 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-center text-2xl font-semibold text-slate-900 dark:text-slate-50">
          Commodities sign in
        </h1>
        <p className="mt-2 text-center text-sm text-slate-600 dark:text-slate-400">
          Manager and Store Keeper accounts
        </p>
        <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm">
            Email
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none ring-emerald-500 focus:ring-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Password
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none ring-emerald-500 focus:ring-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>
          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-950/80 dark:text-red-200">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="mt-2 rounded-xl bg-emerald-600 py-3 font-medium text-white transition hover:bg-emerald-700 disabled:opacity-70"
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="mt-6 text-xs text-center text-slate-500 dark:text-slate-500">
          Demo: manager@slooze.xyz / Manager123! · keeper@slooze.xyz / Keeper123!
        </p>
      </div>
    </div>
  );
}
