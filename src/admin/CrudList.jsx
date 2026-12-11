'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import Icon from '@/components/Icon';
import { publish, removeMedia } from './api';
import { Fields, imageKeys, prepare } from './fields';
import { ConfirmDialog, Modal } from './Modal';
import { Notice, btnDanger, btnGhost, btnPrimary } from './ui';

const PAGE_SIZE = 10;

function Pagination({ page, pages, total, onPage }) {
  if (total === 0) return null;
  const start = (page - 1) * PAGE_SIZE + 1;
  const end = Math.min(page * PAGE_SIZE, total);
  // At most 7 buttons: first, last, current ±1, gaps as "…".
  const nums = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const btn = 'grid h-9 min-w-[36px] place-items-center rounded-lg px-2 text-xs font-bold transition disabled:opacity-30';

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-line px-4 py-3 text-xs text-muted sm:flex-row sm:px-5">
      <p>
        Menampilkan <strong className="text-ink">{start}–{end}</strong> dari <strong className="text-ink">{total}</strong> data
      </p>
      {pages > 1 && (
        <nav aria-label="Halaman tabel" className="flex items-center gap-1">
          <button type="button" onClick={() => onPage(page - 1)} disabled={page === 1} aria-label="Halaman sebelumnya" className={`${btn} hover:bg-soft`}>
            <Icon name="chevronLeft" />
          </button>
          {nums.map((n, i) => (
            <span key={n} className="flex items-center gap-1">
              {i > 0 && n - nums[i - 1] > 1 && <span className="px-1">…</span>}
              <button
                type="button"
                onClick={() => onPage(n)}
                aria-current={n === page ? 'page' : undefined}
                className={`${btn} ${n === page ? 'bg-ink text-bg' : 'text-ink hover:bg-soft'}`}
              >
                {n}
              </button>
            </span>
          ))}
          <button type="button" onClick={() => onPage(page + 1)} disabled={page === pages} aria-label="Halaman berikutnya" className={`${btn} hover:bg-soft`}>
            <Icon name="chevronRight" />
          </button>
        </nav>
      )}
    </div>
  );
}

/**
 * Create / edit / delete / reorder rows of one table, shown as a paginated table.
 * filter: column values every row has (e.g. { experience_id }); also set on new rows.
 * columns: extra table columns [{ label, render(row), className }].
 * tabs: filter buttons above the table { key, options: [{ value, label }] }.
 */
