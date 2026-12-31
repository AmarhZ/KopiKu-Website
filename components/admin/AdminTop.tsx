import Link from "next/link";
import { keluar } from "@/app/admin/actions";
import { dbAktif } from "@/lib/db";
import { hitungPesananBaru } from "@/lib/pesanan-store";
import { hitungUlasanMenunggu } from "@/lib/ulasan-store";

type Tab = "foto" | "menu" | "teks" | "pesanan" | "ulasan" | "bayar";

const TAB: { href: string; id: Tab; label: string }[] = [
  { href: "/admin/pesanan", id: "pesanan", label: "Pesanan" },
  { href: "/admin/ulasan", id: "ulasan", label: "Ulasan" },
  { href: "/admin/menu", id: "menu", label: "Menu & stok" },
  { href: "/admin/pembayaran", id: "bayar", label: "Pembayaran" },
  { href: "/admin", id: "foto", label: "Foto" },
  { href: "/admin/teks", id: "teks", label: "Teks situs" },
];

async function hitung(): Promise<Partial<Record<Tab, number>>> {
  if (!dbAktif()) return {};
  try {
    const [pesanan, ulasan] = await Promise.all([hitungPesananBaru(), hitungUlasanMenunggu()]);
    return { pesanan, ulasan };
  } catch {
    return {};
  }
}

export async function AdminTop({ aktif, judul, catatan }: { aktif: Tab; judul: string; catatan?: string }) {
  const n = await hitung();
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
          <Link key={t.id} href={t.href} aria-current={t.id === aktif ? "page" : undefined}>
            {t.label}
            {!!n[t.id] && <span className="n" aria-label={`${n[t.id]} perlu ditangani`}>{n[t.id]}</span>}
          </Link>
        ))}
      </nav>
    </>
  );
}
