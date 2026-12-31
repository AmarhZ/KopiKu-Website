import { KAFE } from "./config";
import { cariMenu, type MenuItem } from "./menu";
import { hitungBaris, urai } from "./opsi";
import type { Pembayaran } from "./pesanan";
import { rupiah } from "./format";

export const waLink = (wa: string, teks?: string): string =>
  `https://wa.me/${wa}` + (teks ? `?text=${encodeURIComponent(teks)}` : "");

export interface DetailPesanan {
  items: Record<string, number>;
  nama: string;
  pengambilan: string;
  catatan: string;
  pembayaran?: Pembayaran;
}

/** Harga satuan dan nama pilihan untuk satu baris keranjang. Null bila baris tidak valid (menu atau pilihan sudah berubah). */
export function rincianBaris(menu: MenuItem[], kunci: string): { m: MenuItem; unit: number; opsi: string[] } | null {
  const { id, pilih } = urai(kunci);
  const m = cariMenu(menu, id);
  if (!m) return null;
  const b = hitungBaris(m, pilih);
  return b.ok ? { m, unit: b.unit, opsi: b.nama } : null;
}

export function pesanLengkap(d: DetailPesanan, menu: MenuItem[], kode?: string): string {
  const baris = Object.entries(d.items)
    .filter(([, n]) => n > 0)
    .flatMap(([k, n]) => {
      const r = rincianBaris(menu, k);
      return r ? [{ ...r, n }] : [];
    });
  const total = baris.reduce((s, { unit, n }) => s + unit * n, 0);
  return (
    `Halo ${KAFE.nama}, saya mau pesan${kode ? ` (kode ${kode})` : ""}:\n` +
    baris.map(({ m, unit, n, opsi }) => `- ${n}x ${m.nama}${opsi.length ? ` [${opsi.join(", ")}]` : ""} (${rupiah(unit * n)})`).join("\n") +
    `\nTotal: ${rupiah(total)}\nPengambilan: ${d.pengambilan}` +
    (d.pembayaran === "qris" ? "\nPembayaran: QRIS (bukti bayar saya lampirkan di chat ini)" : d.pembayaran === "kafe" ? "\nPembayaran: bayar di kafe" : "") +
    (d.nama ? `\nNama: ${d.nama}` : "") +
    (d.catatan ? `\nCatatan: ${d.catatan}` : "")
  );
}
