'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import CrudList from '@/admin/CrudList';
import { publish, uploadImage } from '@/admin/api';
import { btnGhost } from '@/admin/ui';
import Icon from '@/components/Icon';
import { supabase } from '@/lib/supabase';

const stageFields = [
  { name: 'title', label: 'Jabatan / tahap', type: 'lang', required: true, placeholder: 'Sales Generalis Konsumtif' },
  { name: 'period', label: 'Periode', type: 'lang', placeholder: 'Nov 2025 – Apr 2026' },
  { name: 'badge', label: 'Badge', type: 'lang', hint: 'contoh: Administrasi Pembiayaan' },
  { name: 'description', label: 'Deskripsi', type: 'langArea', placeholder: 'Gambaran singkat tahap ini…' },
  { name: 'responsibilities', label: 'Tanggung jawab', type: 'langList', rows: 8 },
];

const photoFields = [
  { name: 'image_url', label: 'Foto', type: 'image', required: true, folder: 'gallery', max: 1600 },
  { name: 'title', label: 'Keterangan foto', type: 'lang', placeholder: 'Aktivitas di kantor cabang' },
  { name: 'tag', label: 'Tag', type: 'text', nullable: true, placeholder: 'Dokumentasi' },
];

/** Uploads several photos at once (each compressed first) and adds them to the end of the gallery. */
function BulkUpload({ experienceId, count, reload, flash }) {
  const [progress, setProgress] = useState('');

  const onFiles = async (e) => {
    const files = [...(e.target.files || [])];
    e.target.value = '';
    if (!files.length) return;
    let done = 0;
    const failed = [];
    for (const file of files) {
      setProgress(`${done + 1}/${files.length}`);
      try {
        const url = await uploadImage(file, 'gallery', 1600);
        const { error } = await supabase.from('experience_photos').insert({
          experience_id: experienceId,
          image_url: url,
          title: { id: '', en: '' },
          tag: 'Dokumentasi',
          sort_order: count + done,
        });
        if (error) throw error;
        done++;
      } catch (err) {
        failed.push(`${file.name}: ${err.message}`);
      }
    }
    setProgress('');
    await reload();
    publish();
    flash(failed.length ? { error: `${done} foto berhasil, gagal: ${failed.join('; ')}` } : { ok: `${done} foto ditambahkan.` });
  };

  return (
    <label className={`${btnGhost} cursor-pointer ${progress ? 'pointer-events-none opacity-60' : ''}`}>
      <Icon name="upload" /> {progress ? `Mengunggah ${progress}…` : 'Unggah banyak foto'}
      <input type="file" accept="image/*" multiple onChange={onFiles} disabled={!!progress} className="sr-only" />
    </label>
  );
}

export default function ExperienceDetail() {
  const { id } = useParams();
  const [exp, setExp] = useState(null);

  useEffect(() => {
    supabase.from('experiences').select('company, role').eq('id', id).maybeSingle().then(({ data }) => setExp(data || false));
  }, [id]);

  if (exp === false)
    return (
      <p className="text-sm">
        Pengalaman tidak ditemukan. <Link href="/admin/experience" className="font-bold underline">Kembali</Link>
      </p>
    );

  return (
    <>
      <div>
        <Link href="/admin/experience" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink">
          <Icon name="back" /> Semua pengalaman
        </Link>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">{exp?.company || '…'}</h1>
        <p className="mt-1 text-sm text-muted">{exp?.role?.id}</p>
      </div>

      <CrudList
        table="experience_stages"
        title="Tahap karier"
        description="Urutan dari atas = tahap pertama."
        itemName="tahap"
        fields={stageFields}
        filter={{ experience_id: id }}
        summary={(r) => r.title?.id}
        subtitle={(r) => `${r.period?.id || ''} · ${r.responsibilities?.id?.length || 0} tanggung jawab`}
      />

      <CrudList
        table="experience_photos"
        title="Galeri foto"
        description="Unggah banyak sekaligus; setiap foto dikompres otomatis."
        itemName="foto"
        fields={photoFields}
        filter={{ experience_id: id }}
        defaults={{ tag: 'Dokumentasi' }}
        summary={(r) => r.title?.id || '(tanpa keterangan)'}
        subtitle={(r) => r.tag || ''}
        thumb={(r) => r.image_url}
        extra={({ reload, count, flash }) => <BulkUpload experienceId={id} count={count} reload={reload} flash={flash} />}
      />
    </>
  );
}
