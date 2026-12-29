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

export interface ItemPesanan {
  id: string;
  nama: string;
  harga: number;
  jumlah: number;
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
