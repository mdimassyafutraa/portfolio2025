'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import Icon from '@/components/Icon';
import { IconInput, Notice, PasswordInput, ThemeToggle } from '@/admin/ui';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => data.session && router.replace('/admin'));
  }, [router]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) return setError(error.message === 'Invalid login credentials' ? 'Email atau password salah.' : error.message);
    router.replace('/admin');
  };

  return (
    <main className="relative grid min-h-[100svh] place-items-center bg-bg px-5 py-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_30rem_at_50%_-10%,rgb(var(--ink)/0.07),transparent)]" />
      <div className="absolute right-5 top-5 flex items-center gap-2">
        <a href="/" className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-muted hover:text-ink">
          <Icon name="back" /> Website
        </a>
        <ThemeToggle />
      </div>

      <div className="relative w-full max-w-[400px]">
        <div className="mb-8 flex flex-col items-center text-center">
          <img src="/icons/logo-96.png" alt="" width={72} height={72} className="h-[72px] w-[72px] rounded-full shadow-lg ring-4 ring-surface" />
          <h1 className="mt-5 text-2xl font-extrabold tracking-tight">Selamat datang kembali</h1>
          <p className="mt-1 text-sm text-muted">Masuk untuk mengelola konten portfolio.</p>
        </div>

        <form onSubmit={submit} className="rounded-3xl border border-line bg-surface p-6 shadow-xl shadow-black/5 sm:p-8">
          <label htmlFor="email" className="block text-sm font-bold">Email</label>
          <div className="mt-1.5">
            <IconInput
              icon="mail"
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="nama@email.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <label htmlFor="password" className="mt-5 block text-sm font-bold">Password</label>
          <div className="mt-1.5">
            <PasswordInput id="password" required placeholder="Masukkan password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          {error && (
            <div className="mt-5">
              <Notice message={{ error }} />
            </div>
          )}

          <button type="submit" disabled={busy} className="btn-solid mt-6 w-full disabled:opacity-50">
            {busy ? 'Memproses…' : 'Masuk'} {!busy && <Icon name="arrow" />}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted">Hanya untuk admin. Lupa password? Reset dari Supabase Authentication.</p>
      </div>
    </main>
  );
}
