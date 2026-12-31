"use client";

import { useActionState } from "react";
import { setLunas, setStatus, type HasilPesanan } from "@/app/admin/pesanan/actions";
import { rupiah } from "@/lib/format";
import { LABEL_BAYAR, LABEL_STATUS, LANGKAH, type Pesanan } from "@/lib/pesanan";

export function PesananKartu({ o, waktu }: { o: Pesanan; waktu: string }) {
  const [s, aksi, jalan] = useActionState<HasilPesanan, FormData>(setStatus, {});
  const [sl, aksiLunas, jalanLunas] = useActionState<HasilPesanan, FormData>(setLunas, {});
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
        {o.item.map((i, n) => <li key={`${i.id}-${n}`}>{i.jumlah}x {i.nama}{i.opsi?.length ? ` [${i.opsi.join(", ")}]` : ""} <span className="hint">({rupiah(i.harga * i.jumlah)})</span></li>)}
      </ul>
      <p><b>Total {rupiah(o.total)}</b> · {o.pengambilan}{o.nama ? ` · ${o.nama}` : ""}</p>
      <p>
        Pembayaran: <b>{LABEL_BAYAR[o.bayar]}</b>
        {o.bayar === "qris" && <span className={`ostat ${o.lunas ? "selesai" : "baru"}`} style={{ marginLeft: 8 }}>{o.lunas ? "Lunas" : "Belum dikonfirmasi"}</span>}
      </p>
      {o.catatan && <p>Catatan: {o.catatan}</p>}
      <div className="adm-act">
        {langkah && tombol(langkah.ke, langkah.label, "main")}
        {o.status !== "batal" && o.status !== "selesai" && tombol("batal", "Batalkan")}
        {(o.status === "batal" || o.status === "selesai") && tombol("baru", "Buka kembali")}
      </div>
      {o.bayar === "qris" && o.status !== "batal" && (
        <form action={aksiLunas} className="adm-act">
          <input type="hidden" name="id" value={o.id} />
          <input type="hidden" name="lunas" value={o.lunas ? "0" : "1"} />
          <button type="submit" className="adm-btn" disabled={jalanLunas}>{o.lunas ? "Batalkan tanda lunas" : "Tandai sudah dibayar (setelah cek mutasi)"}</button>
        </form>
      )}
      {sl.galat && <p className="adm-msg bad" role="alert">{sl.galat}</p>}
      {s.galat && <p className="adm-msg bad" role="alert">{s.galat}</p>}
    </article>
  );
}
