import { cache } from "react";
import { dbAktif, pool, siapkanSkema } from "./db";
import { MENU_BAWAAN, type MenuItem } from "./menu";
import type { GrupOpsi } from "./opsi";

interface Baris {
  id: string; nama: string; kategori: MenuItem["kategori"]; harga: number; deskripsi: string; catatan: string; warna: string;
  suhu: MenuItem["suhu"]; susu: boolean; vegetarian: boolean; manis: boolean; pedas: boolean; label: string[]; habis: boolean; favorit: boolean; opsi: GrupOpsi[];
}

const dariBaris = (r: Baris): MenuItem => ({
  id: r.id, nama: r.nama, kategori: r.kategori, harga: r.harga, deskripsi: r.deskripsi, catatan: r.catatan, warna: r.warna,
  suhu: r.suhu, susu: r.susu, vegetarian: r.vegetarian,
  ...(r.manis && { manis: true }), ...(r.pedas && { pedas: true }),
  ...(r.label.length > 0 && { label: r.label }),
  ...(r.habis && { habis: true }), ...(r.favorit && { favorit: true }),
  ...(Array.isArray(r.opsi) && r.opsi.length > 0 && { opsi: r.opsi }),
});

async function sudahDisalin(): Promise<boolean> {
  const r = await pool().query("SELECT 1 FROM pengaturan WHERE kunci = 'menu_disalin'");
  return r.rowCount === 1;
}

/** Menu yang tampil di situs. Sebelum admin pertama kali menyunting menu, dipakai menu bawaan. */
export const getMenu = cache(async (): Promise<MenuItem[]> => {
  if (!dbAktif()) return MENU_BAWAAN;
  try {
    await siapkanSkema();
    if (!(await sudahDisalin())) return MENU_BAWAAN;
    const r = await pool().query<Baris>("SELECT * FROM menu ORDER BY urutan, id");
    return r.rows.map(dariBaris);
  } catch (e) {
    console.error("Gagal membaca menu:", e instanceof Error ? e.message : e);
    return MENU_BAWAAN;
  }
});

/** Menyalin menu bawaan ke database sekali saja, sebelum penyuntingan pertama. */
async function pastikanSalinan(): Promise<void> {
  await siapkanSkema();
  if (await sudahDisalin()) return;
  const c = await pool().connect();
  try {
    await c.query("BEGIN");
    await c.query("LOCK TABLE pengaturan IN SHARE ROW EXCLUSIVE MODE");
    const ada = await c.query("SELECT 1 FROM pengaturan WHERE kunci = 'menu_disalin'");
    if (ada.rowCount === 0) {
      let u = 10;
      for (const m of MENU_BAWAAN) {
        await c.query(
          `INSERT INTO menu (id, urutan, nama, kategori, harga, deskripsi, catatan, warna, suhu, susu, vegetarian, manis, pedas, label, habis, favorit, opsi)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17) ON CONFLICT (id) DO NOTHING`,
          [m.id, u, m.nama, m.kategori, m.harga, m.deskripsi, m.catatan, m.warna, m.suhu, m.susu, m.vegetarian, !!m.manis, !!m.pedas, m.label ?? [], !!m.habis, !!m.favorit, JSON.stringify(m.opsi ?? [])],
        );
        u += 10;
      }
      await c.query("INSERT INTO pengaturan (kunci, nilai) VALUES ('menu_disalin', '1')");
    }
    await c.query("COMMIT");
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  } finally {
    c.release();
  }
}

export type DataMenu = Omit<MenuItem, "id" | "warna" | "habis"> & { warna?: string };

export async function ubahMenu(id: string, d: DataMenu): Promise<boolean> {
  await pastikanSalinan();
  const r = await pool().query(
    `UPDATE menu SET nama=$2, kategori=$3, harga=$4, deskripsi=$5, catatan=$6, suhu=$7, susu=$8, vegetarian=$9, manis=$10, pedas=$11, label=$12, favorit=$13, opsi=$14 WHERE id=$1`,
    [id, d.nama, d.kategori, d.harga, d.deskripsi, d.catatan, d.suhu, d.susu, d.vegetarian, !!d.manis, !!d.pedas, d.label ?? [], !!d.favorit, JSON.stringify(d.opsi ?? [])],
  );
  return r.rowCount === 1;
}

export async function setHabis(id: string, habis: boolean): Promise<boolean> {
  await pastikanSalinan();
  const r = await pool().query("UPDATE menu SET habis=$2 WHERE id=$1", [id, habis]);
  return r.rowCount === 1;
}

const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "menu";

export async function tambahMenu(d: DataMenu): Promise<string> {
  await pastikanSalinan();
  const dasar = slug(d.nama);
  const ada = new Set((await pool().query<{ id: string }>("SELECT id FROM menu")).rows.map((r) => r.id));
  let id = dasar;
  for (let i = 2; ada.has(id); i++) id = `${dasar}-${i}`;
  const u = (await pool().query<{ m: number | null }>("SELECT max(urutan) AS m FROM menu")).rows[0].m ?? 0;
  await pool().query(
    `INSERT INTO menu (id, urutan, nama, kategori, harga, deskripsi, catatan, warna, suhu, susu, vegetarian, manis, pedas, label, habis, favorit, opsi)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,false,$15,$16)`,
    [id, u + 10, d.nama, d.kategori, d.harga, d.deskripsi, d.catatan, d.warna ?? (d.kategori === "minuman" ? "#c9d3bd" : "#e9ddd0"), d.suhu, d.susu, d.vegetarian, !!d.manis, !!d.pedas, d.label ?? [], !!d.favorit, JSON.stringify(d.opsi ?? [])],
  );
  return id;
}

export async function hapusMenu(id: string): Promise<void> {
  await pastikanSalinan();
  await pool().query("DELETE FROM menu WHERE id=$1", [id]);
  await pool().query("DELETE FROM foto WHERE slot=$1", [`menu-${id}`]);
}

/** Menukar urutan dengan tetangganya. arah -1 = naik, 1 = turun. */
export async function geserMenu(id: string, arah: -1 | 1): Promise<void> {
  await pastikanSalinan();
  const c = await pool().connect();
  try {
    await c.query("BEGIN");
    const semua = (await c.query<{ id: string }>("SELECT id FROM menu ORDER BY urutan, id FOR UPDATE")).rows;
    const i = semua.findIndex((r) => r.id === id);
    const j = i + arah;
    if (i >= 0 && j >= 0 && j < semua.length) {
      const [a] = semua.splice(i, 1);
      semua.splice(j, 0, a);
      for (let k = 0; k < semua.length; k++) await c.query("UPDATE menu SET urutan=$2 WHERE id=$1", [semua[k].id, (k + 1) * 10]);
    }
    await c.query("COMMIT");
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  } finally {
    c.release();
  }
}
