"use server";

import { revalidatePath } from "next/cache";
import { wajibAdmin, wajibDb, segarkanSitus } from "@/lib/admin-guard";
import { SUMBER_MANUAL } from "@/lib/ulasan";
import { hapusUlasan, setBalasan, setStatusUlasan, tambahUlasanManual } from "@/lib/ulasan-store";

export interface HasilUlasan {
  ok?: string;
  galat?: string;
}

const selesai = () => {
  segarkanSitus();
  revalidatePath("/admin/ulasan");
};
const gagal = (e: unknown): HasilUlasan => {
  console.error("Aksi ulasan gagal:", e instanceof Error ? e.message : e);
  return { galat: "Gagal menyimpan ke database." };
};

export async function ubahStatus(_: HasilUlasan, f: FormData): Promise<HasilUlasan> {
  await wajibAdmin();
  const tolak = wajibDb();
  if (tolak) return { galat: tolak };
  const status = String(f.get("status"));
  if (status !== "tampil" && status !== "disembunyikan" && status !== "menunggu") return { galat: "Status tidak valid." };
  try {
    await setStatusUlasan(Number(f.get("id")), status);
    selesai();
    return {};
  } catch (e) {
    return gagal(e);
  }
}

export async function hapus(_: HasilUlasan, f: FormData): Promise<HasilUlasan> {
  await wajibAdmin();
  const tolak = wajibDb();
  if (tolak) return { galat: tolak };
  try {
    await hapusUlasan(Number(f.get("id")));
    selesai();
    return {};
  } catch (e) {
    return gagal(e);
  }
}

export async function balas(_: HasilUlasan, f: FormData): Promise<HasilUlasan> {
  await wajibAdmin();
  const tolak = wajibDb();
  if (tolak) return { galat: tolak };
  const teks = String(f.get("balasan") ?? "").trim();
  if (teks.length > 400) return { galat: "Balasan maksimal 400 karakter." };
  try {
    await setBalasan(Number(f.get("id")), teks);
    selesai();
    return { ok: teks ? "Balasan tersimpan." : "Balasan dihapus." };
  } catch (e) {
    return gagal(e);
  }
}

export async function tambahManual(_: HasilUlasan, f: FormData): Promise<HasilUlasan> {
  await wajibAdmin();
  const tolak = wajibDb();
  if (tolak) return { galat: tolak };
  const nama = String(f.get("nama") ?? "").trim();
  const teks = String(f.get("teks") ?? "").trim();
  const sumber = String(f.get("sumber") ?? "");
  const ratingTeks = String(f.get("rating") ?? "");
  const rating = ratingTeks === "" ? null : Number(ratingTeks);
  if (nama.length < 2 || nama.length > 40) return { galat: "Nama 2 sampai 40 karakter." };
  if (teks.length < 10 || teks.length > 600) return { galat: "Ulasan 10 sampai 600 karakter." };
  if (!(SUMBER_MANUAL as readonly string[]).includes(sumber)) return { galat: "Pilih sumber ulasan." };
  if (rating !== null && (!Number.isInteger(rating) || rating < 1 || rating > 5)) return { galat: "Bintang harus 1 sampai 5." };
  if (f.get("izin") !== "on") return { galat: "Centang pernyataan bahwa ulasan ini asli dan pelanggan mengizinkannya." };
  try {
    await tambahUlasanManual({ nama, rating, teks, sumber });
    selesai();
    return { ok: "Ulasan ditambahkan dan langsung tampil." };
  } catch (e) {
    return gagal(e);
  }
}
