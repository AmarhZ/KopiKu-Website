"use server";

import { revalidatePath } from "next/cache";
import { wajibAdmin, wajibDb, segarkanSitus } from "@/lib/admin-guard";
import { periksaQris } from "@/lib/qris";
import { bacaQrDariGambar } from "@/lib/qris-gambar";
import { matikanQris, pulihkanQrisBawaan, simpanQris } from "@/lib/qris-store";

export interface HasilBayar {
  ok?: string;
  galat?: string;
}

const selesai = () => {
  segarkanSitus();
  revalidatePath("/admin/pembayaran");
};

const gagal = (e: unknown): HasilBayar => {
  console.error("Aksi pembayaran gagal:", e instanceof Error ? e.message : e);
  return { galat: "Gagal menyimpan ke database." };
};

/** Menyimpan QRIS dari gambar yang diunggah atau dari teks kode yang ditempel. */
export async function gantiQris(_: HasilBayar, f: FormData): Promise<HasilBayar> {
  await wajibAdmin();
  const tolak = wajibDb();
  if (tolak) return { galat: tolak };
  let teks = String(f.get("kode") ?? "").trim();
  const berkas = f.get("gambar");
  if (!teks && berkas instanceof File && berkas.size > 0) {
    if (berkas.size > 4 * 1024 * 1024) return { galat: "Gambar terlalu besar (maksimal 4 MB)." };
    if (!/^image\/(png|jpeg|webp)$/.test(berkas.type)) return { galat: "Unggah gambar PNG, JPG, atau WebP. Untuk berkas PDF, tangkap layar atau ekspor halamannya menjadi gambar." };
    try {
      teks = (await bacaQrDariGambar(Buffer.from(await berkas.arrayBuffer()))) ?? "";
    } catch {
      return { galat: "Gambar tidak dapat dibaca." };
    }
    if (!teks) return { galat: "Kode QR tidak terbaca. Pakai gambar yang jelas, hanya memuat kode QR dengan sedikit bingkai putih." };
  }
  if (!teks) return { galat: "Unggah gambar QRIS atau tempel teks kodenya." };
  const v = periksaQris(teks);
  if (!v.ok) return { galat: v.galat };
  try {
    await simpanQris(v.payload);
    selesai();
    return { ok: `QRIS atas nama ${v.info.merchant} disimpan dan aktif.` };
  } catch (e) {
    return gagal(e);
  }
}

export async function ubahAktif(_: HasilBayar, f: FormData): Promise<HasilBayar> {
  await wajibAdmin();
  const tolak = wajibDb();
  if (tolak) return { galat: tolak };
  try {
    const mode = String(f.get("mode"));
    if (mode === "mati") await matikanQris();
    else if (mode === "bawaan") await pulihkanQrisBawaan();
    else return { galat: "Perintah tidak dikenal." };
    selesai();
    return { ok: mode === "mati" ? "QRIS dimatikan. Pelanggan hanya melihat bayar di kafe." : "Kembali memakai QRIS bawaan." };
  } catch (e) {
    return gagal(e);
  }
}
