import Link from "next/link";
import { MenuCard } from "@/components/MenuCard";
import { Pic } from "@/components/Pic";
import { StatusPill } from "@/components/StatusPill";
import { TESTIMONI } from "@/lib/config";
import { menuById } from "@/lib/menu";
import { rupiah } from "@/lib/format";

export default function Beranda() {
  const bulanIni = menuById("cream");
  const favorit = (["iced", "avo", "brownie"] as const).map(menuById);
  return (
    <>
      <div className="wrap hero">
        <div>
          <div className="st"><StatusPill /></div>
          <h1>Kopi enak, waktu santai.</h1>
          <p>Di KopiKu, kopi diseduh per pesanan dan makanan dibuat di dapur sendiri. Mampir untuk sarapan, kerja, atau ngobrol sampai sore.</p>
          <Link className="btn" href="/menu">Lihat menu &amp; harga</Link>
        </div>
        <div className="collage">
          <Pic item={menuById("latte")} />
          <Pic item={menuById("croissant")} />
          <Pic item={menuById("avo")} />
        </div>
      </div>

      <div className="band">
        <div className="wrap feature">
          <Pic item={bulanIni} />
          <div>
            <p className="tag">Minuman bulan ini</p>
            <h2>{bulanIni.nama}</h2>
            <p>Espresso dan susu segar dengan sirup gula aren yang dimasak bersama cengkih dan kayu manis, ditutup krim kocok tipis.</p>
            <span className="price">{rupiah(bulanIni.harga)}</span>
          </div>
        </div>
      </div>

      <section className="block wrap">
        <div className="head">
          <h2>Favorit pelanggan</h2>
          <Link href="/menu">Semua menu</Link>
        </div>
        <div className="grid" id="fav">
          {favorit.map((m) => <MenuCard key={m.id} item={m} />)}
        </div>
      </section>

      {TESTIMONI.length > 0 && (
        <section className="block wrap" id="testi">
          <h2 style={{ marginBottom: 28 }}>Kata pelanggan</h2>
          <div className="quotes">
            {TESTIMONI.map((t) => (
              <blockquote key={t.nama}>{t.teks}<cite>{t.nama}</cite></blockquote>
            ))}
          </div>
        </section>
      )}

      <div className="wrap split">
        <Pic item={menuById("black")} />
        <div>
          <h2>Kenalan dengan KopiKu</h2>
          <p>Kedai kecil untuk siapa saja yang butuh jeda, dengan kopi yang dibuat sungguh-sungguh.</p>
          <Link className="btn" href="/about">Tentang kami</Link>
        </div>
      </div>
    </>
  );
}
