import { cache } from "react";
import { dbAktif, pool, siapkanSkema } from "./db";
import { periksaUlasan, type MasukanUlasan, type StatusUlasan, type Ulasan } from "./ulasan";

interface Baris {
  id: string; dibuat: Date; nama: string; rating: number | null; teks: string; sumber: string; status: StatusUlasan; terverifikasi: boolean; balasan: string | null;
}
const dariBaris = (r: Baris): Ulasan => ({ id: Number(r.id), dibuat: r.dibuat.toISOString(), nama: r.nama, rating: r.rating, teks: r.teks, sumber: r.sumber, status: r.status, terverifikasi: r.terverifikasi, balasan: r.balasan });

export interface DaftarTampil {
  ulasan: Ulasan[];
  jumlah: number;
  rata: number | null;
  jumlahBerbintang: number;
}

/** Ulasan yang sudah disetujui pemilik. Bila database belum siap, kosong. */
export const ulasanTampil = cache(async (): Promise<DaftarTampil> => {
  const kosong: DaftarTampil = { ulasan: [], jumlah: 0, rata: null, jumlahBerbintang: 0 };
  if (!dbAktif()) return kosong;
  try {
    await siapkanSkema();
    const [r, s] = await Promise.all([
      pool().query<Baris>("SELECT * FROM ulasan WHERE status = 'tampil' ORDER BY dibuat DESC LIMIT 100"),
      pool().query<{ n: string; b: string; rata: string | null }>("SELECT count(*) AS n, count(rating) AS b, avg(rating) AS rata FROM ulasan WHERE status = 'tampil'"),
    ]);
    return { ulasan: r.rows.map(dariBaris), jumlah: Number(s.rows[0].n), jumlahBerbintang: Number(s.rows[0].b), rata: s.rows[0].rata === null ? null : Number(s.rows[0].rata) };
  } catch (e) {
    console.error("Gagal membaca ulasan:", e instanceof Error ? e.message : e);
    return kosong;
  }
});

export type HasilKirim = { ok: true; terverifikasi: boolean } | { ok: false; galat: string };

export async function kirimUlasan(m: MasukanUlasan): Promise<HasilKirim> {
  const galat = periksaUlasan(m);
  if (galat) return { ok: false, galat };
  await siapkanSkema();
  const dobel = await pool().query("SELECT 1 FROM ulasan WHERE nama = $1 AND teks = $2", [m.nama, m.teks]);
  if (dobel.rowCount) return { ok: false, galat: "Ulasan ini sudah pernah dikirim." };

  // Lencana "terverifikasi" hanya untuk kode pesanan yang sudah ditandai selesai oleh pemilik dan belum dipakai.
  let kode: string | null = null;
  if (m.kodePesanan) {
    const id = Number(m.kodePesanan.slice(3));
    const p = await pool().query<{ status: string }>("SELECT status FROM pesanan WHERE id = $1", [id]);
    if (p.rowCount === 0) return { ok: false, galat: "Kode pesanan tidak ditemukan. Kosongkan kolom itu bila tidak ada." };
    const pakai = await pool().query("SELECT 1 FROM ulasan WHERE kode_pesanan = $1", [m.kodePesanan.toUpperCase()]);
    if (pakai.rowCount) return { ok: false, galat: "Kode pesanan ini sudah dipakai untuk ulasan lain." };
    if (p.rows[0].status === "selesai") kode = m.kodePesanan.toUpperCase();
  }
  await pool().query("INSERT INTO ulasan (nama, rating, teks, sumber, status, kode_pesanan, terverifikasi) VALUES ($1,$2,$3,'Situs','menunggu',$4,$5)", [m.nama, m.rating, m.teks, kode, kode !== null]);
  return { ok: true, terverifikasi: kode !== null };
}

export async function semuaUlasan(status: StatusUlasan): Promise<Ulasan[]> {
  await siapkanSkema();
  const r = await pool().query<Baris>("SELECT * FROM ulasan WHERE status = $1 ORDER BY dibuat DESC LIMIT 200", [status]);
  return r.rows.map(dariBaris);
}

export async function hitungUlasanMenunggu(): Promise<number> {
  await siapkanSkema();
  return Number((await pool().query<{ n: string }>("SELECT count(*) AS n FROM ulasan WHERE status = 'menunggu'")).rows[0].n);
}

export async function setStatusUlasan(id: number, status: StatusUlasan): Promise<boolean> {
  await siapkanSkema();
  return (await pool().query("UPDATE ulasan SET status = $2 WHERE id = $1", [id, status])).rowCount === 1;
}

export async function hapusUlasan(id: number): Promise<void> {
  await siapkanSkema();
  await pool().query("DELETE FROM ulasan WHERE id = $1", [id]);
}

export async function setBalasan(id: number, teks: string): Promise<boolean> {
  await siapkanSkema();
  return (await pool().query("UPDATE ulasan SET balasan = $2 WHERE id = $1", [id, teks || null])).rowCount === 1;
}

export async function tambahUlasanManual(d: { nama: string; rating: number | null; teks: string; sumber: string }): Promise<void> {
  await siapkanSkema();
  await pool().query("INSERT INTO ulasan (nama, rating, teks, sumber, status) VALUES ($1,$2,$3,$4,'tampil')", [d.nama, d.rating, d.teks, d.sumber]);
}
