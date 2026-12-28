# KopiKu (Next.js + TypeScript + Neon)

Beranda memakai arah desain D (foto dulu). Semua yang sering berubah dikelola dari `/admin`, tanpa menyentuh kode:
- **Foto**: 29+ tempat foto (beranda, setiap menu, Tentang, galeri).
- **Menu & stok**: nama, harga, penjelasan, label, sifat menu, tandai habis, tambah, hapus, ubah urutan, pilih yang tampil di beranda.
- **Teks situs**: WhatsApp, Instagram, alamat, jam buka, banner promo, teks beranda dan Tentang.

Selama belum ada yang diubah, situs memakai nilai bawaan (menu di `lib/menu.ts`, teks di `lib/config.ts`, gambar ilustrasi).

## Menjalankan
1. `npm install`
2. Salin `.env.example` ke `.env.local`, isi `DATABASE_URL` (Neon), `ADMIN_PASSWORD`, dan `SITE_URL`.
3. `npm run dev`, buka http://localhost:3000 dan http://localhost:3000/admin

Tabel dibuat otomatis saat pertama dipakai, dan skema foto versi lama dimigrasi otomatis. Tidak ada langkah migrasi manual.

## Deploy (Vercel + Neon)
1. Buat proyek di neon.com, salin connection string (pilih yang pooled).
2. Impor proyek ke Vercel, tambahkan `DATABASE_URL`, `ADMIN_PASSWORD`, dan `SITE_URL` (alamat domain Anda).
3. Deploy, buka `/admin`, masuk.
Proyek butuh server (admin dan database), jadi pilih hosting Node seperti Vercel.

## Menu
- Saat pertama kali Anda menyunting menu, daftar bawaan disalin ke database sekali. Setelah itu database yang dipakai, dan perubahan di `lib/menu.ts` tidak lagi berpengaruh.
- Menu yang ditandai habis tetap tampil tetapi tidak bisa dipesan. Menu yang dihapus atau habis otomatis keluar dari keranjang pengunjung.
- Menu baru memakai gambar bawaan sederhana sampai fotonya diunggah.

## Foto
- Browser mengecilkan foto sebelum unggah. Server (sharp) membuat varian WebP 480, 960, 1600, dan 2400 px (tidak pernah lebih lebar dari aslinya) dan menyimpannya di Postgres.
- Halaman memakai `srcset` dan `sizes`, jadi HP mengunduh versi kecil.
- Foto lama tanpa varian tetap dilayani apa adanya sampai diunggah ulang.
- Server menolak berkas di atas 4 MB, SVG, dan berkas yang isinya bukan JPEG/PNG/WebP.
- Daftar tempat foto statis ada di `lib/slots.ts`.

## SEO dan pratinjau tautan
- `SITE_URL` menentukan alamat absolut di tag Open Graph, Twitter, sitemap, dan robots.
- Gambar pratinjau (`/opengraph-image`) dibuat otomatis: memakai foto utama beranda bila sudah diunggah, dan judul beranda dari admin.
- Data terstruktur (JSON-LD) kafe ada di beranda. Alamat dan jam buka baru dikirim ke mesin pencari setelah Anda mengisinya di admin, supaya data contoh tidak ikut terindeks.
- Ikon situs: `app/icon.svg`.
- WhatsApp dan beberapa aplikasi menyimpan pratinjau lama selama beberapa waktu setelah foto utama diganti.

## Keamanan admin
- Tidak ada kata sandi bawaan. `ADMIN_PASSWORD` wajib diisi (minimal 8 karakter).
- Sesi memakai cookie httpOnly, SameSite=Strict, berlaku 7 hari. Mengganti kata sandi membatalkan semua sesi.
- Setiap aksi tulis memeriksa sesi lagi di server.
- Pembatas percobaan login (5 kali per 10 menit per IP) disimpan di memori server, jadi hanya penahan dasar. Pakai kata sandi yang panjang.
- Hanya satu akun admin bersama.
