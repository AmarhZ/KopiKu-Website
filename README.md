# KopiKu (Next.js + TypeScript + Neon)

Beranda memakai arah desain D (foto dulu). Foto dikelola dari halaman `/admin` dan disimpan di Postgres (Neon).
Selama belum ada foto yang diunggah, situs memakai gambar ilustrasi bawaan.

## Menjalankan
1. `npm install`
2. Salin `.env.example` ke `.env.local`, isi `DATABASE_URL` (Neon) dan `ADMIN_PASSWORD`.
3. `npm run dev`, buka http://localhost:3000 dan http://localhost:3000/admin

Tabel `foto` dibuat otomatis saat pertama dipakai. Tidak ada langkah migrasi manual.

## Deploy (Vercel + Neon)
1. Buat proyek di neon.com, salin connection string (pilih yang pooled).
2. Impor proyek ke Vercel, tambahkan environment variable `DATABASE_URL` dan `ADMIN_PASSWORD`.
3. Deploy. Buka `/admin`, masuk, unggah foto.
Proyek ini tidak lagi berupa situs statis (butuh server untuk admin dan database), jadi pilih hosting Node seperti Vercel.

## Cara kerja foto
- 29 tempat foto didefinisikan di `lib/slots.ts` (beranda, 13 menu, halaman Tentang, galeri). Tambah atau ubah di sana.
- Browser mengecilkan foto (sisi terpanjang 1200 sampai 2000 px, JPEG) sebelum diunggah. Server menolak berkas di atas 4 MB, SVG, dan berkas yang isinya bukan JPEG/PNG/WebP.
- Foto disimpan sebagai `bytea` dan dilayani lewat `/api/foto/<slot>?v=<versi>` dengan cache panjang.
- Halaman publik diperbarui otomatis setelah unggah (maksimal 60 detik bila ada cache lama).

## Keamanan admin
- Tidak ada kata sandi bawaan. `ADMIN_PASSWORD` wajib diisi (minimal 8 karakter).
- Sesi memakai cookie httpOnly, SameSite=Strict, berlaku 7 hari. Mengganti kata sandi membatalkan semua sesi.
- Pembatas percobaan login (5 kali per 10 menit per IP) disimpan di memori server, jadi hanya penahan dasar. Pakai kata sandi yang panjang.
- Hanya satu akun admin bersama.

## Pengaturan lain
Nama, nomor WhatsApp, jam buka, alamat: `lib/config.ts`. Menu dan harga: `lib/menu.ts`.
