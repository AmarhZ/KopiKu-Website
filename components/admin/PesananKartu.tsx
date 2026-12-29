"use client";

import { useActionState } from "react";
import { setStatus, type HasilPesanan } from "@/app/admin/pesanan/actions";
import { rupiah } from "@/lib/format";
import { LABEL_STATUS, LANGKAH, type Pesanan } from "@/lib/pesanan";

export function PesananKartu({ o, waktu }: { o: Pesanan; waktu: string }) {
  const [s, aksi, jalan] = useActionState<HasilPesanan, FormData>(setStatus, {});
  const langkah = LANGKAH[o.status];
  const tombol = (status: string, label: string, gaya = "") => (
    <form action={aksi}>
      <input type="hidden" name="id" value={o.id} />
      <input type="hidden" name="status" value={status} />
      <button type="submit" className={`adm-btn ${gaya}`} disabled={jalan}>{label}</button>
    </form>
  );
  return (
    <article className="adm-order" data-kode={o.kode}>
      <h3>
        {o.kode}
        <span className={`ostat ${o.status}`}>{LABEL_STATUS[o.status]}</span>
        <small className="hint" style={{ margin: 0 }}>{waktu}</small>
      </h3>
      <ul>
        {o.item.map((i) => <li key={i.id}>{i.jumlah}x {i.nama} <span className="hint">({rupiah(i.harga * i.jumlah)})</span></li>)}
      </ul>
      <p><b>Total {rupiah(o.total)}</b> · {o.pengambilan}{o.nama ? ` · ${o.nama}` : ""}</p>
      {o.catatan && <p>Catatan: {o.catatan}</p>}
      <div className="adm-act">
        {langkah && tombol(langkah.ke, langkah.label, "main")}
        {o.status !== "batal" && o.status !== "selesai" && tombol("batal", "Batalkan")}
        {(o.status === "batal" || o.status === "selesai") && tombol("baru", "Buka kembali")}
      </div>
      {s.galat && <p className="adm-msg bad" role="alert">{s.galat}</p>}
    </article>
  );
}
