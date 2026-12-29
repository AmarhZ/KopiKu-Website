"use client";

import { useState, type FormEvent } from "react";

export function UlasanForm() {
  const [kerja, setKerja] = useState(false);
  const [galat, setGalat] = useState("");
  const [selesai, setSelesai] = useState<null | { terverifikasi: boolean }>(null);

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setKerja(true);
    setGalat("");
    try {
      const r = await fetch("/api/ulasan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: f.get("nama"),
          rating: Number(f.get("rating")),
          teks: f.get("teks"),
          kodePesanan: f.get("kodePesanan"),
          website: f.get("website"),
          setuju: f.get("setuju") === "on",
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.galat ?? "Ulasan tidak dapat dikirim.");
      setSelesai({ terverifikasi: !!j.terverifikasi });
    } catch (err) {
      setGalat(err instanceof Error ? err.message : "Ulasan tidak dapat dikirim.");
    } finally {
      setKerja(false);
    }
  }

  if (selesai) {
    return (
      <p className="ul-ok" role="status">
        Terima kasih! Ulasan Anda sudah masuk dan akan tampil setelah diperiksa pemilik.
        {selesai.terverifikasi && " Ulasan ini akan ditandai pelanggan terverifikasi."}
      </p>
    );
  }

  return (
    <form className="ul-form" onSubmit={kirim}>
      <label htmlFor="u-nama">Nama (tampil di ulasan)</label>
      <input id="u-nama" name="nama" type="text" required minLength={2} maxLength={40} autoComplete="given-name" />
      <fieldset className="ul-rate">
        <legend>Penilaian</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n}>
            <input type="radio" name="rating" value={n} required />
            <span aria-label={`${n} bintang`}>{n} ★</span>
          </label>
        ))}
      </fieldset>
      <label htmlFor="u-teks">Ulasan Anda</label>
      <textarea id="u-teks" name="teks" required minLength={20} maxLength={600} rows={5} placeholder="Ceritakan pengalaman Anda: minuman, makanan, atau suasananya." />
      <label htmlFor="u-kode">Kode pesanan (boleh dikosongkan)</label>
      <input id="u-kode" name="kodePesanan" type="text" maxLength={12} placeholder="Contoh: KK-0042" />
      <p className="hint">Kode ada di pesan WhatsApp pesanan Anda. Bila pesanan itu sudah ditandai selesai oleh kafe, ulasan diberi tanda pelanggan terverifikasi.</p>
      <div className="ul-hp" aria-hidden="true">
        <label htmlFor="u-web">Jangan diisi</label>
        <input id="u-web" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <label className="ul-cb">
        <input type="checkbox" name="setuju" required />
        <span>Saya setuju ulasan dan nama saya ditampilkan di situs ini.</span>
      </label>
      {galat && <p className="cerr" role="alert">{galat}</p>}
      <button className="btn" type="submit" disabled={kerja} style={{ marginTop: 18, border: 0, cursor: "pointer", font: "inherit", fontWeight: 700 }}>
        {kerja ? "Mengirim..." : "Kirim ulasan"}
      </button>
    </form>
  );
}