export default function CrudList({
  table,
  title,
  description,
  fields,
  filter = {},
  defaults = {},
  summary,
  subtitle,
  thumb,
  thumbRound,
  columns = [],
  rowLink,
  beforeDelete,
  extra,
  itemName = 'data',
  tabs,
}) {
  const [rows, setRows] = useState(null);
  const [page, setPage] = useState(1);
  const [draft, setDraft] = useState(null);
  const [original, setOriginal] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [formError, setFormError] = useState('');
  const filterKey = JSON.stringify(filter);
  const images = imageKeys(fields);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from(table).select('*').match(JSON.parse(filterKey)).order('sort_order');
    if (error) setMessage({ error: error.message });
    else setRows(data);
  }, [table, filterKey]);

  useEffect(() => {
    load();
  }, [load]);

  const [tab, setTab] = useState('');
  const list = rows && tab ? rows.filter((r) => r[tabs.key] === tab) : rows;
  const total = list?.length || 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  useEffect(() => {
    if (page > pages) setPage(pages);
  }, [page, pages]);
  const start = (page - 1) * PAGE_SIZE;
  const shown = list ? list.slice(start, start + PAGE_SIZE) : [];

  const flash = (m) => {
    setMessage(m);
    if (m.ok) setTimeout(() => setMessage(null), 3000);
  };

  const startEdit = (row) => {
    setMessage(null);
    setFormError('');
    setOriginal(row || {});
    setDraft(row ? { ...row } : { ...defaults, ...(tab && { [tabs.key]: tab }) });
  };

  const cancel = () => {
    if (busy) return;
    // Uploaded during this edit but not saved: delete so storage stays clean.
    images.forEach((k) => draft[k] !== original[k] && removeMedia(draft[k]));
    setDraft(null);
  };

  const save = async (e) => {
    e?.preventDefault();
    const { row, error } = prepare(fields, draft);
    if (error) return setFormError(error);
    setBusy(true);
    const isNew = !original.id;
    const payload = { ...row, ...filter };
    if (isNew) payload.sort_order = rows.length ? Math.max(...rows.map((r) => r.sort_order)) + 1 : 0;
    const res = isNew ? await supabase.from(table).insert(payload) : await supabase.from(table).update(payload).eq('id', original.id);
    setBusy(false);
    if (res.error) return setFormError(res.error.message);
    images.forEach((k) => original[k] !== row[k] && removeMedia(original[k]));
    setDraft(null);
    flash({ ok: isNew ? `${itemName} baru ditambahkan.` : 'Perubahan disimpan.' });
    await load();
    if (isNew) setPage(Math.ceil((total + 1) / PAGE_SIZE));
    publish();
  };

  const confirmDelete = async () => {
    const row = toDelete;
    setBusy(true);
    await beforeDelete?.(row);
    const { error } = await supabase.from(table).delete().eq('id', row.id);
    setBusy(false);
    setToDelete(null);
    if (error) return flash({ error: error.message });
    images.forEach((k) => removeMedia(row[k]));
    flash({ ok: `"${summary(row)}" dihapus.` });
    await load();
    publish();
  };

  // i is an index in the visible (filtered) list; swap the two rows' places in the full order.
  const move = async (i, dir) => {
    const a = rows.indexOf(list[i]);
    const b = rows.indexOf(list[i + dir]);
    const next = [...rows];
    [next[a], next[b]] = [next[b], next[a]];
    const before = rows;
    setRows(next);
    const changed = next.map((r, k) => ({ id: r.id, k })).filter(({ id, k }) => before.find((r) => r.id === id).sort_order !== k);
    const results = await Promise.all(changed.map(({ id, k }) => supabase.from(table).update({ sort_order: k }).eq('id', id)));
    const failed = results.find((r) => r.error);
    if (failed) flash({ error: failed.error.message });
    await load();
    publish();
  };

  const iconBtn = 'grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-soft hover:text-ink disabled:opacity-25 disabled:hover:bg-transparent';

  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
        <div className="min-w-0">
          <h2 className="font-extrabold tracking-tight">
            {title} {rows && <span className="ml-1 rounded-full bg-soft px-2 py-0.5 text-xs font-bold text-muted">{rows.length}</span>}
          </h2>
          {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          {extra?.({ reload: load, count: total, flash })}
          <button type="button" onClick={() => startEdit(null)} className={btnPrimary}>
            <Icon name="plus" /> Tambah {itemName}
          </button>
        </div>
      </div>

      {tabs && rows && (
        <div role="group" aria-label={`Filter ${tabs.label || 'kategori'}`} className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] border-b border-line px-4 py-3 sm:px-5">
          {[{ value: '', label: 'Semua' }, ...tabs.options].map((o) => {
            const n = o.value ? rows.filter((r) => r[tabs.key] === o.value).length : rows.length;
            const on = tab === o.value;
            return (
              <button
                key={o.value}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setTab(o.value);
                  setPage(1);
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${on ? 'border-ink bg-ink text-bg' : 'border-line text-muted hover:bg-soft hover:text-ink'}`}
              >
                {o.label}
                <span className={`rounded-full px-1.5 tabular-nums ${on ? 'bg-bg/20' : 'bg-soft'}`}>{n}</span>
              </button>
            );
          })}
        </div>
      )}

      {message && (
        <div className="px-4 pt-4 sm:px-5">
          <Notice message={message} />
        </div>
      )}

      {rows === null ? (
        <div className="grid gap-2 p-5" aria-label="Memuat">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-12 animate-pulse rounded-lg bg-soft" />
          ))}
        </div>
      ) : total === 0 ? (
        <div className="flex flex-col items-center px-5 py-14 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-soft text-muted">
            <Icon name="folder" className="h-5 w-5" />
          </span>
          <p className="mt-3 font-bold">Belum ada {itemName}</p>
          <p className="mt-1 text-sm text-muted">Klik &ldquo;Tambah {itemName}&rdquo; untuk membuat yang pertama.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-soft/60 text-[11px] uppercase tracking-wider text-muted">
              <tr>
                <th scope="col" className="hidden w-12 py-3 pl-5 font-bold sm:table-cell">No</th>
                <th scope="col" className="py-3 pl-4 pr-3 font-bold sm:pl-3">{itemName}</th>
                {columns.map((c) => (
                  <th key={c.label} scope="col" className={`w-px whitespace-nowrap px-3 py-3 font-bold ${c.className || ''}`}>{c.label}</th>
                ))}
                <th scope="col" className="hidden w-20 px-3 py-3 text-center font-bold sm:table-cell">Urutan</th>
                <th scope="col" className="w-px px-4 py-3 text-right font-bold sm:px-5">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {shown.map((row, k) => {
                const i = start + k;
                return (
                  <tr key={row.id} className="transition hover:bg-soft/50">
                    <td className="hidden py-3 pl-5 text-xs font-bold tabular-nums text-muted sm:table-cell">{i + 1}</td>
                    <td className="max-w-0 py-3 pl-4 pr-3 sm:pl-3">
                      <div className="flex min-w-[180px] items-center gap-3">
                        {thumb && (
                          <span className={`grid h-11 w-11 shrink-0 place-items-center overflow-hidden border border-line bg-soft ${thumbRound ? 'rounded-xl bg-white p-2' : 'rounded-lg'}`}>
                            {thumb(row) ? (
                              <img src={thumb(row)} alt="" loading="lazy" className={thumbRound ? 'h-full w-full object-contain' : 'h-full w-full object-cover'} />
                            ) : (
                              <Icon name="image" className="h-4 w-4 text-muted" />
                            )}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-bold">{summary(row) || '(tanpa judul)'}</p>
                          {subtitle && <p className="truncate text-xs text-muted">{subtitle(row)}</p>}
                        </div>
                      </div>
                    </td>
                    {columns.map((c) => (
                      <td key={c.label} className={`w-px whitespace-nowrap px-3 py-3 ${c.className || ''}`}>{c.render(row)}</td>
                    ))}
                    <td className="hidden px-3 py-3 sm:table-cell">
                      <div className="flex justify-center gap-0.5">
                        <button type="button" aria-label={`Naikkan ${summary(row)}`} disabled={i === 0 || busy} onClick={() => move(i, -1)} className={iconBtn}>
                          <Icon name="up" />
                        </button>
                        <button type="button" aria-label={`Turunkan ${summary(row)}`} disabled={i === total - 1 || busy} onClick={() => move(i, 1)} className={iconBtn}>
                          <Icon name="down" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 sm:px-5">
                      <div className="flex justify-end gap-1.5">
                        {rowLink && (
                          <Link href={rowLink(row).href} className={`${btnGhost} whitespace-nowrap`}>
                            <Icon name={rowLink(row).icon || 'arrow'} /> <span className="hidden md:inline">{rowLink(row).label}</span>
                          </Link>
                        )}
                        <button type="button" onClick={() => startEdit(row)} disabled={busy} aria-label={`Edit ${summary(row)}`} className={btnGhost}>
                          <Icon name="edit" /> <span className="hidden md:inline">Edit</span>
                        </button>
                        <button type="button" onClick={() => setToDelete(row)} disabled={busy} aria-label={`Hapus ${summary(row)}`} className={btnDanger}>
                          <Icon name="trash" /> <span className="hidden md:inline">Hapus</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} pages={pages} total={total} onPage={setPage} />

      <Modal
        open={!!draft}
        title={original?.id ? `Edit ${itemName}` : `Tambah ${itemName}`}
        onClose={cancel}
        footer={
          <>
            <button type="button" onClick={cancel} disabled={busy} className={btnGhost}>Batal</button>
            <button type="submit" form={`form-${table}`} disabled={busy} className={btnPrimary}>
              <Icon name="check" /> {busy ? 'Menyimpan…' : 'Simpan'}
            </button>
          </>
        }
      >
        {draft && (
          <form id={`form-${table}`} onSubmit={save} noValidate>
            <Fields fields={fields} value={draft} onChange={setDraft} />
            {formError && (
              <div className="mt-6">
                <Notice message={{ error: formError }} />
              </div>
            )}
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        title={`Hapus ${itemName}?`}
        message={toDelete ? `"${summary(toDelete) || 'Data ini'}" akan dihapus permanen beserta gambarnya. Tindakan ini tidak bisa dibatalkan.` : ''}
        busy={busy}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </section>
  );
}
