/** Pengaturan tetap. Teks yang bisa diubah lewat admin ada di DEFAULT_TEKS di bawah. */

export const KAFE = {
  nama: "KopiKu",
  /** Zona waktu kafe, dipakai untuk penanda buka atau tutup. */
  zonaWaktu: "Asia/Jakarta",
} as const;

/**
 * Nilai awal semua teks yang bisa diubah di /admin/teks.
 * Nilai di database menimpa nilai ini; mengosongkan kolom di admin mengembalikan nilai ini.
 */
export const DEFAULT_TEKS: Record<string, string> = {
  wa: "081343553656",
  ig: "",
  alamat1: "Jl. Melati No. 12",
  alamat2: "Nama Kota Anda",
  bukaKerja: "07:00",
  tutupKerja: "21:00",
  bukaAkhir: "08:00",
  tutupAkhir: "22:00",
  promo: "",
  heroJudul: "Kopi enak, waktu santai.",
  heroSub: "Kopi diseduh saat dipesan, makanan dari dapur sendiri.",
  introJudul: "Dibuat pelan-pelan, disajikan hangat.",
  introTeks: "Tempat singgah untuk sarapan, bekerja, atau bertemu teman. Kedai kecil untuk siapa saja yang butuh jeda, dengan kopi yang dibuat sungguh-sungguh.",
  bandJudul: "Diseduh saat dipesan.",
  bandTeks: "Pilih menu, kirim lewat WhatsApp, lalu ambil di kafe.",
  tentangLead: "KopiKu berangkat dari keinginan sederhana: punya tempat ngopi yang terasa seperti milik sendiri. Tempat datang pagi-pagi untuk sarapan, membuka laptop siang hari, atau bertemu teman sepulang kerja.",
};

export interface Testimoni {
  nama: string;
  teks: string;
}

export interface FotoGaleri {
  judul: string;
  scene: "desk" | "bar" | "win" | "beans";
}

/** Isi dengan ulasan pelanggan asli. Bagian "Kata pelanggan" baru muncul jika daftar ini terisi. */
export const TESTIMONI: Testimoni[] = [];

export const GALERI: FotoGaleri[] = [
  { judul: "Meja kerja", scene: "desk" },
  { judul: "Bar kopi", scene: "bar" },
  { judul: "Dekat jendela", scene: "win" },
  { judul: "Biji kopi pilihan", scene: "beans" },
];
