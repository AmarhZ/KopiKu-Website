import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminTop } from "@/components/admin/AdminTop";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { BersihkanPesanan } from "@/components/admin/BersihkanPesanan";
import { PesananKartu } from "@/components/admin/PesananKartu";
import { adminAktif, sudahMasuk } from "@/lib/auth";
import { KAFE } from "@/lib/config";
import { dbAktif } from "@/lib/db";
import { rupiah } from "@/lib/format";
import { daftarPesanan, ringkasanPesanan, type FilterPesanan } from "@/lib/pesanan-store";

export const metadata = { title: "Pesanan" };
export const dynamic = "force-dynamic";

const FILTER: { id: FilterPesanan; label: string }[] = [
  { id: "aktif", label: "Belum selesai" },
  { id: "hari", label: "Hari ini" },
  { id: "semua", label: "Semua (200 terbaru)" },
];
const waktu = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: KAFE.zonaWaktu });

export default async function AdminPesanan({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  if (!adminAktif() || !(await sudahMasuk())) redirect("/admin/login");
  const aktif = dbAktif();
  const q = (await searchParams).f;
  const filter: FilterPesanan = FILTER.some((x) => x.id === q) ? (q as FilterPesanan) : "aktif";
  const [daftar, r] = aktif ? await Promise.all([daftarPesanan(filter), ringkasanPesanan()]) : [[], null];

  return (
    <div className="wrap adm-wrap">
      <AdminTop aktif="pesanan" judul="Pesanan" catatan="Pesanan tercatat saat pelanggan menekan tombol pesan di keranjang. Itu belum berarti pesan WhatsApp-nya terkirim, jadi cocokkan dengan WhatsApp Anda." />
      {aktif && <AutoRefresh detik={30} />}
      {!aktif && (
        <div className="panel adm-warn" role="alert">
          <h3>Database belum tersambung</h3>
          <p>Isi <code>DATABASE_URL</code> agar pesanan bisa dicatat.</p>
        </div>
      )}
      {r && (
        <>
          <div className="adm-stat">
            <div><b>{r.baru}</b><span>pesanan baru menunggu</span></div>
            <div><b>{r.hariIni}</b><span>pesanan tercatat hari ini</span></div>
            <div><b>{rupiah(r.nilaiHariIni)}</b><span>nilai pesanan tercatat hari ini (tidak termasuk batal)</span></div>
          </div>
          {r.terlaris.length > 0 && (
            <section className="panel" style={{ marginBottom: 20 }}>
              <h2 style={{ fontSize: "1.2rem", marginBottom: 8 }}>Terlaris 30 hari terakhir</h2>
              <ol style={{ margin: 0, paddingLeft: 22 }}>
                {r.terlaris.map((t) => <li key={t.nama}>{t.nama}: {t.jumlah} porsi</li>)}
              </ol>
            </section>
          )}
        </>
      )}
      <nav className="adm-filter" aria-label="Saring pesanan">
        {FILTER.map((x) => (
          <Link key={x.id} href={`/admin/pesanan?f=${x.id}`} aria-current={x.id === filter ? "true" : undefined}>{x.label}</Link>
        ))}
      </nav>
      <div className="adm-menus">
        {daftar.length === 0 && aktif && <p className="hint">Tidak ada pesanan untuk tampilan ini.</p>}
        {daftar.map((o) => <PesananKartu key={o.id} o={o} waktu={waktu.format(new Date(o.dibuat))} />)}
      </div>
      {aktif && <BersihkanPesanan />}
    </div>
  );
}
