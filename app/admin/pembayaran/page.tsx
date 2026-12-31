import { redirect } from "next/navigation";
import { AdminTop } from "@/components/admin/AdminTop";
import { QrisForm } from "@/components/admin/QrisForm";
import { adminAktif, sudahMasuk } from "@/lib/auth";
import { dbAktif } from "@/lib/db";
import { getQris, gambarQrisStatis } from "@/lib/qris-store";

export const metadata = { title: "Pembayaran" };
export const dynamic = "force-dynamic";

export default async function AdminPembayaran() {
  if (!adminAktif() || !(await sudahMasuk())) redirect("/admin/login");
  const q = await getQris();
  const svg = q ? await gambarQrisStatis(q.payload) : null;
  return (
    <div className="wrap adm-wrap">
      <AdminTop aktif="bayar" judul="Pembayaran" catatan="Pembayaran QRIS di keranjang. Situs tidak bisa memastikan pembayaran masuk, jadi cek mutasi rekening atau aplikasi merchant sebelum menandai pesanan lunas." />
      {!dbAktif() && (
        <div className="panel adm-warn" role="alert">
          <h3>Database belum tersambung</h3>
          <p>QRIS bawaan tetap berfungsi, tetapi pesanan tidak bisa dicatat tanpa <code>DATABASE_URL</code>, sehingga pelanggan tidak bisa memilih QRIS.</p>
        </div>
      )}
      <section className="panel" style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: "1.2rem", marginBottom: 8 }}>Status: {q ? "aktif" : "mati"}</h2>
        {q ? (
          <div className="adm-qris">
            <div className="qris-img small" dangerouslySetInnerHTML={{ __html: svg ?? "" }} />
            <dl>
              <dt>Nama merchant</dt><dd>{q.info.merchant}</dd>
              <dt>NMID</dt><dd>{q.info.nmid || "-"}</dd>
              <dt>Kota</dt><dd>{q.info.kota || "-"}</dd>
              <dt>Sumber</dt><dd>{q.bawaan ? "QRIS bawaan (dari berkas QRIS yang Anda berikan)" : "Diunggah dari admin"}</dd>
            </dl>
          </div>
        ) : (
          <p className="hint">Pelanggan tidak melihat pilihan QRIS.</p>
        )}
        <p className="hint">Pelanggan melihat nama merchant di aplikasi bank mereka. Bila ingin tampil sebagai KopiKu, minta penyedia QRIS Anda mengubah nama merchant, lalu unggah QRIS barunya di sini.</p>
      </section>
      <QrisForm aktif={!!q} />
    </div>
  );
}
