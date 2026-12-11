'use client';

import { useEffect, useState } from 'react';
import Icon from '@/components/Icon';

export const inputCls =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink shadow-sm placeholder:text-muted/60 transition focus:border-ink focus:outline-none focus:ring-4 focus:ring-ink/10';

export const btnSm =
  'inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-40';
export const btnPrimary = `${btnSm} bg-ink text-bg hover:opacity-90`;
export const btnGhost = `${btnSm} border border-line bg-surface text-ink hover:border-ink/50 hover:bg-soft`;
export const btnDanger = `${btnSm} border border-red-500/30 bg-surface text-red-600 hover:bg-red-500/10 dark:text-red-400`;

/** Light/dark switch; same storage key as the public site so both stay in step. */
export function ThemeToggle({ className = '' }) {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains('dark')), []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light');
    } catch {
      /* this visit only */
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
      title={dark ? 'Mode terang' : 'Mode gelap'}
      className={`grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface text-muted transition hover:text-ink ${className}`}
    >
      <Icon name={dark ? 'sun' : 'moon'} className="h-[18px] w-[18px]" />
    </button>
  );
}

export function PageHeader({ title, description, children }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-muted">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function Notice({ message }) {
  if (!message) return null;
  const error = Boolean(message.error);
  return (
    <p
      role={error ? 'alert' : 'status'}
      className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm font-semibold ${
        error ? 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400' : 'border-live/30 bg-live/10 text-live'
      }`}
    >
      <Icon name={error ? 'close' : 'check'} className="mt-0.5 h-4 w-4 shrink-0" />
      {message.error || message.ok}
    </p>
  );
}

/** Password field with a show/hide eye button. */
export function PasswordInput({ id, value, onChange, placeholder, autoComplete = 'current-password', required }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Icon name="lock" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input
        id={id}
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        className={`${inputCls} pl-10 pr-11`}
      />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        aria-label={show ? 'Sembunyikan password' : 'Lihat password'}
        aria-pressed={show}
        className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-muted hover:bg-soft hover:text-ink"
      >
        <Icon name={show ? 'eyeOff' : 'eye'} className="h-[18px] w-[18px]" />
      </button>
    </div>
  );
}

/** Text input with a leading icon. */
export function IconInput({ icon, ...props }) {
  return (
    <div className="relative">
      <Icon name={icon} className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input {...props} className={`${inputCls} pl-10`} />
    </div>
  );
}
