import type { Metadata } from "next";
import { Bintang, KartuUlasan } from "@/components/Ulasan";
import { UlasanForm } from "@/components/UlasanForm";
import { dbAktif } from "@/lib/db";
import { ulasanTampil } from "@/lib/ulasan-store";

export const metadata: Metadata = {
  title: "Ulasan pelanggan",
  description: "Ulasan dari pelanggan KopiKu, dikirim lewat situs ini dan ditampilkan setelah diperiksa pemilik.",
  alternates: { canonical: "/ulasan" },
};
export const revalidate = 60;

export default async function HalamanUlasan() {
  const { ulasan, jumlah, rata } = await ulasanTampil();
  return (
    <div className="wrap center end">
      <h1>Ulasan pelanggan</h1>
      <p className="lead">Ulasan dikirim pelanggan lewat situs ini dan ditampilkan setelah diperiksa pemilik untuk menyingkirkan spam.</p>
      {jumlah > 0 && rata !== null && (
        <div className="ul-sum">
          <b>{rata.toFixed(1).replace(".", ",")}</b>
          <Bintang n={rata} />
          <span>dari {jumlah} ulasan</span>
        </div>
      )}
      {ulasan.length > 0 ? (
        <div className="ul-wrap">
          {ulasan.map((u) => <KartuUlasan key={u.id} u={u} />)}
        </div>
      ) : (
        <p>Belum ada ulasan yang tampil. Jadilah yang pertama menulis.</p>
      )}
      <h2 style={{ margin: "56px 0 8px" }}>Tulis ulasan</h2>
      <div style={{ maxWidth: 640 }}>
        {dbAktif() ? <UlasanForm /> : <p>Pengiriman ulasan belum aktif saat ini.</p>}
      </div>
    </div>
  );
}
