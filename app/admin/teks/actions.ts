"use server";

import { wajibAdmin, wajibDb, segarkanSitus } from "@/lib/admin-guard";
import { validasiTeks } from "@/lib/pengaturan";
import { simpanPengaturan } from "@/lib/pengaturan-store";
import { revalidatePath } from "next/cache";

export interface HasilTeks {
  ok?: string;
  galat?: string;
}

export async function simpanTeks(_: HasilTeks, f: FormData): Promise<HasilTeks> {
  await wajibAdmin();
  const tolakDb = wajibDb();
  if (tolakDb) return { galat: tolakDb };
  const v = validasiTeks(f);
  if ("galat" in v) return v;
  try {
    await simpanPengaturan(v.nilai);
    segarkanSitus();
    revalidatePath("/admin/teks");
    return { ok: "Tersimpan. Situs diperbarui dalam beberapa detik." };
  } catch (e) {
    console.error("Gagal menyimpan pengaturan:", e instanceof Error ? e.message : e);
    return { galat: "Gagal menyimpan ke database." };
  }
}
