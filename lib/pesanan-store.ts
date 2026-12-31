import { KAFE } from "./config";
import { pool, siapkanSkema } from "./db";
import { cariMenu, type MenuItem } from "./menu";
import { hitungBaris, urai } from "./opsi";
import { kodePesanan, PEMBAYARAN, PENGAMBILAN, STATUS_PESANAN, type ItemPesanan, type Pesanan, type Pembayaran, type StatusPesanan } from "./pesanan";

export interface MasukanPesanan {
  items: Record<string, number>;
  nama: string;
  pengambilan: string;
  catatan: string;
  pembayaran: Pembayaran;
}

export type HasilBuat = { ok: true; kode: string; total: number; item: ItemPesanan[] } | { ok: false; galat: string };

/** Memeriksa pesanan terhadap menu saat ini. Harga selalu diambil dari menu di server, bukan dari browser. */
export function periksaPesanan(m: MasukanPesanan, menu: MenuItem[]): { ok: true; item: ItemPesanan[]; total: number } | { ok: false; galat: string } {
  if (!(PENGAMBILAN as readonly string[]).includes(m.pengambilan)) return { ok: false, galat: "Pilihan pengambilan tidak valid." };
  if (!(PEMBAYARAN as readonly string[]).includes(m.pembayaran)) return { ok: false, galat: "Pilihan pembayaran tidak valid." };
  if (m.nama.length > 60) return { ok: false, galat: "Nama maksimal 60 karakter." };
  if (m.catatan.length > 300) return { ok: false, galat: "Catatan maksimal 300 karakter." };
  const entri = Object.entries(m.items ?? {});
  if (entri.length === 0) return { ok: false, galat: "Pesanan masih kosong." };
  if (entri.length > 30) return { ok: false, galat: "Terlalu banyak jenis menu dalam satu pesanan." };
  const item: ItemPesanan[] = [];
  const habis: string[] = [];
  for (const [kunci, n] of entri) {
    if (!Number.isInteger(n) || n < 1 || n > 50) return { ok: false, galat: "Jumlah menu tidak valid." };
    const { id, pilih } = urai(kunci);
    const mn = cariMenu(menu, id);
    if (!mn) return { ok: false, galat: "Ada menu yang sudah tidak tersedia. Muat ulang halaman." };
    if (mn.habis) {
      habis.push(mn.nama);
      continue;
    }
    const b = hitungBaris(mn, pilih);
    if (!b.ok) return { ok: false, galat: b.galat };
    item.push({ id: mn.id, nama: mn.nama, harga: b.unit, jumlah: n, ...(b.nama.length > 0 && { opsi: b.nama }) });
  }
  if (habis.length > 0) return { ok: false, galat: `Maaf, ${habis.join(", ")} sedang habis.` };
  return { ok: true, item, total: item.reduce((s, x) => s + x.harga * x.jumlah, 0) };
}

export async function simpanPesanan(m: MasukanPesanan, item: ItemPesanan[], total: number): Promise<string> {
  await siapkanSkema();
  const r = await pool().query<{ id: string }>(
    "INSERT INTO pesanan (nama, pengambilan, catatan, total, item, bayar) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id",
    [m.nama, m.pengambilan, m.catatan, total, JSON.stringify(item), m.pembayaran],
  );
  return kodePesanan(r.rows[0].id);
}

interface Baris {
  id: string; dibuat: Date; status: StatusPesanan; nama: string; pengambilan: string; catatan: string; total: number; item: ItemPesanan[]; bayar: Pembayaran; lunas: boolean;
}
const dariBaris = (r: Baris): Pesanan => ({ ...r, id: Number(r.id), kode: kodePesanan(r.id), dibuat: r.dibuat.toISOString() });

export type FilterPesanan = "aktif" | "hari" | "semua";

export async function daftarPesanan(filter: FilterPesanan): Promise<Pesanan[]> {
  await siapkanSkema();
  const where =
    filter === "aktif" ? "WHERE status IN ('baru','diproses','siap')"
    : filter === "hari" ? "WHERE (dibuat AT TIME ZONE $1)::date = (now() AT TIME ZONE $1)::date"
    : "";
  const r = await pool().query<Baris>(`SELECT * FROM pesanan ${where} ORDER BY dibuat DESC LIMIT 200`, filter === "hari" ? [KAFE.zonaWaktu] : []);
  return r.rows.map(dariBaris);
}

export async function ubahLunas(id: number, lunas: boolean): Promise<boolean> {
  await siapkanSkema();
  const r = await pool().query("UPDATE pesanan SET lunas = $2 WHERE id = $1 AND bayar = 'qris'", [id, lunas]);
  return r.rowCount === 1;
}

export async function ubahStatusPesanan(id: number, status: string): Promise<boolean> {
  if (!(STATUS_PESANAN as readonly string[]).includes(status)) return false;
  await siapkanSkema();
  const r = await pool().query("UPDATE pesanan SET status = $2 WHERE id = $1", [id, status]);
  return r.rowCount === 1;
}

export interface RingkasanPesanan {
  hariIni: number;
  nilaiHariIni: number;
  baru: number;
  terlaris: { nama: string; jumlah: number }[];
}

export async function ringkasanPesanan(): Promise<RingkasanPesanan> {
  await siapkanSkema();
  const [a, b, c] = await Promise.all([
    pool().query<{ n: string; nilai: string | null }>(
      "SELECT count(*) AS n, sum(total) AS nilai FROM pesanan WHERE status <> 'batal' AND (dibuat AT TIME ZONE $1)::date = (now() AT TIME ZONE $1)::date",
      [KAFE.zonaWaktu],
    ),
    pool().query<{ n: string }>("SELECT count(*) AS n FROM pesanan WHERE status = 'baru'"),
    pool().query<{ nama: string; jumlah: string }>(
      `SELECT max(i->>'nama') AS nama, sum((i->>'jumlah')::int) AS jumlah
         FROM pesanan, jsonb_array_elements(item) i
        WHERE status <> 'batal' AND dibuat > now() - interval '30 days'
        GROUP BY i->>'id' ORDER BY jumlah DESC, nama LIMIT 5`,
    ),
  ]);
  return {
    hariIni: Number(a.rows[0].n),
    nilaiHariIni: Number(a.rows[0].nilai ?? 0),
    baru: Number(b.rows[0].n),
    terlaris: c.rows.map((x) => ({ nama: x.nama, jumlah: Number(x.jumlah) })),
  };
}

export async function hitungPesananBaru(): Promise<number> {
  await siapkanSkema();
  return Number((await pool().query<{ n: string }>("SELECT count(*) AS n FROM pesanan WHERE status = 'baru'")).rows[0].n);
}

/** Menghapus pesanan selesai atau batal yang lebih lama dari sekian hari (data nama dan catatan pelanggan tidak perlu disimpan selamanya). */
export async function hapusPesananLama(hari: number): Promise<number> {
  await siapkanSkema();
  const r = await pool().query("DELETE FROM pesanan WHERE status IN ('selesai','batal') AND dibuat < now() - ($1 || ' days')::interval", [String(hari)]);
  return r.rowCount ?? 0;
}
