import Link from "next/link";
import { keluar } from "@/app/admin/actions";

const TAB = [
  { href: "/admin", id: "foto", label: "Foto" },
  { href: "/admin/menu", id: "menu", label: "Menu & stok" },
  { href: "/admin/teks", id: "teks", label: "Teks situs" },
];

export function AdminTop({ aktif, judul, catatan }: { aktif: "foto" | "menu" | "teks"; judul: string; catatan?: string }) {
  return (
    <>
      <header className="adm-top">
        <div>
          <h1>{judul}</h1>
          {catatan && <p className="hint">{catatan}</p>}
        </div>
        <div className="adm-nav">
          <Link href="/" target="_blank">Lihat situs</Link>
          <form action={keluar}><button className="adm-btn" type="submit">Keluar</button></form>
        </div>
      </header>
      <nav className="adm-tabs" aria-label="Bagian admin">
        {TAB.map((t) => (
          <Link key={t.id} href={t.href} aria-current={t.id === aktif ? "page" : undefined}>{t.label}</Link>
        ))}
      </nav>
    </>
  );
}
