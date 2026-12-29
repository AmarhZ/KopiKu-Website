import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminTop } from "@/components/admin/AdminTop";
import { UlasanKartu, UlasanManual } from "@/components/admin/UlasanKartu";
import { adminAktif, sudahMasuk } from "@/lib/auth";
import { KAFE } from "@/lib/config";
import { dbAktif } from "@/lib/db";
import type { StatusUlasan } from "@/lib/ulasan";
import { semuaUlasan } from "@/lib/ulasan-store";

export const metadata = { title: "Ulasan" };
export const dynamic = "force-dynamic";

const TAB: { id: StatusUlasan; label: string }[] = [
  { id: "menunggu", label: "Menunggu" },
  { id: "tampil", label: "Tampil" },
  { id: "disembunyikan", label: "Disembunyikan" },
];
const waktu = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: KAFE.zonaWaktu });

export default async function AdminUlasan({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  if (!adminAktif() || !(await sudahMasuk())) redirect("/admin/login");
  const aktif = dbAktif();
  const q = (await searchParams).s;
  const status: StatusUlasan = TAB.some((t) => t.id === q) ? (q as StatusUlasan) : "menunggu";
  const daftar = aktif ? await semuaUlasan(status) : [];
  return (
    <div className="wrap adm-wrap">
      <AdminTop aktif="ulasan" judul="Ulasan" catatan="Ulasan dari pengunjung baru tampil setelah Anda setujui. Sembunyikan hanya untuk spam atau kata-kata kasar, bukan karena ulasannya kurang bagus." />
      {!aktif && (
        <div className="panel adm-warn" role="alert">
          <h3>Database belum tersambung</h3>
          <p>Isi <code>DATABASE_URL</code> agar ulasan bisa disimpan.</p>
        </div>
      )}
      <UlasanManual />
      <nav className="adm-filter" aria-label="Saring ulasan">
        {TAB.map((t) => <Link key={t.id} href={`/admin/ulasan?s=${t.id}`} aria-current={t.id === status ? "true" : undefined}>{t.label}</Link>)}
      </nav>
      <div className="adm-menus">
        {daftar.length === 0 && aktif && <p className="hint">Tidak ada ulasan di bagian ini.</p>}
        {daftar.map((u) => <UlasanKartu key={u.id} u={u} waktu={waktu.format(new Date(u.dibuat))} />)}
      </div>
    </div>
  );
}
