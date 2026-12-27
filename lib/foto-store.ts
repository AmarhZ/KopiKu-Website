import { cache } from "react";
import { dbAktif, pool, siapkanSkema } from "./db";
import { slotById } from "./slots";

export const MIME_BOLEH = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAKS_BYTE = 4 * 1024 * 1024;

export interface FotoMeta {
  slot: string;
  mime: string;
  bytes: number;
  versi: number;
}

const alamat = (slot: string, versi: number) => `/api/foto/${slot}?v=${versi}`;

/** Daftar foto yang sudah diunggah (tanpa isinya). Bila database belum siap, hasilnya kosong dan situs memakai gambar bawaan. */
export const daftarMeta = cache(async (): Promise<FotoMeta[]> => {
  if (!dbAktif()) return [];
  try {
    await siapkanSkema();
    const r = await pool().query<{ slot: string; mime: string; bytes: number; versi: string }>(
      "SELECT slot, mime, bytes, (extract(epoch from updated_at) * 1000)::bigint AS versi FROM foto",
    );
    return r.rows.map((x) => ({ slot: x.slot, mime: x.mime, bytes: x.bytes, versi: Number(x.versi) }));
  } catch (e) {
    console.error("Gagal membaca daftar foto:", e instanceof Error ? e.message : e);
    return [];
  }
});

/** Peta slot ke alamat foto. Slot tanpa foto unggahan tidak ada di peta. */
export const petaFoto = cache(async (): Promise<Record<string, string>> => {
  const peta: Record<string, string> = {};
  for (const m of await daftarMeta()) peta[m.slot] = alamat(m.slot, m.versi);
  return peta;
});

export async function bacaFoto(slot: string): Promise<{ mime: string; data: Buffer; versi: number } | null> {
  if (!slotById(slot) || !dbAktif()) return null;
  await siapkanSkema();
  const r = await pool().query<{ mime: string; data: Buffer; versi: string }>(
    "SELECT mime, data, (extract(epoch from updated_at) * 1000)::bigint AS versi FROM foto WHERE slot = $1",
    [slot],
  );
  const b = r.rows[0];
  return b ? { mime: b.mime, data: b.data, versi: Number(b.versi) } : null;
}

export async function simpanFoto(slot: string, mime: string, data: Buffer): Promise<string> {
  await siapkanSkema();
  const r = await pool().query<{ versi: string }>(
    `INSERT INTO foto (slot, mime, data, bytes, updated_at) VALUES ($1, $2, $3, $4, now())
     ON CONFLICT (slot) DO UPDATE SET mime = $2, data = $3, bytes = $4, updated_at = now()
     RETURNING (extract(epoch from updated_at) * 1000)::bigint AS versi`,
    [slot, mime, data, data.length],
  );
  return alamat(slot, Number(r.rows[0].versi));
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
