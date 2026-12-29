import { KAFE } from "./config";
import { cariMenu, type MenuItem } from "./menu";
import { rupiah } from "./format";

export const waLink = (wa: string, teks?: string): string =>
  `https://wa.me/${wa}` + (teks ? `?text=${encodeURIComponent(teks)}` : "");

export interface DetailPesanan {
  items: Record<string, number>;
  nama: string;
  pengambilan: string;
  catatan: string;
}

export function pesanLengkap(d: DetailPesanan, menu: MenuItem[], kode?: string): string {
  const baris = Object.entries(d.items)
    .filter(([, n]) => n > 0)
    .flatMap(([id, n]) => {
      const m = cariMenu(menu, id);
      return m ? [{ m, n }] : [];
    });
  const total = baris.reduce((s, { m, n }) => s + m.harga * n, 0);
  return (
    `Halo ${KAFE.nama}, saya mau pesan${kode ? ` (kode ${kode})` : ""}:\n` +
    baris.map(({ m, n }) => `- ${n}x ${m.nama} (${rupiah(m.harga * n)})`).join("\n") +
    `\nTotal: ${rupiah(total)}\nPengambilan: ${d.pengambilan}` +
    (d.nama ? `\nNama: ${d.nama}` : "") +
    (d.catatan ? `\nCatatan: ${d.catatan}` : "")
  );
}
