"use client";

import { useEffect, useRef, useState } from "react";
import { cariMenu } from "@/lib/menu";
import { rupiah } from "@/lib/format";
import { pesanLengkap, waLink } from "@/lib/whatsapp";
import { useCart } from "./CartProvider";
import { useSitus } from "./SitusProvider";

/** Bilah pesanan di bawah layar dan panel rincian pesanan. */
export function CartUI() {
  const { items, count, total, open, setOpen, change, clear } = useCart();
  const { menu, p } = useSitus();
  const [nama, setNama] = useState("");
  const [pengambilan, setPengambilan] = useState("Ambil di kafe");
  const [catatan, setCatatan] = useState("");
  const tutup = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document.body.classList.toggle("hascart", count > 0);
  }, [count]);

  useEffect(() => {
    if (count === 0) setOpen(false);
  }, [count, setOpen]);

  useEffect(() => {
    if (!open) return;
    tutup.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open, setOpen]);

  const baris = Object.entries(items).flatMap(([id, n]) => {
    const m = cariMenu(menu, id);
    return m ? [{ m, n }] : [];
  });
  const href = waLink(p.wa, pesanLengkap({ items, nama: nama.trim(), pengambilan, catatan: catatan.trim() }, menu));

  return (
    <>
      <div className="cartbar" hidden={count === 0}>
        <button type="button" onClick={() => setOpen(true)} aria-live="polite">
          <span>{count} item</span>
          <span>{rupiah(total)}</span>
        </button>
      </div>
      <div className="shade" hidden={!open} onClick={() => setOpen(false)} />
      <aside className="cart" hidden={!open} role="dialog" aria-modal="true" aria-labelledby="ctitle">
        <div className="chead">
          <h3 id="ctitle">Pesanan Anda</h3>
          <button ref={tutup} type="button" className="theme" onClick={() => setOpen(false)}>Tutup</button>
        </div>
        <ul>
          {baris.length === 0 && <li className="cempty">Belum ada pesanan.</li>}
          {baris.map(({ m, n }) => (
            <li key={m.id}>
              <span className="nm">{m.nama}<small>{rupiah(m.harga)}</small></span>
              <span className="qty">
                <button type="button" aria-label={`Kurangi ${m.nama}`} onClick={() => change(m.id, -1)}>−</button>
                <b>{n}</b>
                <button type="button" aria-label={`Tambah ${m.nama}`} onClick={() => change(m.id, 1)}>+</button>
              </span>
            </li>
          ))}
        </ul>
        <div className="ctotal"><span>Total</span><span className="price">{rupiah(total)}</span></div>
        <label htmlFor="cnama">Nama</label>
        <input id="cnama" type="text" autoComplete="name" value={nama} onChange={(e) => setNama(e.target.value)} />
        <label htmlFor="cmode">Pengambilan</label>
        <select id="cmode" value={pengambilan} onChange={(e) => setPengambilan(e.target.value)}>
          <option>Ambil di kafe</option>
          <option>Diantar</option>
        </select>
        <label htmlFor="ccat">Catatan</label>
        <textarea id="ccat" placeholder="Misalnya: gulanya dikurangi" value={catatan} onChange={(e) => setCatatan(e.target.value)} />
        <a className="btn" href={href} target="_blank" rel="noopener noreferrer">Pesan lewat WhatsApp</a>
        <p className="hint">Pesanan dibuka di WhatsApp dan baru terkirim setelah Anda menekan kirim di sana.</p>
        <button type="button" className="linkbtn" onClick={clear}>Kosongkan pesanan</button>
      </aside>
    </>
  );
}
