"use server";

import { revalidatePath } from "next/cache";
import { wajibAdmin, wajibDb } from "@/lib/admin-guard";
import { hapusPesananLama, ubahLunas, ubahStatusPesanan } from "@/lib/pesanan-store";

export interface HasilPesanan {
  ok?: string;
  galat?: string;
}

export async function setStatus(_: HasilPesanan, f: FormData): Promise<HasilPesanan> {
  await wajibAdmin();
  const tolak = wajibDb();
  if (tolak) return { galat: tolak };
  try {
    const ada = await ubahStatusPesanan(Number(f.get("id")), String(f.get("status")));
    if (!ada) return { galat: "Pesanan tidak ditemukan." };
    revalidatePath("/admin/pesanan");
    return {};
  } catch (e) {
    console.error("Gagal mengubah status pesanan:", e instanceof Error ? e.message : e);
    return { galat: "Gagal menyimpan." };
  }
}

export async function bersihkan(_: HasilPesanan): Promise<HasilPesanan> {
  await wajibAdmin();
  const tolak = wajibDb();
  if (tolak) return { galat: tolak };
  try {
    const n = await hapusPesananLama(90);
    revalidatePath("/admin/pesanan");
    return { ok: n === 0 ? "Tidak ada pesanan selesai atau batal yang lebih dari 90 hari." : `${n} pesanan lama dihapus.` };
  } catch (e) {
    console.error("Gagal membersihkan pesanan:", e instanceof Error ? e.message : e);
    return { galat: "Gagal menghapus." };
  }
}

export async function setLunas(_: HasilPesanan, f: FormData): Promise<HasilPesanan> {
  await wajibAdmin();
  const tolak = wajibDb();
  if (tolak) return { galat: tolak };
  try {
    const ada = await ubahLunas(Number(f.get("id")), f.get("lunas") === "1");
    if (!ada) return { galat: "Pesanan QRIS tidak ditemukan." };
    revalidatePath("/admin/pesanan");
    return {};
  } catch (e) {
    console.error("Gagal mengubah status bayar:", e instanceof Error ? e.message : e);
    return { galat: "Gagal menyimpan." };
  }
}
