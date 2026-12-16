import { KAFE } from "./config";
import { menuById, type MenuId } from "./menu";
import { rupiah } from "./format";

export const waLink = (teks?: string): string =>
  `https://wa.me/${KAFE.wa}` + (teks ? `?text=${encodeURIComponent(teks)}` : "");

export interface DetailPesanan {
  items: Record<string, number>;
  nama: string;
  pengambilan: string;
  catatan: string;
}

export function pesanLengkap(d: DetailPesanan): string {
  const baris = Object.entries(d.items)
    .filter(([, n]) => n > 0)
    .map(([id, n]) => ({ m: menuById(id as MenuId), n }));
  const total = baris.reduce((s, { m, n }) => s + m.harga * n, 0);
  return (
    `Halo ${KAFE.nama}, saya mau pesan:\n` +
    baris.map(({ m, n }) => `- ${n}x ${m.nama} (${rupiah(m.harga * n)})`).join("\n") +
    `\nTotal: ${rupiah(total)}\nPengambilan: ${d.pengambilan}` +
    (d.nama ? `\nNama: ${d.nama}` : "") +
    (d.catatan ? `\nCatatan: ${d.catatan}` : "")
  );
}
