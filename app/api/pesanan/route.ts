import { asalSama } from "@/lib/auth";
import { ipDari, terlaluBanyak } from "@/lib/batas";
import { dbAktif } from "@/lib/db";
import { getMenu } from "@/lib/menu-store";
import { gambarQris, getQris } from "@/lib/qris-store";
import { getPengaturan } from "@/lib/pengaturan-store";
import { periksaPesanan, simpanPesanan, type MasukanPesanan } from "@/lib/pesanan-store";
import { pesanLengkap, waLink } from "@/lib/whatsapp";

const json = (data: object, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

/** Mencatat pesanan lalu mengembalikan tautan WhatsApp berisi kode pesanan. Harga dihitung ulang dari menu di server. */
export async function POST(req: Request) {
  if (!asalSama(req)) return json({ galat: "Permintaan ditolak." }, 403);
  if (terlaluBanyak(`pesanan:${ipDari(req)}`, 8, 10 * 60 * 1000)) return json({ galat: "Terlalu banyak pesanan dalam waktu singkat. Coba lagi sebentar." }, 429);
  if (!dbAktif()) return json({ galat: "Pencatatan pesanan belum aktif." }, 503);

  let b: Partial<MasukanPesanan>;
  try {
    b = await req.json();
  } catch {
    return json({ galat: "Data tidak terbaca." }, 400);
  }
  if (typeof b !== "object" || b === null || typeof b.items !== "object" || b.items === null || Array.isArray(b.items)) return json({ galat: "Data tidak valid." }, 400);
  const masukan: MasukanPesanan = {
    items: b.items as Record<string, number>,
    nama: String(b.nama ?? "").trim(),
    pengambilan: String(b.pengambilan ?? ""),
    catatan: String(b.catatan ?? "").trim(),
    pembayaran: (b.pembayaran ?? "kafe") as MasukanPesanan["pembayaran"],
  };

  const menu = await getMenu();
  const cek = periksaPesanan(masukan, menu);
  if (!cek.ok) return json({ galat: cek.galat }, 422);
  const qris = masukan.pembayaran === "qris" ? await getQris() : null;
  if (masukan.pembayaran === "qris" && !qris) return json({ galat: "Pembayaran QRIS sedang tidak tersedia. Pilih bayar di kafe." }, 422);

  try {
    const kode = await simpanPesanan(masukan, cek.item, cek.total);
    const { p } = await getPengaturan();
    const href = waLink(p.wa, pesanLengkap(masukan, menu, kode));
    const gambar = qris ? await gambarQris(qris, cek.total) : undefined;
    return json({ ok: true, kode, total: cek.total, href, ...(gambar && { qris: gambar, merchant: qris?.info.merchant }) });
  } catch (e) {
    console.error("Gagal mencatat pesanan:", e instanceof Error ? e.message : e);
    return json({ galat: "Pesanan tidak dapat dicatat." }, 500);
  }
}
