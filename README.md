# KopiKu

Website kafe KopiKu dengan Next.js (App Router) dan TypeScript.
Halaman: Beranda, Tentang, Menu & harga, Kontak. Ada pesanan lewat WhatsApp, pencarian dan saringan menu,
penanda buka atau tutup, galeri, dan mode gelap.

## Menjalankan

Butuh Node.js 20 atau lebih baru.

```bash
npm install
npm run dev        # buka http://localhost:3000
npm run build      # hasil situs statis ada di folder "out"
npm run typecheck  # periksa tipe TypeScript
```

Isi folder `out` bisa diunggah ke hosting statis mana pun (Netlify, Cloudflare Pages, Vercel, hosting biasa).
Untuk fitur server di kemudian hari, hapus `output: "export"` di `next.config.ts`.

## Mengubah isi

| Yang diubah | Berkas |
| --- | --- |
| Nama kafe, nomor WhatsApp, Instagram, alamat, jam buka, zona waktu, ulasan, galeri | `lib/config.ts` |
| Menu, harga, penjelasan, label, menu habis | `lib/menu.ts` |
| Teks halaman | `app/**/page.tsx` |
| Warna, huruf, tata letak | `app/globals.css` |

Menandai menu habis: tambahkan `habis: true` pada menu itu di `lib/menu.ts`.

## Foto asli menu

Taruh foto persegi (sekitar 800 x 800 piksel) di `public/foto/` dengan nama sesuai kode menu,
misalnya `latte.jpg`. Daftar kode ada di `public/foto/BACA-SAYA.txt`. Format yang didukung: jpg, jpeg, png, webp.
Jalankan ulang `npm run dev` atau `npm run build`, foto otomatis menggantikan ilustrasi.
Menu yang belum punya foto tetap memakai ilustrasi.

## Struktur

```
app/            halaman dan layout (Beranda, about, menu, kontak)
components/     komponen: Header, Footer, MenuCard, MenuExplorer, keranjang, galeri, formulir kontak
lib/            data bertipe (menu, config), ilustrasi SVG, format Rupiah, tautan WhatsApp, status buka
public/foto/    foto menu
scripts/        pencatat foto otomatis
```

Semua nama, harga, jam buka, alamat, dan cerita masih contoh. Ganti dengan data asli sebelum dipublikasikan.
