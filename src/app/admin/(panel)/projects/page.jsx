'use client';

import { useEffect, useState } from 'react';
import CrudList from '@/admin/CrudList';
import { PageHeader } from '@/admin/ui';
import Icon from '@/components/Icon';
import { supabase } from '@/lib/supabase';

export default function ProjectsPage() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    supabase.from('projects').select('category').then(({ data }) => setCategories([...new Set((data || []).map((r) => r.category).filter(Boolean))]));
  }, []);

  const fields = [
    { name: 'title', label: 'Judul project', type: 'lang', required: true, placeholder: 'Sistem Antrean Nasabah' },
    { name: 'category', label: 'Kategori', type: 'text', required: true, half: true, suggestions: categories, placeholder: 'Freelance', hint: 'jadi tombol filter' },
    { name: 'link', label: 'Link website', type: 'url', nullable: true, half: true, placeholder: 'https://contoh.com', hint: 'kosong = private' },
    { name: 'tags', label: 'Teknologi / tag', type: 'tags', placeholder: 'React, Supabase, Tailwind CSS' },
    { name: 'image_url', label: 'Gambar project', type: 'image', folder: 'projects', max: 1600, hint: 'rasio 16:10' },
    { name: 'description', label: 'Deskripsi', type: 'langArea', placeholder: 'Jelaskan project ini…' },
    { name: 'highlights', label: 'Fitur & implementasi', type: 'langList' },
  ];

  return (
    <>
      <PageHeader title="Projects" description="Project yang tampil di bagian Selected Work. Kategori otomatis menjadi tombol filter." />
      <CrudList
        table="projects"
        title="Daftar project"
        itemName="project"
        fields={fields}
        summary={(r) => r.title?.id}
        subtitle={(r) => (r.tags || []).slice(0, 3).join(' · ')}
        thumb={(r) => r.image_url}
        columns={[
          { label: 'Kategori', className: 'hidden md:table-cell', render: (r) => <span className="whitespace-nowrap rounded-md bg-soft px-2 py-1 text-xs font-semibold">{r.category}</span> },
          {
            label: 'Status',
            className: 'hidden lg:table-cell',
            render: (r) =>
              r.link ? (
                <a href={r.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-bold text-live hover:underline">
                  <Icon name="globe" className="h-3.5 w-3.5" /> Live
                </a>
              ) : (
                <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-bold text-muted">
                  <Icon name="lock" className="h-3.5 w-3.5" /> Private
                </span>
              ),
          },
        ]}
      />
    </>
  );
}
