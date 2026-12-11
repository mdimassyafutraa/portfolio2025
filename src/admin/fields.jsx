'use client';

import { useId, useState } from 'react';
import Icon from '@/components/Icon';
import { uploadImage } from './api';
import { btnGhost, inputCls } from './ui';

export { inputCls };

// Field config: { name, label, type, required, hint, placeholder, half, inputType, ... }
// types: text | url | textarea | lang | langArea | langList | tags | select | image | keys
// half: true puts short fields two per row on wider screens.

const LANGS = [
  { id: 'id', label: 'Indonesia' },
  { id: 'en', label: 'English', optional: true },
];
const lines = (s) => s.split('\n').map((x) => x.trim()).filter(Boolean);

function Label({ f, htmlFor, as: Tag = 'label' }) {
  return (
    <Tag htmlFor={Tag === 'label' ? htmlFor : undefined} className="mb-2 flex flex-wrap items-baseline gap-x-2 text-sm font-bold">
      <span>
        {f.label}
        {f.required && <span className="text-red-600 dark:text-red-400"> *</span>}
      </span>
      {f.hint && <span className="text-xs font-normal text-muted">{f.hint}</span>}
    </Tag>
  );
}

const LangTag = ({ lang }) => (
  <span className="mb-1.5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
    <span className="rounded bg-soft px-1.5 py-0.5 text-ink">{lang.id}</span>
    {lang.label}
    {lang.optional && <span className="font-normal normal-case tracking-normal">(opsional)</span>}
  </span>
);

function LangField({ f, v, set }) {
  const area = f.type === 'langArea';
  const Tag = area ? 'textarea' : 'input';
  return (
    <fieldset>
      <Label f={f} as="legend" />
      <div className="grid gap-3 md:grid-cols-2">
        {LANGS.map((l) => (
          <div key={l.id}>
            <LangTag lang={l} />
            <Tag
              aria-label={`${f.label} (${l.label})`}
              value={v?.[l.id] || ''}
              onChange={(e) => set({ ...(v || {}), [l.id]: e.target.value })}
              rows={area ? f.rows || 4 : undefined}
              placeholder={l.optional ? 'Kosongkan untuk memakai teks Indonesia' : f.placeholder || ''}
              className={`${inputCls} ${area ? 'resize-y leading-relaxed' : ''}`}
            />
          </div>
        ))}
      </div>
    </fieldset>
  );
}

// One item per line. Local text state so typing a new line is not swallowed.
function LangListField({ f, v, set }) {
  const [text, setText] = useState(() => ({ id: (v?.id || []).join('\n'), en: (v?.en || []).join('\n') }));
  const change = (l, value) => {
    const next = { ...text, [l]: value };
    setText(next);
    set({ id: lines(next.id), en: lines(next.en) });
  };
  return (
    <fieldset>
      <Label f={{ ...f, hint: f.hint || 'satu baris = satu poin' }} as="legend" />
      <div className="grid gap-3 md:grid-cols-2">
        {LANGS.map((l) => (
          <div key={l.id}>
            <LangTag lang={l} />
            <textarea
              aria-label={`${f.label} (${l.label})`}
              value={text[l.id]}
              onChange={(e) => change(l.id, e.target.value)}
              rows={f.rows || 6}
              placeholder={l.optional ? 'Kosongkan untuk memakai teks Indonesia' : 'Poin pertama\nPoin kedua'}
              className={`${inputCls} resize-y leading-relaxed`}
            />
            <p className="mt-1 text-[11px] text-muted">{lines(text[l.id]).length} poin</p>
          </div>
        ))}
      </div>
    </fieldset>
  );
}

function TagsField({ v, set, id, placeholder }) {
  const [text, setText] = useState(() => (v || []).join(', '));
  const tags = text.split(',').map((x) => x.trim()).filter(Boolean);
  return (
    <>
      <input
        id={id}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          set(e.target.value.split(',').map((x) => x.trim()).filter(Boolean));
        }}
        placeholder={placeholder || 'Pisahkan dengan koma, contoh: React, Supabase'}
        className={inputCls}
      />
      {tags.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Pratinjau tag">
          {tags.map((t, i) => (
            <li key={i} className="rounded-md border border-line bg-soft px-2 py-0.5 text-xs font-semibold">{t}</li>
          ))}
        </ul>
      )}
    </>
  );
}

function ImageField({ f, v, set, draft }) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const auto = f.fallback?.(draft);
  const shown = v || auto;

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      set(await uploadImage(file, f.folder || 'misc', f.max || 1600));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <fieldset>
      <Label f={{ ...f, hint: f.hint || (auto ? 'opsional, kosong = ikon otomatis' : undefined) }} as="legend" />
      <div className="flex flex-col gap-4 rounded-xl border border-dashed border-line bg-surface p-4 sm:flex-row sm:items-center">
        <div className={`grid shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-soft ${f.icon ? 'h-20 w-20 bg-white' : 'aspect-[16/10] w-full sm:w-44'}`}>
          {busy ? (
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-ink" />
          ) : shown ? (
            <img src={shown} alt="" className={f.icon ? 'h-10 w-10 object-contain' : 'h-full w-full object-cover'} />
          ) : (
            <Icon name="image" className="h-6 w-6 text-muted" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor={id} className={`${btnGhost} cursor-pointer ${busy ? 'pointer-events-none opacity-50' : ''}`}>
              <Icon name="upload" /> {busy ? 'Mengompres & mengunggah…' : v ? 'Ganti gambar' : 'Pilih gambar'}
            </label>
            <input id={id} type="file" accept={f.icon ? 'image/*,.svg' : 'image/*'} onChange={onFile} disabled={busy} className="sr-only" />
            {v && !busy && (
              <button type="button" onClick={() => set(null)} className={btnGhost}>
                <Icon name={auto ? 'layers' : 'trash'} /> {auto ? 'Pakai ikon otomatis' : 'Hapus gambar'}
              </button>
            )}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            {!v && auto ? 'Saat ini memakai ikon otomatis. ' : ''}
            JPG, PNG atau WebP{f.icon ? ' (SVG juga bisa)' : ''}. Dikompres otomatis ke WebP maks. {f.max || 1600}px sebelum diunggah.
          </p>
          {error && <p className="mt-1.5 text-sm font-semibold text-red-600 dark:text-red-400" role="alert">{error}</p>}
        </div>
      </div>
    </fieldset>
  );
}

