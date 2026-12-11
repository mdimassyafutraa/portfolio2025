'use client';

import { supabase } from '@/lib/supabase';

const BUCKET = 'media';
const PUBLIC_PREFIX = `/storage/v1/object/public/${BUCKET}/`;

/**
 * Shrinks a photo before upload: longest side at most `max` px, re-encoded as WebP.
 * SVG icons stay as they are (already tiny) but are size-checked.
 */
export async function compressImage(file, max = 1600, quality = 0.82) {
  if (!file.type.startsWith('image/')) throw new Error('File harus berupa gambar.');
  if (file.size > 25 * 1024 * 1024) throw new Error('File terlalu besar (maksimal 25 MB sebelum dikompres).');
  if (file.type === 'image/svg+xml') {
    if (file.size > 200 * 1024) throw new Error('SVG maksimal 200 KB.');
    return file;
  }

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('Format gambar tidak didukung browser ini. Gunakan JPG, PNG, atau WebP.');
  }
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
  if (!blob) throw new Error('Gagal mengompres gambar.');
  return new File([blob], 'image.webp', { type: 'image/webp' });
}

/** Compresses then uploads; returns the public URL. */
export async function uploadImage(file, folder = 'misc', max = 1600) {
  const small = await compressImage(file, max);
  const ext = small.type === 'image/svg+xml' ? 'svg' : 'webp';
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, small, {
    contentType: small.type,
    // Short CDN cache: on the free plan a deleted file stays reachable until this expires.
    cacheControl: '3600',
  });
  if (error) throw new Error(`Upload gagal: ${error.message}`);
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Deletes an uploaded file. Built-in images under /img are left alone. */
export async function removeMedia(url) {
  if (!url || !url.includes(PUBLIC_PREFIX)) return;
  const path = decodeURIComponent(url.split(PUBLIC_PREFIX)[1]);
  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  if (error) console.warn('Gagal menghapus file lama:', error.message);
}

/** Tells the public page to rebuild so the change shows on the next visit. */
export async function publish() {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return;
  await fetch('/api/revalidate', { method: 'POST', headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
}
