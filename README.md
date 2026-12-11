# Portfolio M. Dimas Syafutra

Next.js + Supabase. Website publik di `/`, dashboard di `/admin`.

## Menjalankan

```
npm install
npm run dev      # http://localhost:3000
```

`.env.local` (juga diisi di Vercel → Project Settings → Environment Variables):

```
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable key>
```

## Database

- `supabase/schema.sql`: tabel, RLS, bucket `media`, fungsi statistik. Sudah dijalankan.
- `supabase/seed.sql`: konten awal (menghapus lalu mengisi ulang tabel konten, jangan dijalankan lagi setelah konten diedit).
- Hanya akun yang ada di tabel `admins` yang bisa mengubah konten. Untuk menambah admin: buat user di Supabase Authentication, lalu
  `insert into admins (user_id, email) select id, email from auth.users where email = '...';`

## Catatan

- Foto dikompres di browser ke WebP (maks. 1600px, ikon 256px) sebelum diunggah ke Storage.
- Logo skill dan ikon media sosial opsional: jika kosong, `/api/icon/<nama>` memberi ikon bawaan (dari URL, mis. instagram.com → Instagram) atau huruf awal.
- Pengunjung dicatat lewat `/api/visit` sekali per sesi browser; localhost, bot dan admin yang login tidak dihitung.
