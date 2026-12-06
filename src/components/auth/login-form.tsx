'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { homePathForRole } from '@/src/lib/auth/roles';

type LoginResponse = {
  ok?: boolean;
  error?: string;
  user?: { role?: string } | null;
};

const inputClass = 'sigap-input';

const inputErrorClass =
  'sigap-input border-rose-300 focus:border-rose-500 focus:ring-rose-500/15';

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;

    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = (await response.json().catch(() => null)) as LoginResponse | null;

      if (!response.ok || !data?.ok) {
        setError(data?.error ?? 'Tidak dapat masuk. Silakan coba lagi.');
        return;
      }

      const role = data.user?.role ?? 'Warga';
      router.replace(homePathForRole(role));
      router.refresh();
    } catch {
      setError('Koneksi ke server gagal. Periksa jaringan Anda dan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full">
      {error ? (
        <p
          role="alert"
          aria-live="polite"
          className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
        >
          {error}
        </p>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-ink">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (error) setError(null);
            }}
            placeholder="nama@email.com"
            disabled={isLoading}
            className={error ? inputErrorClass : inputClass}
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-ink">
            Kata sandi
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (error) setError(null);
              }}
              placeholder="••••••••"
              disabled={isLoading}
              className={`${error ? inputErrorClass : inputClass} pr-20`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              disabled={isLoading}
              aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              className="absolute inset-y-1.5 right-1.5 cursor-pointer rounded-xl px-3 text-xs font-semibold text-muted transition-colors hover:bg-slate-100 hover:text-ink focus:outline-none"
            >
              {showPassword ? 'Sembunyi' : 'Lihat'}
            </button>
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <Link href="/lupa-password" className="text-xs font-semibold text-brand hover:underline">
            Lupa kata sandi?
          </Link>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0B1E47] to-[#1D4ED8] px-5 py-3 text-sm font-bold text-white shadow-[0_12px_28px_-8px_rgba(29,78,216,0.45)] transition-all hover:-translate-y-0.5 hover:brightness-110 focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? 'Memproses...' : 'Masuk'}
          </button>
        </div>
      </form>

      <p className="mt-6 text-center text-sm text-secondary">
        Belum punya akun?{' '}
        <Link
          href="/register"
          className="font-bold text-brand transition-colors hover:text-brand-hover hover:underline"
        >
          Daftar sekarang
        </Link>
      </p>

      <p className="mt-3 text-center text-xs text-muted">
        Belum paham cara kerjanya?{' '}
        <Link href="/panduan" className="font-semibold text-brand hover:underline">
          Baca panduan singkat
        </Link>
      </p>
    </div>
  );
}
