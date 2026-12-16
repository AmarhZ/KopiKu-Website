/** Pengaturan kafe. Ubah di sini, semua halaman ikut berubah. */

export interface Testimoni {
  nama: string;
  teks: string;
}

export interface FotoGaleri {
  judul: string;
  scene: "desk" | "bar" | "win" | "beans";
  /** Isi dengan alamat foto asli, misalnya "/galeri/meja.jpg" (taruh di folder public). */
  foto?: string;
}

export const KAFE = {
  nama: "KopiKu",
  /** Nomor WhatsApp untuk tautan, format internasional tanpa tanda plus. */
  wa: "6281343553656",
  /** Nomor yang ditampilkan di halaman. */
  waTampil: "0813-4355-3656",
  /** Alamat akun Instagram, misalnya "https://instagram.com/kopiku". Kosongkan jika belum ada. */
  ig: "",
  alamat: ["Jl. Melati No. 12", "Nama Kota Anda"],
  /** Zona waktu kafe, dipakai untuk penanda buka atau tutup. */
  zonaWaktu: "Asia/Jakarta",
  /** Jam [buka, tutup] per hari, 0 = Minggu. */
  jam: {
    0: [8, 22],
    1: [7, 21],
    2: [7, 21],
    3: [7, 21],
    4: [7, 21],
    5: [7, 21],
    6: [8, 22],
  } as Record<number, [number, number]>,
  jamTeks: [
    ["Senin sampai Jumat", "07.00 – 21.00"],
    ["Sabtu dan Minggu", "08.00 – 22.00"],
  ] as [string, string][],
} as const;

/** Isi dengan ulasan pelanggan asli. Bagian "Kata pelanggan" baru muncul jika daftar ini terisi. */
export const TESTIMONI: Testimoni[] = [];

export const GALERI: FotoGaleri[] = [
  { judul: "Meja kerja", scene: "desk" },
  { judul: "Bar kopi", scene: "bar" },
  { judul: "Dekat jendela", scene: "win" },
  { judul: "Biji kopi pilihan", scene: "beans" },
];
