import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sudahMasuk } from "./auth";
import { dbAktif } from "./db";

/** Dipanggil di awal setiap server action admin: tindakan server dapat dipanggil langsung, jadi sesi harus diperiksa lagi. */
export async function wajibAdmin(): Promise<void> {
  if (!(await sudahMasuk())) redirect("/admin/login");
}

export function wajibDb(): string | null {
  return dbAktif() ? null : "DATABASE_URL belum diisi di server.";
}

export const segarkanSitus = (): void => revalidatePath("/", "layout");
