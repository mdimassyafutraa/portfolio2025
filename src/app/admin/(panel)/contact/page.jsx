'use client';

import CrudList from '@/admin/CrudList';
import SectionForm from '@/admin/SectionForm';
import { PageHeader } from '@/admin/ui';
import { defaultIcon, socialIcon, socialKey } from '@/lib/icons';

const contactFields = [
  { name: 'email', label: 'Email', type: 'text', inputType: 'email', inputMode: 'email', required: true, half: true, placeholder: 'nama@email.com', pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, patternHint: 'format email tidak valid.' },
  { name: 'phone', label: 'Nomor telepon (tampilan)', type: 'text', inputType: 'tel', inputMode: 'tel', half: true, placeholder: '0813-xxxx-xxxx' },
  { name: 'whatsapp', label: 'Nomor WhatsApp', type: 'text', inputType: 'tel', inputMode: 'numeric', half: true, placeholder: '628137995558', pattern: /^\d{8,15}$/, patternHint: 'hanya angka dengan kode negara, contoh 628137995558.', hint: 'awali 62' },
  { name: 'form_action', label: 'URL form pesan', type: 'url', half: true, placeholder: 'https://getform.io/f/…' },
];

const socialFields = [
  { name: 'label', label: 'Nama', type: 'text', required: true, half: true, placeholder: 'Instagram' },
  { name: 'url', label: 'Link profil', type: 'url', required: true, half: true, placeholder: 'https://instagram.com/username' },
  { name: 'icon_url', label: 'Ikon', type: 'image', icon: true, folder: 'icons', max: 256, fallback: (d) => defaultIcon(socialKey(d.url, d.label)) },
];

export default function ContactPage() {
  return (
    <>
      <PageHeader title="Contact" description="Kontak utama dan media sosial. Ikon media sosial otomatis dikenali dari link bila tidak diunggah." />
      <SectionForm sectionKey="contact" title="Kontak utama" fields={contactFields} />
      <CrudList
        table="socials"
        title="Media sosial"
        itemName="akun"
        fields={socialFields}
        summary={(r) => r.label}
        subtitle={(r) => r.url}
        thumb={socialIcon}
        thumbRound
      />
    </>
  );
}
