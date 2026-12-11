'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import Icon from '@/components/Icon';
import { ThemeToggle } from '@/admin/ui';

const groups = [
  { title: 'Ringkasan', items: [{ href: '/admin', label: 'Pengunjung', icon: 'chart' }] },
  {
    title: 'Konten',
    items: [
      { href: '/admin/hero', label: 'Hero', icon: 'home' },
      { href: '/admin/about', label: 'About', icon: 'user' },
      { href: '/admin/experience', label: 'Experience', icon: 'briefcase' },
      { href: '/admin/projects', label: 'Projects', icon: 'folder' },
      { href: '/admin/skills', label: 'Tools & Skills', icon: 'layers' },
      { href: '/admin/contact', label: 'Contact', icon: 'mail' },
    ],
  },
  { title: 'Pengaturan', items: [{ href: '/admin/account', label: 'Akun', icon: 'key' }] },
];
const allItems = groups.flatMap((g) => g.items);

function Sidebar({ path, email, onLogout }) {
  const active = (href) => (href === '/admin' ? path === '/admin' : path.startsWith(href));
  return (
    <div className="flex h-full flex-col">
      <Link href="/admin" className="flex h-16 shrink-0 items-center gap-3 border-b border-line px-5">
        <img src="/icons/logo-96.png" alt="" width={36} height={36} className="h-9 w-9 rounded-full" />
        <span className="leading-tight">
          <span className="block text-sm font-extrabold tracking-tight">M. Dimas Syafutra</span>
          <span className="block text-xs text-muted">Dashboard</span>
        </span>
      </Link>

      <nav aria-label="Menu dashboard" className="flex-1 overflow-y-auto px-3 py-5">
        {groups.map((g) => (
          <div key={g.title} className="mb-6">
            <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-muted/80">{g.title}</p>
            <ul className="grid gap-0.5">
              {g.items.map((n) => {
                const on = active(n.href);
                return (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      aria-current={on ? 'page' : undefined}
                      className={`flex min-h-[42px] items-center gap-3 rounded-xl px-3 text-sm font-semibold transition ${
                        on ? 'bg-ink text-bg shadow-sm' : 'text-muted hover:bg-soft hover:text-ink'
                      }`}
                    >
                      <Icon name={n.icon} className="h-[18px] w-[18px]" />
                      {n.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-line p-3">
        <div className="flex items-center gap-3 rounded-xl px-3 py-2">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-soft text-sm font-extrabold uppercase">{email?.[0] || '?'}</span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs text-muted">Masuk sebagai</span>
            <span className="block truncate text-sm font-semibold" title={email}>{email}</span>
          </span>
        </div>
        <button type="button" onClick={onLogout} className="mt-1 flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-muted transition hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400">
          <Icon name="logout" className="h-[18px] w-[18px]" /> Keluar
        </button>
      </div>
    </div>
  );
}

export default function Panel({ children }) {
  const router = useRouter();
  const path = usePathname();
  const [state, setState] = useState('loading'); // loading | ok | denied
  const [email, setEmail] = useState('');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const check = async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) return router.replace('/admin/login');
      setEmail(data.session.user.email);
      const { data: isAdmin } = await supabase.rpc('is_admin');
      setState(isAdmin ? 'ok' : 'denied');
    };
    check();
    const { data: sub } = supabase.auth.onAuthStateChange((event) => event === 'SIGNED_OUT' && router.replace('/admin/login'));
    return () => sub.subscription.unsubscribe();
  }, [router]);

  // Mobile drawer: closes on navigation and Escape, and the page behind does not scroll.
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  const logout = () => supabase.auth.signOut();
  const current = allItems.find((n) => (n.href === '/admin' ? path === '/admin' : path.startsWith(n.href)));

  if (state === 'loading')
    return (
      <div className="grid min-h-[100svh] place-items-center">
        <p className="flex items-center gap-3 text-sm text-muted">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-line border-t-ink" /> Memeriksa login…
        </p>
      </div>
    );

  if (state === 'denied')
    return (
      <main className="grid min-h-[100svh] place-items-center p-5 text-center">
        <div className="card max-w-sm p-8">
          <h1 className="text-xl font-extrabold">Akun ini bukan admin</h1>
          <p className="mt-2 text-sm text-muted">Tambahkan akun ke tabel <code>admins</code> di Supabase untuk memberi akses.</p>
          <button type="button" onClick={logout} className="btn-line mt-6 w-full">Keluar</button>
        </div>
      </main>
    );

  return (
    <div className="min-h-[100svh] bg-bg">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-line bg-surface lg:block">
        <Sidebar path={path} email={email} onLogout={logout} />
      </aside>

      {/* Mobile drawer */}
      <div className={`fixed inset-0 z-50 lg:hidden ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
        <div onClick={() => setOpen(false)} className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`} />
        <aside
          id="admin-drawer"
          inert={!open}
          className={`absolute inset-y-0 left-0 w-[min(18rem,85vw)] border-r border-line bg-surface shadow-2xl transition-transform duration-300 ease-out ${open ? 'translate-x-0' : '-translate-x-full'}`}
        >
          <button type="button" onClick={() => setOpen(false)} aria-label="Tutup menu" className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-xl text-muted hover:bg-soft hover:text-ink">
            <Icon name="close" className="h-5 w-5" />
          </button>
          <Sidebar path={path} email={email} onLogout={logout} />
        </aside>
      </div>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-bg/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Buka menu"
            aria-expanded={open}
            aria-controls="admin-drawer"
            className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface text-ink lg:hidden"
          >
            <Icon name="menu" className="h-5 w-5" />
          </button>
          <p className="min-w-0 flex-1 truncate text-sm font-bold">
            <span className="text-muted">Dashboard</span>
            {current && <span className="text-muted"> / </span>}
            {current?.label}
          </p>
          <a href="/" target="_blank" rel="noopener noreferrer" className="hidden h-10 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-sm font-semibold text-muted transition hover:text-ink sm:inline-flex">
            <Icon name="external" /> Lihat website
          </a>
          <ThemeToggle />
        </header>

        <main className="px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="mx-auto grid max-w-6xl gap-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
