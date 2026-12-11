'use client';

import CrudList from '@/admin/CrudList';
import { PageHeader } from '@/admin/ui';
import { defaultIcon, skillIcon } from '@/lib/icons';

const categories = [
  { value: 'tech', label: 'Technology' },
  { value: 'admin', label: 'Administration' },
  { value: 'business', label: 'Business & Soft Skills' },
];

const fields = [
  { name: 'category', label: 'Kategori', type: 'select', options: categories, required: true },
  { name: 'label', label: 'Nama keahlian', type: 'lang', required: true, placeholder: 'React.js' },
  { name: 'description', label: 'Keterangan singkat', type: 'lang', placeholder: 'Pengembangan antarmuka web' },
  { name: 'icon_url', label: 'Logo', type: 'image', icon: true, folder: 'icons', max: 256, fallback: (d) => defaultIcon(d.label?.id) },
];

export default function SkillsPage() {
  return (
    <>
      <PageHeader title="Tools & Skills" description="Logo boleh dikosongkan: logo bawaan dicari dari nama (React, Docker, Figma…), atau huruf awal bila tidak ada." />
      <CrudList
        table="skills"
        title="Daftar keahlian"
        itemName="keahlian"
        fields={fields}
        defaults={{ category: 'tech' }}
        summary={(r) => r.label?.id}
        subtitle={(r) => r.description?.id}
        thumb={(r) => skillIcon(r, r.label?.id)}
        thumbRound
        tabs={{ key: 'category', label: 'kategori', options: categories }}
        columns={[
          {
            label: 'Kategori',
            className: 'hidden md:table-cell',
            render: (r) => <span className="whitespace-nowrap rounded-md bg-soft px-2 py-1 text-xs font-semibold">{categories.find((c) => c.value === r.category)?.label}</span>,
          },
          {
            label: 'Logo',
            className: 'hidden lg:table-cell',
            render: (r) => <span className="whitespace-nowrap text-xs text-muted">{r.icon_url ? 'Diunggah' : 'Otomatis'}</span>,
          },
        ]}
      />
    </>
  );
}
