import { cache } from "react";
import sharp from "sharp";
import { dbAktif, pool, siapkanSkema } from "./db";

export const MIME_BOLEH = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAKS_BYTE = 4 * 1024 * 1024;
/** Lebar varian yang dibuat. Varian tidak pernah lebih lebar dari foto aslinya. */
export const LEBAR_VARIAN = [480, 960, 1600, 2400];

export type { FotoRef } from "./foto-store-klien";
import type { FotoRef } from "./foto-store-klien";

const alamat = (slot: string, versi: number) => `/api/foto/${slot}?v=${versi}`;

export interface FotoMeta {
  slot: string;
  bytes: number;
  versi: number;
  lebar: number[];
  asli: { w: number; h: number } | null;
}

/** Daftar foto yang sudah diunggah (tanpa isinya). Bila database belum siap, hasilnya kosong dan situs memakai gambar bawaan. */
export const daftarMeta = cache(async (): Promise<FotoMeta[]> => {
  if (!dbAktif()) return [];
  try {
    await siapkanSkema();
    const r = await pool().query<{ slot: string; bytes: number; versi: string; w: number | null; h: number | null; lebar: number[] }>(
      `SELECT f.slot, f.bytes, (extract(epoch from f.updated_at) * 1000)::bigint AS versi, f.lebar AS w, f.tinggi AS h,
              COALESCE(array_agg(v.lebar ORDER BY v.lebar) FILTER (WHERE v.lebar IS NOT NULL), '{}') AS lebar
         FROM foto f LEFT JOIN foto_varian v ON v.slot = f.slot GROUP BY f.slot`,
    );
    return r.rows.map((x) => ({ slot: x.slot, bytes: x.bytes, versi: Number(x.versi), lebar: x.lebar, asli: x.w && x.h ? { w: x.w, h: x.h } : null }));
  } catch (e) {
    console.error("Gagal membaca daftar foto:", e instanceof Error ? e.message : e);
    return [];
  }
});

/** Peta slot ke rujukan foto. Slot tanpa foto unggahan tidak ada di peta. */
export const petaFoto = cache(async (): Promise<Record<string, FotoRef>> => {
  const peta: Record<string, FotoRef> = {};
  for (const m of await daftarMeta()) peta[m.slot] = { u: alamat(m.slot, m.versi), w: m.lebar };
  return peta;
});

/**
 * Membaca foto. Dengan varian: memilih yang terkecil yang masih selebar `lebar` (atau yang terbesar bila tidak diminta).
 * Foto lama tanpa varian dilayani apa adanya.
 */
export async function bacaFoto(slot: string, lebar?: number): Promise<{ mime: string; data: Buffer; versi: number } | null> {
  if (!dbAktif()) return null;
  await siapkanSkema();
  const f = await pool().query<{ versi: string; mime: string; data: Buffer | null }>(
    "SELECT (extract(epoch from updated_at) * 1000)::bigint AS versi, mime, data FROM foto WHERE slot = $1",
    [slot],
  );
  const baris = f.rows[0];
  if (!baris) return null;
  const v = await pool().query<{ mime: string; data: Buffer }>(
    `SELECT mime, data FROM foto_varian WHERE slot = $1
      ORDER BY (lebar >= $2) DESC, CASE WHEN lebar >= $2 THEN lebar END ASC, lebar DESC LIMIT 1`,
    [slot, lebar ?? 100000],
  );
  const pilih = v.rows[0] ?? (baris.data ? { mime: baris.mime, data: baris.data } : null);
  return pilih ? { mime: pilih.mime, data: pilih.data, versi: Number(baris.versi) } : null;
}

/** Membuat varian WebP dari foto unggahan lalu menyimpannya. Mengembalikan alamat foto dan ukuran total. */
export async function simpanFoto(slot: string, asli: Buffer): Promise<{ url: string; bytes: number; lebar: number[] }> {
  const meta = await sharp(asli, { limitInputPixels: 60_000_000 }).metadata();
  if (!meta.width || !meta.height) throw new Error("Gambar tidak terbaca");
  const putar = (meta.orientation ?? 1) >= 5;
  const W = putar ? meta.height : meta.width;
  const H = putar ? meta.width : meta.height;

  const kandidat = LEBAR_VARIAN.filter((w) => w < W);
  const lebar = [...kandidat, Math.min(W, LEBAR_VARIAN[LEBAR_VARIAN.length - 1])].filter((w, i, a) => a.indexOf(w) === i);
  const varian = await Promise.all(
    lebar.map(async (w) => ({
      w,
      data: await sharp(asli, { limitInputPixels: 60_000_000 }).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 80, effort: 4 }).toBuffer(),
    })),
  );
  const total = varian.reduce((s, v) => s + v.data.length, 0);

  const c = await pool().connect();
  try {
    await siapkanSkema();
    await c.query("BEGIN");
    const r = await c.query<{ versi: string }>(
      `INSERT INTO foto (slot, mime, data, bytes, lebar, tinggi, updated_at) VALUES ($1, 'image/webp', NULL, $2, $3, $4, now())
       ON CONFLICT (slot) DO UPDATE SET mime = 'image/webp', data = NULL, bytes = $2, lebar = $3, tinggi = $4, updated_at = now()
       RETURNING (extract(epoch from updated_at) * 1000)::bigint AS versi`,
      [slot, total, W, H],
    );
    await c.query("DELETE FROM foto_varian WHERE slot = $1", [slot]);
    for (const v of varian) {
      await c.query("INSERT INTO foto_varian (slot, lebar, mime, data, bytes) VALUES ($1, $2, 'image/webp', $3, $4)", [slot, v.w, v.data, v.data.length]);
    }
    await c.query("COMMIT");
    return { url: alamat(slot, Number(r.rows[0].versi)), bytes: total, lebar };
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  } finally {
    c.release();
  }
}

export async function hapusFoto(slot: string): Promise<void> {
  await siapkanSkema();
  await pool().query("DELETE FROM foto WHERE slot = $1", [slot]);
}

/** Memeriksa isi berkas, bukan hanya label tipenya. */
export function tipeGambar(b: Buffer): (typeof MIME_BOLEH)[number] | null {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}
