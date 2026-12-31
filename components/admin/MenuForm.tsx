"use client";

import { useActionState, useState } from "react";
import { useFormAksi } from "./useFormAksi";
import { geser, hapus, simpanMenu, tambahBaru, ubahStok, type Hasil } from "@/app/admin/menu/actions";
import type { MenuItem } from "@/lib/menu";
import { tulisOpsi } from "@/lib/opsi";

function Kolom({ m }: { m?: MenuItem }) {
  return (
    <div className="adm-fields">
      <label>Nama<input name="nama" defaultValue={m?.nama} required maxLength={60} /></label>
      <label>Harga (Rp)<input name="harga" inputMode="numeric" defaultValue={m?.harga} required pattern="[0-9.\s]+" /></label>
      <label>Kategori
        <select name="kategori" defaultValue={m?.kategori ?? "minuman"}>
          <option value="minuman">Minuman</option>
          <option value="makanan">Makanan</option>
        </select>
      </label>
      <label>Suhu (minuman)
        <select name="suhu" defaultValue={m?.suhu ?? "-"}>
          <option value="-">Tidak berlaku</option>
          <option value="panas">Panas</option>
          <option value="dingin">Dingin</option>
          <option value="keduanya">Panas atau dingin</option>
        </select>
      </label>
      <label className="wide">Penjelasan<textarea name="deskripsi" defaultValue={m?.deskripsi} maxLength={300} rows={2} /></label>
      <label>Catatan singkat<input name="catatan" defaultValue={m?.catatan} maxLength={80} placeholder="Misalnya: Panas atau dingin" /></label>
      <label>Label (pisahkan koma)<input name="label" defaultValue={m?.label?.join(", ")} placeholder="Baru, Terlaris" /></label>
      <label className="wide">Varian dan tambahan (opsional)
        <textarea name="opsi" defaultValue={tulisOpsi(m?.opsi)} rows={4} spellCheck={false} placeholder={"Ukuran | wajib | 1 : Reguler, Besar +6000\nTambahan | opsional | 3 : Shot espresso +8000, Susu oat +8000"} />
        <small className="hint">Satu kelompok per baris: <code>Nama | wajib atau opsional | jumlah maksimal dipilih : Pilihan, Pilihan +tambahan harga</code>. Kosongkan bila menu tidak punya pilihan.</small>
      </label>
      <fieldset className="wide">
        <legend>Sifat menu</legend>
        <label className="cb"><input type="checkbox" name="susu" defaultChecked={m?.susu} /> Mengandung susu</label>
        <label className="cb"><input type="checkbox" name="vegetarian" defaultChecked={m?.vegetarian ?? true} /> Vegetarian</label>
        <label className="cb"><input type="checkbox" name="manis" defaultChecked={m?.manis} /> Manis</label>
        <label className="cb"><input type="checkbox" name="pedas" defaultChecked={m?.pedas} /> Pedas</label>
        <label className="cb"><input type="checkbox" name="favorit" defaultChecked={m?.favorit} /> Tampil di Menu favorit beranda (maksimal 6 pertama)</label>
      </fieldset>
    </div>
  );
}

function Pesan({ s }: { s: Hasil }) {
  return <p className={`adm-msg${s.galat ? " bad" : ""}`} role="status" aria-live="polite">{s.galat ?? s.ok}</p>;
}

export function MenuRow({ m, pertama, terakhir }: { m: MenuItem; pertama: boolean; terakhir: boolean }) {
  const { state: s, pending: jalan, ref: refSimpan, onSubmit: kirimSimpan } = useFormAksi(simpanMenu, {});
  const [st, aksiStok, jalanStok] = useActionState<Hasil, FormData>(ubahStok, {});
  const [, aksiGeser, jalanGeser] = useActionState<Hasil, FormData>(geser, {});
  const [sh, aksiHapus, jalanHapus] = useActionState<Hasil, FormData>(hapus, {});
  const [yakin, setYakin] = useState(false);

  return (
    <article className={`adm-menu${m.habis ? " habis" : ""}`} data-menu={m.id}>
      <div className="adm-menuhead">
        <div>
          <h3>{m.nama}</h3>
          <p className="hint">{m.kategori} · Rp {m.harga.toLocaleString("id-ID")}{m.habis ? " · HABIS" : ""}</p>
        </div>
        <div className="adm-quick">
          <form action={aksiStok}>
            <input type="hidden" name="id" value={m.id} />
            <input type="hidden" name="habis" value={m.habis ? "0" : "1"} />
            <button type="submit" className={`adm-btn${m.habis ? " main" : ""}`} disabled={jalanStok}>{m.habis ? "Tersedia lagi" : "Tandai habis"}</button>
          </form>
          <form action={aksiGeser}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="arah" value="naik" />
            <button type="submit" className="adm-btn" disabled={pertama || jalanGeser} aria-label={`Naikkan ${m.nama}`}>↑</button></form>
          <form action={aksiGeser}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="arah" value="turun" />
            <button type="submit" className="adm-btn" disabled={terakhir || jalanGeser} aria-label={`Turunkan ${m.nama}`}>↓</button></form>
        </div>
      </div>
      <Pesan s={st} />
      <details>
        <summary>Ubah detail</summary>
        <form ref={refSimpan} onSubmit={kirimSimpan}>
          <input type="hidden" name="id" value={m.id} />
          <Kolom m={m} />
          <div className="adm-act">
            <button type="submit" className="adm-btn main" disabled={jalan}>{jalan ? "Menyimpan..." : "Simpan"}</button>
          </div>
          <Pesan s={s} />
        </form>
        <form action={aksiHapus} className="adm-del">
          <input type="hidden" name="id" value={m.id} />
          {!yakin ? (
            <button type="button" className="adm-btn" onClick={() => setYakin(true)}>Hapus menu ini</button>
          ) : (
            <>
              <span>Menu dan fotonya akan dihapus permanen.</span>
              <button type="submit" className="adm-btn danger" disabled={jalanHapus}>Ya, hapus</button>
              <button type="button" className="adm-btn" onClick={() => setYakin(false)}>Batal</button>
            </>
          )}
          <Pesan s={sh} />
        </form>
      </details>
    </article>
  );
}

export function MenuBaru() {
  const { state: s, pending: jalan, ref, onSubmit } = useFormAksi(tambahBaru, {}, true);
  return (
    <details className="adm-menu adm-new" id="baru">
      <summary>+ Tambah menu baru</summary>
      <form ref={ref} onSubmit={onSubmit}>
        <Kolom />
        <p className="hint">Menu baru memakai gambar bawaan sederhana sampai Anda mengunggah fotonya di tab Foto.</p>
        <div className="adm-act">
          <button type="submit" className="adm-btn main" disabled={jalan}>{jalan ? "Menambah..." : "Tambah menu"}</button>
        </div>
        <Pesan s={s} />
      </form>
    </details>
  );
}
