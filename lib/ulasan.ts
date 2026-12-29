export type StatusUlasan = "menunggu" | "tampil" | "disembunyikan";

export interface Ulasan {
  id: number;
  dibuat: string;
  nama: string;
  rating: number | null;
  teks: string;
  sumber: string;
  status: StatusUlasan;
  terverifikasi: boolean;
  balasan: string | null;
}

export const SUMBER_MANUAL = ["Google", "Instagram", "WhatsApp", "Langsung di kafe", "Lainnya"] as const;

export interface MasukanUlasan {
  nama: string;
  rating: number;
  teks: string;
  kodePesanan: string;
  setuju: boolean;
}

/** Memeriksa ulasan dari pengunjung. Teks berisi tautan ditolak untuk menahan spam. */
export function periksaUlasan(m: MasukanUlasan): string | null {
  if (m.nama.length < 2 || m.nama.length > 40) return "Nama 2 sampai 40 karakter.";
  if (!Number.isInteger(m.rating) || m.rating < 1 || m.rating > 5) return "Pilih jumlah bintang 1 sampai 5.";
  if (m.teks.length < 20) return "Ulasan minimal 20 karakter.";
  if (m.teks.length > 600) return "Ulasan maksimal 600 karakter.";
  if (/(https?:\/\/|www\.|\.(com|net|org|id|co|xyz|ru|top)\b\/?)/i.test(m.teks)) return "Ulasan tidak boleh memuat tautan.";
  if (!m.setuju) return "Centang persetujuan agar ulasan boleh ditampilkan.";
  if (m.kodePesanan && !/^KK-\d{4,}$/i.test(m.kodePesanan)) return "Kode pesanan tidak valid. Contoh: KK-0042.";
  return null;
}
