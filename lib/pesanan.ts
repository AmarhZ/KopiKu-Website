export const STATUS_PESANAN = ["baru", "diproses", "siap", "selesai", "batal"] as const;
export type StatusPesanan = (typeof STATUS_PESANAN)[number];

export const LABEL_STATUS: Record<StatusPesanan, string> = {
  baru: "Baru",
  diproses: "Diproses",
  siap: "Siap",
  selesai: "Selesai",
  batal: "Dibatalkan",
};

export const PENGAMBILAN = ["Ambil di kafe", "Diantar"] as const;

export const PEMBAYARAN = ["kafe", "qris"] as const;
export type Pembayaran = (typeof PEMBAYARAN)[number];
export const LABEL_BAYAR: Record<Pembayaran, string> = { kafe: "Bayar di kafe", qris: "QRIS" };

export interface ItemPesanan {
  id: string;
  nama: string;
  /** Harga satuan, sudah termasuk tambahan dari pilihan. */
  harga: number;
  jumlah: number;
  /** Nama varian dan tambahan yang dipilih, misalnya ["Dingin", "Besar"]. */
  opsi?: string[];
}

export interface Pesanan {
  id: number;
  kode: string;
  dibuat: string;
  status: StatusPesanan;
  nama: string;
  pengambilan: string;
  catatan: string;
  total: number;
  item: ItemPesanan[];
  bayar: Pembayaran;
  lunas: boolean;
}

export const kodePesanan = (id: number | string): string => `KK-${String(id).padStart(4, "0")}`;

/** Langkah berikutnya yang wajar untuk sebuah status. */
export const LANGKAH: Record<StatusPesanan, { ke: StatusPesanan; label: string } | null> = {
  baru: { ke: "diproses", label: "Mulai proses" },
  diproses: { ke: "siap", label: "Tandai siap" },
  siap: { ke: "selesai", label: "Tandai selesai" },
  selesai: null,
  batal: null,
};
