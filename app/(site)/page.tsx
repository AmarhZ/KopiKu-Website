import Link from "next/link";
import { AddButton } from "@/components/AddButton";
import { Foto } from "@/components/Foto";
import { StatusPill } from "@/components/StatusPill";
import { KAFE } from "@/lib/config";
import { Bintang, KartuUlasan } from "@/components/Ulasan";
import { ulasanTampil } from "@/lib/ulasan-store";
import { getMenu } from "@/lib/menu-store";
import { getPengaturan } from "@/lib/pengaturan-store";
import { rupiah } from "@/lib/format";
import { badgesOf } from "@/lib/menu";
import { urlSitus } from "@/lib/situs";
import { slotMenu } from "@/lib/slots";
import { waLink } from "@/lib/whatsapp";

export const revalidate = 60;

const jamIso = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const json = (o: object) => JSON.stringify(o).replace(/</g, "\\u003c");


function Kotak({ slot, label, sizes, className = "" }: { slot: string; label: string; sizes: string; className?: string }) {
  return (
    <div className={`hm-ph ${className}`}>
      <Foto slot={slot} sizes={sizes} />
      <span className="hm-cap">{label}</span>
    </div>
  );
}

export default async function Beranda() {
  const [menu, { p, diubah }, ul] = await Promise.all([getMenu(), getPengaturan(), ulasanTampil()]);
  const contoh = !diubah.includes("alamat1");
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.alamat.join(", "))}`;
  const bertanda = menu.filter((m) => m.favorit);
  const favorit = (bertanda.length > 0 ? bertanda : menu).slice(0, 6);
  const ld: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "CafeOrCoffeeShop",
    name: KAFE.nama,
    url: urlSitus().origin,
    telephone: `+${p.wa}`,
    description: p.heroSub,
    servesCuisine: ["Kopi", "Sarapan"],
    menu: `${urlSitus().origin}/menu`,
    image: `${urlSitus().origin}/opengraph-image`,
    // Alamat dan jam hanya dikirim ke mesin pencari bila sudah diisi admin, bukan data contoh.
    ...(!contoh && { address: { "@type": "PostalAddress", streetAddress: p.alamat[0], addressLocality: p.alamat[1], addressCountry: "ID" } }),
    ...(p.ig && { sameAs: [p.ig] }),
    ...(diubah.some((k) => k.endsWith("Kerja") || k.endsWith("Akhir")) && {
      openingHoursSpecification: [
        { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: jamIso(p.jam[1][0]), closes: jamIso(p.jam[1][1]) },
        { "@type": "OpeningHoursSpecification", dayOfWeek: ["Saturday", "Sunday"], opens: jamIso(p.jam[6][0]), closes: jamIso(p.jam[6][1]) },
      ],
    }),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json(ld) }} />
      <section className="hm-hero">
        <div className="hm-bg"><Foto slot="beranda-hero" sizes="100vw" prioritas /></div>
        <div className="hm-scrim" />
        <div className="hm-wrap hm-herotxt">
          <StatusPill />
          <h1>{p.heroJudul}</h1>
          <p>{p.heroSub}</p>
          <div className="hm-cta">
            <Link className="btn" href="/menu">Pesan sekarang</Link>
            <Link className="btn ghost" href="/menu#harga">Lihat menu &amp; harga</Link>
          </div>
        </div>
      </section>

      <div className="hm-wrap hm-info">
        <div><b>Jam buka</b><p>{p.jamTeks.map(([h, j]) => `${h} ${j}`).join(" · ")}</p></div>
        <div><b>Alamat{contoh ? " (contoh)" : ""}</b><p>{p.alamat.join(", ")} · <a href={maps} target="_blank" rel="noreferrer">Buka di Maps</a></p></div>
        <div><b>WhatsApp</b><p><a href={waLink(p.wa)}>{p.waTampil}</a></p></div>
      </div>

      <div className="hm-wrap hm-intro">
        <h2>{p.introJudul}</h2>
        <div>
          <p>{p.introTeks}</p>
          <Link href="/about">Kenali KopiKu</Link>
        </div>
      </div>

      <div className="hm-mosaic">
        <Kotak slot="beranda-ruang" label="Dekat jendela" sizes="(min-width:761px) 66vw, 100vw" className="big" />
        <Kotak slot="beranda-bar" label="Bar kopi" sizes="(min-width:761px) 33vw, 100vw" />
        <Kotak slot="beranda-biji" label="Biji pilihan" sizes="(min-width:761px) 33vw, 100vw" />
      </div>
      <div className="hm-row">
        <Kotak slot="beranda-meja" label="Meja kerja" sizes="(min-width:761px) 33vw, 100vw" />
        <Kotak slot="beranda-eskopi" label="Es kopi susu" sizes="(min-width:761px) 33vw, 100vw" />
        <Kotak slot="beranda-sudut" label="Sudut tenang" sizes="(min-width:761px) 33vw, 100vw" />
      </div>

      <section className="hm-wrap hm-fav">
        <div className="head">
          <h2>Menu favorit</h2>
          <Link href="/menu">Semua menu &amp; harga</Link>
        </div>
        <div className="hm-cards">
          {favorit.map((m) => {
            return (
              <article className="hm-card" key={m.id}>
                <Foto slot={slotMenu(m.id)} sizes="(min-width:1000px) 380px, (min-width:640px) 50vw, 100vw" />
                <div className="hm-shade" />
                <div className="badges">{badgesOf(m).slice(0, 1).map((t) => <span className="b" key={t}>{t}</span>)}</div>
                <div className="hm-cardtxt">
                  <div>
                    <h3>{m.nama}</h3>
                    <p>{m.deskripsi}</p>
                    <span className="price">{rupiah(m.harga)}</span>
                  </div>
                  {m.habis ? <span className="b out">Habis</span> : <AddButton item={m} bulat />}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {ul.jumlah > 0 && (
        <section className="hm-wrap hm-ulasan" id="ulasan">
          <div className="head">
            <h2>Kata pelanggan</h2>
            <Link href="/ulasan">Semua ulasan dan tulis ulasan</Link>
          </div>
          {ul.rata !== null && (
            <div className="ul-sum">
              <b>{ul.rata.toFixed(1).replace(".", ",")}</b>
              <Bintang n={ul.rata} />
              <span>dari {ul.jumlah} ulasan pelanggan</span>
            </div>
          )}
          <div className="ul-wrap">
            {ul.ulasan.slice(0, 3).map((u) => <KartuUlasan key={u.id} u={u} />)}
          </div>
        </section>
      )}

      <section className="hm-band">
        <div className="hm-bg"><Foto slot="beranda-lebar" sizes="100vw" /></div>
        <div className="hm-scrimL" />
        <div className="hm-wrap hm-bandtxt">
          <h2>{p.bandJudul}</h2>
          <p>{p.bandTeks}</p>
          <a className="btn" href={waLink(p.wa, `Halo ${KAFE.nama}, saya mau pesan.`)}>Pesan lewat WhatsApp</a>
        </div>
      </section>

      <div className="hm-row two">
        <Kotak slot="beranda-dapur" label="Dapur kami, roti dipanggang tiap pagi" sizes="(min-width:761px) 50vw, 100vw" />
        <Kotak slot="beranda-pelanggan" label="Teman ngobrol sore hari" sizes="(min-width:761px) 50vw, 100vw" />
      </div>
    </>
  );
}