function KeysField({ f, v, set }) {
  const rows = v || [];
  const update = (i, patch) => set(rows.map((r, k) => (k === i ? { ...r, ...patch } : r)));
  return (
    <fieldset>
      <Label f={f} as="legend" />
      <div className="grid gap-3">
        {rows.map((r, i) => (
          <div key={i} className="grid gap-2 rounded-xl border border-line bg-surface p-3 md:grid-cols-[1fr_1fr_1fr_auto] md:items-center">
            <input aria-label={`Label ${i + 1} (Indonesia)`} placeholder="Label (ID), mis. Pengalaman" value={r.label?.id || ''} onChange={(e) => update(i, { label: { ...r.label, id: e.target.value } })} className={inputCls} />
            <input aria-label={`Label ${i + 1} (English)`} placeholder="Label (EN), mis. Experience" value={r.label?.en || ''} onChange={(e) => update(i, { label: { ...r.label, en: e.target.value } })} className={inputCls} />
            <input aria-label={`Nilai ${i + 1}`} placeholder="Nilai, mis. Banking & IT" value={r.value || ''} onChange={(e) => update(i, { value: e.target.value })} className={inputCls} />
            <button type="button" onClick={() => set(rows.filter((_, k) => k !== i))} aria-label={`Hapus baris ${i + 1}`} className="grid h-10 w-10 place-items-center justify-self-end rounded-lg text-muted hover:bg-red-500/10 hover:text-red-600">
              <Icon name="trash" />
            </button>
          </div>
        ))}
        <button type="button" onClick={() => set([...rows, { label: { id: '', en: '' }, value: '' }])} className={`${btnGhost} w-fit`}>
          <Icon name="plus" /> Tambah baris
        </button>
      </div>
    </fieldset>
  );
}

function Field({ f, v, set, draft }) {
  const id = useId();
  if (f.type === 'lang' || f.type === 'langArea') return <LangField f={f} v={v} set={set} />;
  if (f.type === 'langList') return <LangListField f={f} v={v} set={set} />;
  if (f.type === 'image') return <ImageField f={f} v={v} set={set} draft={draft} />;
  if (f.type === 'keys') return <KeysField f={f} v={v} set={set} />;

  let control;
  if (f.type === 'tags') control = <TagsField v={v} set={set} id={id} placeholder={f.placeholder} />;
  else if (f.type === 'select')
    control = (
      <select id={id} value={v || ''} onChange={(e) => set(e.target.value)} className={`${inputCls} cursor-pointer`}>
        {f.options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    );
  else if (f.type === 'textarea')
    control = <textarea id={id} value={v || ''} onChange={(e) => set(e.target.value)} rows={f.rows || 4} placeholder={f.placeholder} className={inputCls} />;
  else
    control = (
      <input
        id={id}
        type={f.inputType || (f.type === 'url' ? 'url' : 'text')}
        inputMode={f.inputMode}
        autoComplete={f.autoComplete || 'off'}
        value={v || ''}
        onChange={(e) => set(e.target.value)}
        placeholder={f.placeholder || (f.type === 'url' ? 'https://' : '')}
        list={f.suggestions ? `${id}-list` : undefined}
        className={inputCls}
      />
    );

  return (
    <div>
      <Label f={f} htmlFor={id} />
      {control}
      {f.suggestions && (
        <datalist id={`${id}-list`}>
          {f.suggestions.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      )}
    </div>
  );
}

export function Fields({ fields, value, onChange }) {
  return (
    <div className="grid gap-x-5 gap-y-7 sm:grid-cols-2">
      {fields.map((f) => (
        <div key={f.name} className={f.half ? '' : 'sm:col-span-2'}>
          <Field f={f} v={value[f.name]} draft={value} set={(v) => onChange({ ...value, [f.name]: v })} />
        </div>
      ))}
    </div>
  );
}

const SAFE_URL = /^(https?:\/\/|mailto:)/i;

/** Trims the draft and checks it. Returns { row } or { error }. */
export function prepare(fields, draft) {
  const row = {};
  for (const f of fields) {
    let v = draft[f.name];
    if (f.type === 'lang' || f.type === 'langArea') v = { id: (v?.id || '').trim(), en: (v?.en || '').trim() };
    else if (typeof v === 'string') v = v.trim();

    const blank = v == null || v === '' || ((f.type === 'lang' || f.type === 'langArea') && !v.id) || (f.type === 'langList' && !v?.id?.length);
    if (f.required && blank) return { error: `"${f.label}" wajib diisi.` };
    if (f.type === 'url' && v && !SAFE_URL.test(v)) return { error: `"${f.label}" harus diawali https:// atau mailto:` };
    if (f.pattern && v && !f.pattern.test(v)) return { error: `"${f.label}": ${f.patternHint}` };
    if (v == null || v === '') {
      const empty = { tags: [], keys: [], langList: { id: [], en: [] }, image: null };
      v = f.nullable ? null : f.type in empty ? empty[f.type] : '';
    }
    row[f.name] = v;
  }
  return { row };
}

export const imageKeys = (fields) => fields.filter((f) => f.type === 'image').map((f) => f.name);
