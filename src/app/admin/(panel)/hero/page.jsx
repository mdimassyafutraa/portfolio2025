'use client';

import SectionForm from '@/admin/SectionForm';
import { PageHeader } from '@/admin/ui';

const fields = [
  { name: 'badge', label: 'Badge status', type: 'lang', placeholder: 'Open to Work', hint: 'label kecil di atas judul' },
  { name: 'title', label: 'Judul utama', type: 'lang', required: true, placeholder: 'Technology, Data & Operational Solutions' },
  { name: 'lead', label: 'Deskripsi singkat', type: 'langArea', required: true, placeholder: 'Ceritakan singkat siapa Anda…' },
  { name: 'image_url', label: 'Foto hero', type: 'image', folder: 'hero', max: 1200, hint: 'disarankan potret, latar transparan/terang' },
];

export default function HeroPage() {
  return (
    <>
      <PageHeader title="Hero" description="Bagian pertama yang dilihat pengunjung: badge, judul, deskripsi, dan foto." />
      <SectionForm sectionKey="hero" title="Konten hero" fields={fields} />
    </>
  );
}
