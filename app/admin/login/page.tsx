import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { adminAktif, sudahMasuk } from "@/lib/auth";

export const metadata = { title: "Masuk" };
export const dynamic = "force-dynamic";

export default async function Masuk() {
  if (await sudahMasuk()) redirect("/admin");
  return (
    <div className="adm-login panel">
      <h1>Admin KopiKu</h1>
      {adminAktif() ? (
        <LoginForm />
      ) : (
        <>
          <p>Halaman admin belum aktif. Isi variabel lingkungan <code>ADMIN_PASSWORD</code> (minimal 8 karakter) di server, lalu muat ulang halaman ini.</p>
          <p className="hint">Tidak ada kata sandi bawaan, supaya admin tidak terbuka tanpa sengaja.</p>
        </>
      )}
    </div>
  );
}
