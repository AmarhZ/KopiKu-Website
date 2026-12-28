"use server";

import { wajibAdmin, wajibDb, segarkanSitus } from "@/lib/admin-guard";
import { geserMenu, hapusMenu, setHabis, tambahMenu, ubahMenu } from "@/lib/menu-store";
import { validasiMenu } from "@/lib/menu-form";
import { revalidatePath } from "next/cache";

export interface Hasil {
  ok?: string;
  galat?: string;
}

const gagal = (e: unknown): Hasil => {
  console.error("Aksi menu gagal:", e instanceof Error ? e.message : e);
  return { galat: "Gagal menyimpan ke database." };
};

const selesai = () => {
  segarkanSitus();
  revalidatePath("/admin/menu");
};

export async function simpanMenu(_: Hasil, f: FormData): Promise<Hasil> {
  await wajibAdmin();
  const tolakDb = wajibDb();
  if (tolakDb) return { galat: tolakDb };
  const v = validasiMenu(f);
  if ("galat" in v) return v;
  try {
    const ada = await ubahMenu(String(f.get("id")), v.data);
    if (!ada) return { galat: "Menu tidak ditemukan. Muat ulang halaman." };
    selesai();
    return { ok: "Tersimpan." };
  } catch (e) {
    return gagal(e);
  }
}

export async function tambahBaru(_: Hasil, f: FormData): Promise<Hasil> {
  await wajibAdmin();
  const tolakDb = wajibDb();
  if (tolakDb) return { galat: tolakDb };
  const v = validasiMenu(f);
  if ("galat" in v) return v;
  try {
    await tambahMenu(v.data);
    selesai();
    return { ok: `"${v.data.nama}" ditambahkan di urutan terakhir.` };
  } catch (e) {
    return gagal(e);
  }
}

export async function ubahStok(_: Hasil, f: FormData): Promise<Hasil> {
  await wajibAdmin();
  const tolakDb = wajibDb();
  if (tolakDb) return { galat: tolakDb };
  try {
    await setHabis(String(f.get("id")), f.get("habis") === "1");
    selesai();
    return { ok: f.get("habis") === "1" ? "Ditandai habis." : "Tersedia lagi." };
  } catch (e) {
    return gagal(e);
  }
}

export async function geser(_: Hasil, f: FormData): Promise<Hasil> {
  await wajibAdmin();
  const tolakDb = wajibDb();
  if (tolakDb) return { galat: tolakDb };
  try {
    await geserMenu(String(f.get("id")), f.get("arah") === "naik" ? -1 : 1);
    selesai();
    return {};
  } catch (e) {
    return gagal(e);
  }
}

export async function hapus(_: Hasil, f: FormData): Promise<Hasil> {
  await wajibAdmin();
  const tolakDb = wajibDb();
  if (tolakDb) return { galat: tolakDb };
  try {
    await hapusMenu(String(f.get("id")));
    selesai();
    return { ok: "Dihapus." };
  } catch (e) {
    return gagal(e);
  }
}
