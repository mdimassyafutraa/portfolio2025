'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import Icon from '@/components/Icon';
import { publish, removeMedia } from './api';
import { Fields, imageKeys, prepare } from './fields';
import { Notice, btnGhost, btnPrimary } from './ui';

/** Edits one record of the `sections` table (hero, about, contact). */
export default function SectionForm({ sectionKey, title, description, fields }) {
  const [original, setOriginal] = useState(null);
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [version, setVersion] = useState(0);
  const [updatedAt, setUpdatedAt] = useState(null);

  useEffect(() => {
    supabase
      .from('sections')
      .select('data, updated_at')
      .eq('key', sectionKey)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) return setMessage({ error: error.message });
        setOriginal(data?.data || {});
        setDraft(data?.data || {});
        setUpdatedAt(data?.updated_at);
      });
  }, [sectionKey]);

  const dirty = draft && original && JSON.stringify(draft) !== JSON.stringify(original);

  const save = async (e) => {
    e.preventDefault();
    const { row, error } = prepare(fields, draft);
    if (error) return setMessage({ error });
    setBusy(true);
    const data = { ...original, ...row };
    const now = new Date().toISOString();
    const res = await supabase.from('sections').upsert({ key: sectionKey, data, updated_at: now });
    setBusy(false);
    if (res.error) return setMessage({ error: res.error.message });
    imageKeys(fields).forEach((k) => original[k] !== data[k] && removeMedia(original[k]));
    setOriginal(data);
    setDraft(data);
    setUpdatedAt(now);
    setMessage({ ok: 'Tersimpan. Halaman publik diperbarui.' });
    setTimeout(() => setMessage(null), 3500);
    publish();
  };

  const reset = () => {
    imageKeys(fields).forEach((k) => draft[k] !== original[k] && removeMedia(draft[k]));
    setDraft(original);
    setVersion((v) => v + 1);
    setMessage(null);
  };

  if (!draft)
    return message?.error ? (
      <Notice message={message} />
    ) : (
      <div className="h-64 animate-pulse rounded-2xl border border-line bg-surface" aria-label="Memuat" />
    );

  return (
    <form onSubmit={save} noValidate className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4 sm:px-6">
        <div>
          <h2 className="font-extrabold tracking-tight">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
        </div>
        {updatedAt && (
          <p className="text-xs text-muted">
            Terakhir diubah {new Date(updatedAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
          </p>
        )}
      </div>

      <div className="px-5 py-6 sm:px-6">
        <Fields key={version} fields={fields} value={draft} onChange={setDraft} />
      </div>

      <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface/95 px-5 py-3.5 backdrop-blur sm:px-6">
        <div className="min-w-0 flex-1">
          {message ? <Notice message={message} /> : <p className="text-xs text-muted">{dirty ? 'Ada perubahan yang belum disimpan.' : 'Semua perubahan tersimpan.'}</p>}
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={reset} disabled={busy || !dirty} className={btnGhost}>Batalkan</button>
          <button type="submit" disabled={busy || !dirty} className={btnPrimary}>
            <Icon name="check" /> {busy ? 'Menyimpan…' : 'Simpan perubahan'}
          </button>
        </div>
      </div>
    </form>
  );
}
