import type { Metadata } from "next";
import { MenuExplorer } from "@/components/MenuExplorer";

export const metadata: Metadata = { title: "Menu & harga" };

export default function MenuHarga() {
  return (
    <div className="wrap center end">
      <h1>Menu &amp; harga</h1>
      <p className="lead">Pilih tampilan bergambar lengkap dengan penjelasan, atau daftar harga ringkas.</p>
      <MenuExplorer />
    </div>
  );
}
