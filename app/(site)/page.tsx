import Link from "next/link";
import { AddButton } from "@/components/AddButton";
import { Foto } from "@/components/Foto";
import { StatusPill } from "@/components/StatusPill";
import { KAFE, TESTIMONI } from "@/lib/config";
import { rupiah } from "@/lib/format";
import { badgesOf, menuById, type MenuId } from "@/lib/menu";
import { slotMenu } from "@/lib/slots";
import { waLink } from "@/lib/whatsapp";

export const revalidate = 60;

const FAVORIT: MenuId[] = ["iced", "matcha", "choco", "croissant", "avo", "brownie"];
const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(KAFE.alamat.join(", "))}`;

function Kotak({ slot, label, className = "" }: { slot: string; label: string; className?: string }) {
  return (
    <div className={`hm-ph ${className}`}>
      <Foto slot={slot} />
      <span className="hm-cap">{label}</span>
    </div>
  );
}

export default function Beranda() {
  return (
    <>
      <section className="hm-hero">
        <div className="hm-bg"><Foto slot="beranda-hero" prioritas /></div>
        <div className="hm-scrim" />
        <div className="hm-wrap hm-herotxt">
          <StatusPill />
          <h1>Kopi enak, waktu santai.</h1>
          <p>Kopi diseduh saat dipesan, makanan dari dapur sendiri.</p>
          <div className="hm-cta">
            <Link className="btn" href="/menu">Pesan sekarang</Link>
            <Link className="btn ghost" href="/menu#harga">Lihat menu &amp; harga</Link>
          </div>
        </div>
      </section>

      <div className="hm-wrap hm-info">
        <div><b>Jam buka</b><p>{KAFE.jamTeks.map(([h, j]) => `${h} ${j}`).join(" · ")}</p></div>
        <div><b>Alamat (contoh)</b><p>{KAFE.alamat.join(", ")} · <a href={maps} target="_blank" rel="noreferrer">Buka di Maps</a></p></div>
        <div><b>WhatsApp</b><p><a href={waLink()}>{KAFE.waTampil}</a></p></div>
      </div>

      <div className="hm-wrap hm-intro">
        <h2>Dibuat pelan-pelan, disajikan hangat.</h2>
        <div>
          <p>Tempat singgah untuk sarapan, bekerja, atau bertemu teman. Kedai kecil untuk siapa saja yang butuh jeda, dengan kopi yang dibuat sungguh-sungguh.</p>
          <Link href="/about">Kenali KopiKu</Link>
        </div>
      </div>

      <div className="hm-mosaic">
        <Kotak slot="beranda-ruang" label="Dekat jendela" className="big" />
        <Kotak slot="beranda-bar" label="Bar kopi" />
        <Kotak slot="beranda-biji" label="Biji pilihan" />
      </div>
      <div className="hm-row">
        <Kotak slot="beranda-meja" label="Meja kerja" />
        <Kotak slot="beranda-eskopi" label="Es kopi susu" />
        <Kotak slot="beranda-sudut" label="Sudut tenang" />
      </div>

      <section className="hm-wrap hm-fav">
        <div className="head">
          <h2>Menu favorit</h2>
          <Link href="/menu">Semua menu &amp; harga</Link>
        </div>
        <div className="hm-cards">
          {FAVORIT.map((id) => {
            const m = menuById(id);
            return (
              <article className="hm-card" key={id}>
                <Foto slot={slotMenu(id)} />
                <div className="hm-shade" />
                <div className="badges">{badgesOf(m).slice(0, 1).map((t) => <span className="b" key={t}>{t}</span>)}</div>
                <div className="hm-cardtxt">
                  <div>
                    <h3>{m.nama}</h3>
                    <p>{m.deskripsi}</p>
                    <span className="price">{rupiah(m.harga)}</span>
                  </div>
                  <AddButton item={m} bulat />
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {TESTIMONI.length > 0 && (
        <section className="block wrap" id="testi">
          <h2 style={{ marginBottom: 28 }}>Kata pelanggan</h2>
          <div className="quotes">
            {TESTIMONI.map((t) => <blockquote key={t.nama}>{t.teks}<cite>{t.nama}</cite></blockquote>)}
          </div>
        </section>
      )}

      <section className="hm-band">
        <div className="hm-bg"><Foto slot="beranda-lebar" /></div>
        <div className="hm-scrimL" />
        <div className="hm-wrap hm-bandtxt">
          <h2>Diseduh saat dipesan.</h2>
          <p>Pilih menu, kirim lewat WhatsApp, lalu ambil di kafe.</p>
          <a className="btn" href={waLink(`Halo ${KAFE.nama}, saya mau pesan.`)}>Pesan lewat WhatsApp</a>
        </div>
      </section>

      <div className="hm-row two">
        <Kotak slot="beranda-dapur" label="Dapur kami, roti dipanggang tiap pagi" />
        <Kotak slot="beranda-pelanggan" label="Teman ngobrol sore hari" />
      </div>
    </>
  );
}
