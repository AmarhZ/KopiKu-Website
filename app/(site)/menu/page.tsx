import type { Metadata } from "next";
import { MenuExplorer } from "@/components/MenuExplorer";
import { petaFoto } from "@/lib/foto-store";
import { getMenu } from "@/lib/menu-store";

export const metadata: Metadata = {
  title: "Menu & harga",
  description: "Daftar menu dan harga KopiKu: kopi, minuman non-kopi, dan makanan dari dapur sendiri. Pesan lewat WhatsApp.",
  alternates: { canonical: "/menu" },
};
export const revalidate = 60;

export default async function MenuHarga() {
  return (
    <div className="wrap center end">
      <h1>Menu &amp; harga</h1>
      <p className="lead">Pilih tampilan bergambar lengkap dengan penjelasan, atau daftar harga ringkas.</p>
      <MenuExplorer menu={await getMenu()} fotos={await petaFoto()} />
    </div>
  );
}
