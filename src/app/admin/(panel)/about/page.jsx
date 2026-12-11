'use client';

import SectionForm from '@/admin/SectionForm';
import { PageHeader } from '@/admin/ui';

const fields = [
  { name: 'name', label: 'Nama & gelar', type: 'text', required: true, half: true, placeholder: 'M. Dimas Syafutra, A.Md.Kom.' },
  { name: 'campus', label: 'Kampus', type: 'text', half: true, placeholder: 'Universitas Amikom Yogyakarta' },
  { name: 'degree', label: 'Program studi', type: 'lang', placeholder: 'D3 Teknik Informatika' },
  { name: 'honours', label: 'Predikat', type: 'lang', placeholder: 'Cum Laude (IPK 3.65)' },
  { name: 'paragraphs', label: 'Paragraf cerita', type: 'langList', required: true, hint: 'satu baris = satu paragraf', rows: 10 },
  { name: 'closing', label: 'Paragraf penutup', type: 'langArea', placeholder: 'Kalimat penutup yang ditampilkan dengan garis tepi…' },
  { name: 'keys', label: 'Kotak ringkasan', type: 'keys', hint: 'tampil di bawah cerita' },
  { name: 'image_url', label: 'Foto', type: 'image', folder: 'about', max: 1200, hint: 'rasio 4:5' },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader title="About" description="Profil, pendidikan, dan cerita perjalanan karier." />
      <SectionForm sectionKey="about" title="Konten about" fields={fields} />
    </>
  );
}
