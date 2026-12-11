'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import Icon from '@/components/Icon';
import { Notice, PageHeader } from '@/admin/ui';

const RANGES = [7, 30, 90];
const fmt = (n) => new Intl.NumberFormat('id-ID').format(n || 0);

// Every day in the range, including days with no visits.
function fillDays(daily, days) {
  const map = new Map(daily.map((d) => [d.day, d]));
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 864e5).toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
    out.push(map.get(d) || { day: d, views: 0, visitors: 0 });
  }
  return out;
}

const Stat = ({ label, value, icon }) => (
  <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
    <div className="flex items-center justify-between gap-2">
      <p className="text-xs font-bold uppercase tracking-wider text-muted">{label}</p>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-soft text-ink">
        <Icon name={icon} className="h-[18px] w-[18px]" />
      </span>
    </div>
    <p className="mt-3 text-3xl font-extrabold tracking-tight tabular-nums">{fmt(value)}</p>
  </div>
);

const TopList = ({ title, items }) => {
  const max = Math.max(1, ...items.map((i) => i.count));
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
      <h2 className="text-sm font-bold">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Belum ada data.</p>
      ) : (
        <ul className="mt-3 grid gap-2">
          {items.map((i) => (
            <li key={i.name} className="relative overflow-hidden rounded-lg px-3 py-1.5 text-sm">
              <span aria-hidden="true" className="absolute inset-y-0 left-0 bg-soft" style={{ width: `${(i.count / max) * 100}%` }} />
              <span className="relative flex justify-between gap-3">
                <span className="truncate font-semibold">{i.name}</span>
                <span className="tabular-nums text-muted">{fmt(i.count)}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default function Visitors() {
  const [days, setDays] = useState(30);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    supabase.rpc('visit_stats', { days }).then(({ data, error }) => {
      if (error) setError(error.message);
      else setStats(data);
    });
  }, [days]);

  const series = stats ? fillDays(stats.daily, days) : [];
  const peak = Math.max(1, ...series.map((d) => d.views));
  const devices = stats?.devices || {};

  return (
    <>
      <PageHeader title="Pengunjung" description="Kunjungan ke mdimas.vercel.app: satu kunjungan per sesi browser; bot, localhost, dan admin tidak dihitung.">
        <div role="group" aria-label="Rentang waktu" className="flex gap-1 rounded-full border border-line bg-surface p-1">
          {RANGES.map((r) => (
            <button key={r} type="button" aria-pressed={days === r} onClick={() => setDays(r)} className={`min-h-[34px] rounded-full px-3 text-xs font-bold ${days === r ? 'bg-ink text-bg' : 'text-muted hover:text-ink'}`}>
              {r} hari
            </button>
          ))}
        </div>
      </PageHeader>

      {error && <Notice message={{ error }} />}
      {!stats && !error && <div className="h-40 animate-pulse rounded-2xl border border-line bg-surface" aria-label="Memuat" />}

      {stats && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Total kunjungan" value={stats.total} icon="chart" />
            <Stat label="Pengunjung unik" value={stats.unique} icon="users" />
            <Stat label="Hari ini" value={stats.today} icon="eye" />
            <Stat label="7 hari terakhir" value={stats.last7} icon="calendar" />
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
            <div className="flex items-baseline justify-between">
              <h2 className="text-sm font-bold">Kunjungan per hari</h2>
              <p className="text-xs text-muted">puncak: {fmt(peak)}</p>
            </div>
            <div className="mt-5 flex h-40 items-end gap-[2px]" role="img" aria-label={`Grafik kunjungan ${days} hari terakhir`}>
              {series.map((d) => (
                <div key={d.day} className="group relative flex h-full flex-1 items-end">
                  <div className="w-full rounded-t bg-ink/80 transition group-hover:bg-ink" style={{ height: `${Math.max((d.views / peak) * 100, d.views ? 3 : 1)}%` }} />
                  <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-2 py-1 text-[11px] font-semibold text-bg group-hover:block">
                    {d.day}: {d.views} kunjungan, {d.visitors} unik
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-[11px] text-muted">
              <span>{series[0]?.day}</span>
              <span>{series.at(-1)?.day}</span>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <TopList title="Sumber (referrer)" items={stats.referrers} />
            <TopList title="Negara" items={stats.countries} />
            <TopList title="Perangkat" items={Object.entries(devices).map(([name, count]) => ({ name: name === 'mobile' ? 'Mobile' : name === 'desktop' ? 'Desktop' : name, count }))} />
          </div>
        </>
      )}
    </>
  );
}
