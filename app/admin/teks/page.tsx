import { redirect } from "next/navigation";
import { AdminTop } from "@/components/admin/AdminTop";
import { TeksForm } from "@/components/admin/TeksForm";
import { adminAktif, sudahMasuk } from "@/lib/auth";
import { DEFAULT_TEKS } from "@/lib/config";
import { dbAktif } from "@/lib/db";
import { getPengaturan } from "@/lib/pengaturan-store";

export const metadata = { title: "Teks situs" };
export const dynamic = "force-dynamic";

export default async function AdminTeks() {
  if (!adminAktif() || !(await sudahMasuk())) redirect("/admin/login");
  const { mentah } = await getPengaturan();
  return (
    <div className="wrap adm-wrap">
      <AdminTop aktif="teks" judul="Teks situs" catatan="Nomor WhatsApp, jam buka, alamat, banner promo, dan teks beranda." />
      {!dbAktif() && (
        <div className="panel adm-warn" role="alert">
          <h3>Database belum tersambung</h3>
          <p>Isi <code>DATABASE_URL</code> agar perubahan bisa disimpan.</p>
        </div>
      )}
      <TeksForm nilai={mentah} bawaan={DEFAULT_TEKS} />
    </div>
  );
}
