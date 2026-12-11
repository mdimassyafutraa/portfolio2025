'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import Icon from '@/components/Icon';
import { Notice, PageHeader, PasswordInput, btnPrimary } from '@/admin/ui';

export default function AccountPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email || ''));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (password.length < 8) return setMessage({ error: 'Password minimal 8 karakter.' });
    if (password !== confirm) return setMessage({ error: 'Konfirmasi password tidak sama.' });
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return setMessage({ error: error.message });
    setPassword('');
    setConfirm('');
    setMessage({ ok: 'Password berhasil diganti.' });
  };

  return (
    <>
      <PageHeader title="Akun" description="Akun login dashboard." />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <section className="rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-4">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-ink text-xl font-extrabold uppercase text-bg">{email[0] || '?'}</span>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">Email login</p>
              <p className="truncate font-bold">{email || '…'}</p>
            </div>
          </div>
          <p className="mt-5 flex gap-2 rounded-xl bg-soft p-3 text-xs leading-relaxed text-muted">
            <Icon name="lock" className="mt-0.5 h-4 w-4 shrink-0" />
            Hanya akun di tabel admins yang bisa mengubah konten. Admin baru ditambahkan lewat Supabase.
          </p>
        </section>

        <form onSubmit={submit} className="rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6">
          <h2 className="font-extrabold tracking-tight">Ganti password</h2>
          <p className="mt-0.5 text-xs text-muted">Minimal 8 karakter.</p>
          <label htmlFor="pw" className="mt-5 block text-sm font-bold">Password baru</label>
          <div className="mt-1.5">
            <PasswordInput id="pw" autoComplete="new-password" placeholder="Minimal 8 karakter" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <label htmlFor="pw2" className="mt-4 block text-sm font-bold">Ulangi password baru</label>
          <div className="mt-1.5">
            <PasswordInput id="pw2" autoComplete="new-password" placeholder="Ketik ulang password baru" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </div>
          {message && (
            <div className="mt-5">
              <Notice message={message} />
            </div>
          )}
          <button type="submit" disabled={busy || !password} className={`${btnPrimary} mt-6 min-h-[42px] px-5 text-sm`}>
            <Icon name="key" /> {busy ? 'Menyimpan…' : 'Ganti password'}
          </button>
        </form>
      </div>
    </>
  );
}
