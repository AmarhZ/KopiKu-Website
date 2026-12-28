import { cache } from "react";
import { dbAktif, pool, siapkanSkema } from "./db";
import { bangunPengaturan, SEMUA_KUNCI, type Pengaturan } from "./pengaturan";

export interface HasilPengaturan {
  p: Pengaturan;
  /** Kunci yang sudah diubah admin (bukan nilai bawaan). */
  diubah: string[];
  mentah: Record<string, string>;
}

export const getPengaturan = cache(async (): Promise<HasilPengaturan> => {
  let mentah: Record<string, string> = {};
  if (dbAktif()) {
    try {
      await siapkanSkema();
      const r = await pool().query<{ kunci: string; nilai: string }>("SELECT kunci, nilai FROM pengaturan WHERE kunci = ANY($1)", [SEMUA_KUNCI]);
      mentah = Object.fromEntries(r.rows.map((x) => [x.kunci, x.nilai]));
    } catch (e) {
      console.error("Gagal membaca pengaturan:", e instanceof Error ? e.message : e);
    }
  }
  return { p: bangunPengaturan(mentah), diubah: Object.keys(mentah), mentah };
});

/** Nilai kosong menghapus pengaturan sehingga kembali ke bawaan. */
export async function simpanPengaturan(nilai: Record<string, string>): Promise<void> {
  await siapkanSkema();
  const c = await pool().connect();
  try {
    await c.query("BEGIN");
    for (const [k, v] of Object.entries(nilai)) {
      if (!SEMUA_KUNCI.includes(k)) continue;
      if (v === "") await c.query("DELETE FROM pengaturan WHERE kunci = $1", [k]);
      else await c.query("INSERT INTO pengaturan (kunci, nilai) VALUES ($1, $2) ON CONFLICT (kunci) DO UPDATE SET nilai = $2", [k, v]);
    }
    await c.query("COMMIT");
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  } finally {
    c.release();
  }
}
