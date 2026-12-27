"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminAktif, buatToken, COOKIE_ADMIN, MASA_SESI_DETIK, sandiBenar } from "@/lib/auth";

export interface StatusMasuk {
  galat?: string;
}

// Pembatas percobaan sederhana per alamat IP. Disimpan di memori, jadi hanya penahan awal di server tanpa-status.
const gagal = new Map<string, { n: number; sampai: number }>();
const BATAS = 5;
const JEDA_MS = 10 * 60 * 1000;

export async function masuk(_: StatusMasuk, form: FormData): Promise<StatusMasuk> {
  if (!adminAktif()) return { galat: "ADMIN_PASSWORD belum diisi di server." };
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "lokal").split(",")[0].trim();
  const catat = gagal.get(ip);
  if (catat && catat.sampai > Date.now() && catat.n >= BATAS) {
    return { galat: "Terlalu banyak percobaan. Coba lagi dalam 10 menit." };
  }
  const isi = String(form.get("sandi") ?? "");
  if (!sandiBenar(isi)) {
    const n = catat && catat.sampai > Date.now() ? catat.n + 1 : 1;
    gagal.set(ip, { n, sampai: Date.now() + JEDA_MS });
    await new Promise((r) => setTimeout(r, 700));
    return { galat: "Kata sandi salah." };
  }
  gagal.delete(ip);
  (await cookies()).set(COOKIE_ADMIN, buatToken(), {
    httpOnly: true,
    sameSite: "strict",
    secure: h.get("x-forwarded-proto") === "https",
    path: "/",
    maxAge: MASA_SESI_DETIK,
  });
  redirect("/admin");
}

export async function keluar(): Promise<void> {
  (await cookies()).delete(COOKIE_ADMIN);
  redirect("/admin/login");
}
