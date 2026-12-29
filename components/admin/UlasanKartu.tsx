"use client";

import { useActionState, useState } from "react";
import { useFormAksi } from "./useFormAksi";
import { balas, hapus, tambahManual, ubahStatus, type HasilUlasan } from "@/app/admin/ulasan/actions";
import { SUMBER_MANUAL, type Ulasan } from "@/lib/ulasan";

export function UlasanKartu({ u, waktu }: { u: Ulasan; waktu: string }) {
  const [s, aksi, jalan] = useActionState<HasilUlasan, FormData>(ubahStatus, {});
  const [sb, aksiBalas, jalanBalas] = useActionState<HasilUlasan, FormData>(balas, {});
  const [sh, aksiHapus, jalanHapus] = useActionState<HasilUlasan, FormData>(hapus, {});
  const [yakin, setYakin] = useState(false);
  const tombol = (status: string, label: string, gaya = "") => (
    <form action={aksi}>
      <input type="hidden" name="id" value={u.id} />
      <input type="hidden" name="status" value={status} />
      <button type="submit" className={`adm-btn ${gaya}`} disabled={jalan}>{label}</button>
    </form>
  );
  return (
    <article className="adm-order adm-rev" data-ulasan={u.id}>
      <h3>
        {u.nama}
        {u.rating !== null && <span className="stars" aria-label={`${u.rating} dari 5`}>{"★".repeat(u.rating)}{"☆".repeat(5 - u.rating)}</span>}
        {u.terverifikasi && <span className="ul-badge">Terverifikasi</span>}
        <small className="hint" style={{ margin: 0 }}>{waktu} · {u.sumber}</small>
      </h3>
      <p style={{ overflowWrap: "anywhere" }}>{u.teks}</p>
      <div className="adm-act">
        {u.status !== "tampil" && tombol("tampil", u.status === "menunggu" ? "Setujui dan tampilkan" : "Tampilkan lagi", "main")}
        {u.status !== "disembunyikan" && tombol("disembunyikan", "Sembunyikan")}
      </div>
      {s.galat && <p className="adm-msg bad" role="alert">{s.galat}</p>}
      <details>
        <summary>Balasan pemilik</summary>
        <form action={aksiBalas}>
          <input type="hidden" name="id" value={u.id} />
          <textarea name="balasan" rows={3} maxLength={400} defaultValue={u.balasan ?? ""} placeholder="Terima kasih sudah mampir!" />
          <div className="adm-act"><button type="submit" className="adm-btn" disabled={jalanBalas}>Simpan balasan</button></div>
          <p className={`adm-msg${sb.galat ? " bad" : ""}`} role="status" aria-live="polite">{sb.galat ?? sb.ok}</p>
        </form>
      </details>
      <form action={aksiHapus} className="adm-del">
        <input type="hidden" name="id" value={u.id} />
        {!yakin ? (
          <button type="button" className="adm-btn" onClick={() => setYakin(true)}>Hapus permanen</button>
        ) : (
          <>
            <span>Ulasan dihapus selamanya.</span>
            <button type="submit" className="adm-btn danger" disabled={jalanHapus}>Ya, hapus</button>
            <button type="button" className="adm-btn" onClick={() => setYakin(false)}>Batal</button>
          </>
        )}
        {sh.galat && <span className="adm-msg bad">{sh.galat}</span>}
      </form>
    </article>
  );
}

export function UlasanManual() {
  const { state: s, pending: jalan, ref, onSubmit } = useFormAksi(tambahManual, {}, true);
  return (
    <details className="adm-menu adm-new" id="manual">
      <summary>+ Tambah ulasan dari tempat lain</summary>
      <form ref={ref} onSubmit={onSubmit}>
        <p className="hint">Untuk ulasan asli yang diterima di Google, Instagram, WhatsApp, atau langsung di kafe, dan pelanggannya mengizinkan ulasan itu dipasang. Jangan menulis atau mengubah ulasan sendiri: ulasan yang dibuat-buat melanggar aturan platform dan hukum perlindungan konsumen.</p>
        <div className="adm-fields">
          <label>Nama pelanggan<input name="nama" required minLength={2} maxLength={40} /></label>
          <label>Sumber
            <select name="sumber" defaultValue="Google">{SUMBER_MANUAL.map((x) => <option key={x}>{x}</option>)}</select>
          </label>
          <label>Bintang (boleh kosong)
            <select name="rating" defaultValue=""><option value="">Tanpa bintang</option>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}</select>
          </label>
          <label className="wide">Isi ulasan persis seperti aslinya<textarea name="teks" rows={3} required minLength={10} maxLength={600} /></label>
          <label className="cb wide"><input type="checkbox" name="izin" /> Ulasan ini asli dan pelanggannya mengizinkan dipasang di situs.</label>
        </div>
        <div className="adm-act"><button type="submit" className="adm-btn main" disabled={jalan}>{jalan ? "Menambah..." : "Tambah ulasan"}</button></div>
        <p className={`adm-msg${s.galat ? " bad" : ""}`} role="status" aria-live="polite">{s.galat ?? s.ok}</p>
      </form>
    </details>
  );
}
