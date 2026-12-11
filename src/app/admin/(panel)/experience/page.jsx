'use client';

import CrudList from '@/admin/CrudList';
import { removeMedia } from '@/admin/api';
import { PageHeader } from '@/admin/ui';
import { supabase } from '@/lib/supabase';

const experienceFields = [
  { name: 'company', label: 'Perusahaan', type: 'text', required: true, half: true, placeholder: 'PT Bank Mandiri (Persero) Tbk' },
  { name: 'slug', label: 'Slug URL', type: 'text', required: true, half: true, placeholder: 'mandiri', pattern: /^[a-z0-9-]+$/, patternHint: 'hanya huruf kecil, angka, dan tanda -', hint: 'dipakai di /#/work/slug' },
  { name: 'role', label: 'Jabatan (halaman detail)', type: 'lang', required: true, placeholder: 'Sales Generalis & Mortgage Assistant' },
  { name: 'display_role', label: 'Jabatan (kartu depan)', type: 'lang', hint: 'kosong = sama dengan jabatan', placeholder: 'Mortgage & Auto Loan Assistant (MALA)' },
  { name: 'period', label: 'Periode', type: 'lang', required: true, placeholder: 'Nov 2025 – Okt 2026' },
  { name: 'location', label: 'Lokasi', type: 'lang', placeholder: 'KC Tanjung Enim' },
  { name: 'type', label: 'Bidang', type: 'lang', placeholder: 'Perbankan & Administrasi Pembiayaan' },
  { name: 'summary', label: 'Ringkasan', type: 'langArea', placeholder: 'Ringkasan pengalaman di kartu depan…' },
  { name: 'skills', label: 'Skills & tools', type: 'langList' },
  { name: 'cover_url', label: 'Foto cover', type: 'image', folder: 'experience', max: 1600, hint: 'rasio 16:10' },
];

// Photo rows are removed by the database cascade; their uploaded files are removed here.
async function deletePhotos(row) {
  const { data } = await supabase.from('experience_photos').select('image_url').eq('experience_id', row.id);
  await Promise.all((data || []).map((p) => removeMedia(p.image_url)));
}

export default function ExperiencePage() {
  return (
    <>
      <PageHeader title="Experience" description="Pengalaman kerja. Klik “Tahap & foto” untuk mengatur perjalanan karier dan galeri tiap pengalaman." />
      <CrudList
        table="experiences"
        title="Daftar pengalaman"
        itemName="pengalaman"
        fields={experienceFields}
        summary={(r) => r.company}
        subtitle={(r) => r.role?.id}
        thumb={(r) => r.cover_url}
        columns={[{ label: 'Periode', className: 'hidden md:table-cell', render: (r) => <span className="whitespace-nowrap text-xs text-muted">{r.period?.id}</span> }]}
        rowLink={(r) => ({ href: `/admin/experience/${r.id}`, label: 'Tahap & foto', icon: 'image' })}
        beforeDelete={deletePhotos}
      />
    </>
  );
}
