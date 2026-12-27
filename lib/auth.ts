import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const COOKIE_ADMIN = "kopiku_admin";
export const MASA_SESI_DETIK = 60 * 60 * 24 * 7;

const sandi = (): string => process.env.ADMIN_PASSWORD ?? "";

/** Admin hanya hidup bila ADMIN_PASSWORD diisi dengan minimal 8 karakter. Tidak ada kata sandi bawaan. */
export const adminAktif = (): boolean => sandi().length >= 8;

const rahasia = (): string => process.env.SESSION_SECRET || sandi();
const tandatangan = (isi: string): string => createHmac("sha256", rahasia()).update(isi).digest("hex");

const sha = (s: string) => createHash("sha256").update(s).digest();

export function sandiBenar(masukan: string): boolean {
  if (!adminAktif()) return false;
  return timingSafeEqual(sha(masukan), sha(sandi()));
}

/** Token sesi berbentuk "<kedaluwarsa>.<tanda tangan>". Mengganti kata sandi otomatis membatalkan semua sesi. */
export function buatToken(): string {
  const exp = Math.floor(Date.now() / 1000) + MASA_SESI_DETIK;
  return `${exp}.${tandatangan(String(exp))}`;
}

export function tokenValid(token: string | undefined): boolean {
  if (!adminAktif() || !token) return false;
  const [exp, tanda] = token.split(".");
  if (!exp || !tanda || !/^\d+$/.test(exp)) return false;
  if (Number(exp) < Date.now() / 1000) return false;
  const benar = Buffer.from(tandatangan(exp));
  const ada = Buffer.from(tanda);
  return ada.length === benar.length && timingSafeEqual(ada, benar);
}

export async function sudahMasuk(): Promise<boolean> {
  return tokenValid((await cookies()).get(COOKIE_ADMIN)?.value);
}

/** Permintaan tulis harus berasal dari halaman kita sendiri. */
export function asalSama(req: Request): boolean {
  const asal = req.headers.get("origin");
  if (!asal) return true; // permintaan non-browser; cookie SameSite=Strict tetap wajib
  try {
    return new URL(asal).host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host"));
  } catch {
    return false;
  }
}
