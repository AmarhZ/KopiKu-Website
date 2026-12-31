"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { rupiah } from "@/lib/format";
import { pesanLengkap, rincianBaris, waLink } from "@/lib/whatsapp";
import type { Pembayaran } from "@/lib/pesanan";
import { useCart } from "./CartProvider";
import { useSitus } from "./SitusProvider";

/** Bilah pesanan di bawah layar dan panel rincian pesanan. */
export function CartUI() {
  const { items, count, total, open, setOpen, change, clear } = useCart();
  const { menu, p, qris } = useSitus();
  const [nama, setNama] = useState("");
  const [pengambilan, setPengambilan] = useState("Ambil di kafe");
  const [catatan, setCatatan] = useState("");
  const [bayar, setBayar] = useState<Pembayaran>("kafe");
  const tutup = useRef<HTMLButtonElement>(null);
  const [kerja, setKerja] = useState(false);
  const [galat, setGalat] = useState("");
  const [terkirim, setTerkirim] = useState<{ kode: string; href: string; tanda: string; qris?: string; merchant?: string } | null>(null);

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

  const baris = Object.entries(items).flatMap(([k, n]) => {
    const r = rincianBaris(menu, k);
    return r ? [{ k, n, ...r }] : [];
  });
  // Bila QRIS dimatikan admin saat keranjang terbuka, kembali ke bayar di kafe.
  const cara: Pembayaran = qris ? bayar : "kafe";
  const hrefBiasa = waLink(p.wa, pesanLengkap({ items, nama: nama.trim(), pengambilan, catatan: catatan.trim(), pembayaran: cara }, menu));
  // Tanda isi pesanan: bila berubah setelah dikirim, pesanan dianggap baru dan akan dicatat lagi.
  const tanda = useMemo(() => JSON.stringify([items, nama.trim(), pengambilan, catatan.trim(), cara]), [items, nama, pengambilan, catatan, cara]);
  const sudahDikirim = terkirim && terkirim.tanda === tanda ? terkirim : null;

  const bukaWa = (href: string) => {
    // Dibuka di tab baru; bila diblokir browser (karena sudah lewat beberapa detik dari ketukan), pindah di tab ini.
    // Catatan: fitur "noopener" membuat window.open selalu mengembalikan null, jadi opener diputus manual.
    const w = window.open(href, "_blank");
    if (w) w.opener = null;
    else window.location.href = href;
  };

  async function kirim() {
    if (kerja) return;
    if (sudahDikirim) return bukaWa(sudahDikirim.href);
    setKerja(true);
    setGalat("");
    try {
      const ctl = new AbortController();
      const t = setTimeout(() => ctl.abort(), 6000);
      const r = await fetch("/api/pesanan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, nama: nama.trim(), pengambilan, catatan: catatan.trim(), pembayaran: cara }),
        signal: ctl.signal,
      }).finally(() => clearTimeout(t));
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.href) {
        setTerkirim({ kode: j.kode, href: j.href, tanda, qris: j.qris, merchant: j.merchant });
        // Pembayaran QRIS: tampilkan kode QR dulu. WhatsApp dibuka setelah pembeli membayar dan menekan tombol kirim bukti.
        return j.qris ? undefined : bukaWa(j.href);
      }
      // Kesalahan yang perlu diketahui pengunjung (menu habis, terlalu banyak pesanan, dan sebagainya).
      if (r.status === 422 || r.status === 429 || r.status === 400) return setGalat(j.galat ?? "Pesanan tidak dapat diproses.");
      // QRIS butuh pencatatan pesanan; tanpa itu pembeli diarahkan ke bayar di kafe.
      if (cara === "qris") return setGalat("QRIS sedang tidak tersedia. Pilih bayar di kafe, lalu pesan lewat WhatsApp.");
      // Pencatatan tidak tersedia: tetap kirim lewat WhatsApp tanpa kode.
      bukaWa(hrefBiasa);
    } catch {
      if (cara === "qris") return setGalat("QRIS sedang tidak tersedia. Pilih bayar di kafe, lalu pesan lewat WhatsApp.");
      bukaWa(hrefBiasa);
    } finally {
      setKerja(false);
    }
  }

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
          {baris.map(({ k, n, m, unit, opsi }) => (
            <li key={k}>
              <span className="nm">{m.nama}{opsi.length > 0 && <small className="opsi-baris">{opsi.join(", ")}</small>}<small>{rupiah(unit)}</small></span>
              <span className="qty">
                <button type="button" aria-label={`Kurangi ${m.nama}`} onClick={() => change(k, -1)}>−</button>
                <b>{n}</b>
                <button type="button" aria-label={`Tambah ${m.nama}`} onClick={() => change(k, 1)}>+</button>
              </span>
            </li>
          ))}
        </ul>
        <div className="ctotal"><span>Total</span><span className="price">{rupiah(total)}</span></div>
        <label htmlFor="cnama">Nama</label>
        <input id="cnama" type="text" autoComplete="name" maxLength={60} value={nama} onChange={(e) => setNama(e.target.value)} />
        <label htmlFor="cmode">Pengambilan</label>
        <select id="cmode" value={pengambilan} onChange={(e) => setPengambilan(e.target.value)}>
          <option>Ambil di kafe</option>
          <option>Diantar</option>
        </select>
        {qris && (
          <>
            <label htmlFor="cbayar">Pembayaran</label>
            <select id="cbayar" value={cara} onChange={(e) => setBayar(e.target.value as Pembayaran)}>
              <option value="kafe">Bayar di kafe</option>
              <option value="qris">QRIS (bayar sekarang)</option>
            </select>
          </>
        )}
        <label htmlFor="ccat">Catatan</label>
        <textarea id="ccat" maxLength={300} placeholder="Misalnya: gulanya dikurangi" value={catatan} onChange={(e) => setCatatan(e.target.value)} />
        {sudahDikirim?.qris ? (
          <div className="qris-box" role="region" aria-label="Pembayaran QRIS">
            <p><b>Scan untuk membayar {rupiah(total)}</b></p>
            <div className="qris-img" dangerouslySetInnerHTML={{ __html: sudahDikirim.qris }} />
            <p className="hint">Buka aplikasi bank atau e-wallet apa pun, pilih scan QR. Penerima: <b>{sudahDikirim.merchant}</b>. Nominal sudah terisi.</p>
            <button type="button" className="btn" onClick={() => bukaWa(sudahDikirim.href)}>Sudah bayar? Kirim bukti lewat WhatsApp</button>
          </div>
        ) : (
          <button type="button" className="btn" onClick={kirim} disabled={kerja || baris.length === 0}>
            {kerja ? "Menyiapkan..." : sudahDikirim ? "Buka WhatsApp lagi" : cara === "qris" ? "Bayar dengan QRIS" : "Pesan lewat WhatsApp"}
          </button>
        )}
        {galat && <p className="cerr" role="alert">{galat}</p>}
        {sudahDikirim && <p className="cok" role="status">Pesanan dicatat dengan kode <b>{sudahDikirim.kode}</b>. {sudahDikirim.qris ? "Setelah membayar, kirim bukti lewat WhatsApp agar pesanan segera diproses." : "Pesanan baru sampai ke kafe setelah Anda menekan kirim di WhatsApp."}</p>}
        {!sudahDikirim && <p className="hint">Pesanan dicatat di kafe agar mudah disiapkan, lalu dibuka di WhatsApp. Pesanan baru terkirim setelah Anda menekan kirim di sana.</p>}
        <button type="button" className="linkbtn" onClick={clear}>Kosongkan pesanan</button>
      </aside>
    </>
  );
}
