import { redirect } from "next/navigation";
import { AdminTop } from "@/components/admin/AdminTop";
import { MenuBaru, MenuRow } from "@/components/admin/MenuForm";
import { adminAktif, sudahMasuk } from "@/lib/auth";
import { dbAktif } from "@/lib/db";
import { getMenu } from "@/lib/menu-store";

export const metadata = { title: "Menu & stok" };
export const dynamic = "force-dynamic";

export default async function AdminMenu() {
  if (!adminAktif() || !(await sudahMasuk())) redirect("/admin/login");
  const menu = await getMenu();
  return (
    <div className="wrap adm-wrap">
      <AdminTop aktif="menu" judul="Menu & stok" catatan={`${menu.length} menu. Tombol "Tandai habis" langsung berlaku di situs. Perubahan lain tampil dalam beberapa detik.`} />
      {!dbAktif() && (
        <div className="panel adm-warn" role="alert">
          <h3>Database belum tersambung</h3>
          <p>Isi <code>DATABASE_URL</code> agar perubahan menu bisa disimpan.</p>
        </div>
      )}
      <MenuBaru />
      <div className="adm-menus">
        {menu.map((m, i) => <MenuRow key={m.id} m={m} pertama={i === 0} terakhir={i === menu.length - 1} />)}
      </div>
    </div>
  );
}
