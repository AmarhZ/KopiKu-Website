"use client";

import { useActionState } from "react";
import { ubahAktif, gantiQris, type HasilBayar } from "@/app/admin/pembayaran/actions";
import { useFormAksi } from "./useFormAksi";

const Pesan = ({ s }: { s: HasilBayar }) => <p className={`adm-msg${s.galat ? " bad" : ""}`} role="status" aria-live="polite">{s.galat ?? s.ok}</p>;

export function QrisForm({ aktif }: { aktif: boolean }) {
  const { state: s, pending, ref, onSubmit } = useFormAksi(gantiQris, {}, true);
  const [sm, aksiMati, jalan] = useActionState<HasilBayar, FormData>(ubahAktif, {});
  return (
    <>
      <section className="panel">
        <h2 style={{ fontSize: "1.2rem", marginBottom: 8 }}>Ganti QRIS</h2>
        <form ref={ref} onSubmit={onSubmit}>
          <div className="adm-fields">
            <label className="wide">Gambar QRIS (PNG, JPG, atau WebP)<input type="file" name="gambar" accept="image/png,image/jpeg,image/webp" /></label>
            <label className="wide">Atau tempel teks kode QRIS<textarea name="kode" rows={3} spellCheck={false} placeholder="000201010211..." /></label>
          </div>
          <p className="hint">Pakai QRIS statis dari penyedia pembayaran Anda (stiker atau kartu merchant). Situs mengisi nominal otomatis, nama merchant dan NMID tidak berubah.</p>
          <div className="adm-act"><button type="submit" className="adm-btn main" disabled={pending}>{pending ? "Membaca..." : "Simpan QRIS"}</button></div>
          <Pesan s={s} />
        </form>
      </section>
      <section className="panel" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: "1.2rem", marginBottom: 8 }}>Aktif atau mati</h2>
        <div className="adm-act">
          {aktif && (
            <form action={aksiMati}><input type="hidden" name="mode" value="mati" /><button type="submit" className="adm-btn" disabled={jalan}>Matikan QRIS</button></form>
          )}
          <form action={aksiMati}><input type="hidden" name="mode" value="bawaan" /><button type="submit" className="adm-btn" disabled={jalan}>Pakai QRIS bawaan</button></form>
        </div>
        <Pesan s={sm} />
      </section>
    </>
  );
}
