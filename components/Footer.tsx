import Link from "next/link";
import { KAFE } from "@/lib/config";
import { getPengaturan } from "@/lib/pengaturan-store";
import { petaFoto } from "@/lib/foto-store";
import { waLink } from "@/lib/whatsapp";
import { StatusPill } from "./StatusPill";

export async function Footer() {
  const { p, diubah } = await getPengaturan();
  const contoh = !diubah.includes("alamat1");
  const ilustrasi = Object.keys(await petaFoto()).length === 0;
  const catatan = [contoh && "Alamat dan jam buka di situs ini masih contoh.", ilustrasi && "Gambar berupa ilustrasi."].filter(Boolean).join(" ");
  return (
    <>
      <div className="foot">
        <div className="wrap visit">
          <div>
            <h3>Jam buka</h3>
            <p>
              {p.jamTeks.map(([hari, jam], i) => (
                <span key={hari}>
                  {i > 0 && <br />}
                  {hari}: {jam}
                </span>
              ))}
            </p>
            <p style={{ marginTop: 12 }}><StatusPill /></p>
          </div>
          <div>
            <h3>Alamat{contoh ? " (contoh)" : ""}</h3>
            <p>
              {p.alamat[0]}
              <br />
              {p.alamat[1]}
            </p>
            <p><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.alamat.join(", "))}`} target="_blank" rel="noreferrer">Buka di Google Maps</a></p>
          </div>
          <div>
            <h3>Hubungi kami</h3>
            <p>
              <a href={waLink(p.wa)}>{p.waTampil}</a>
              <br />
              {p.ig ? <><a href={p.ig} target="_blank" rel="noreferrer">Instagram</a><br /></> : null}
              <Link href="/ulasan">Ulasan pelanggan</Link>
            </p>
          </div>
        </div>
      </div>
      <footer className="wrap foottxt">{KAFE.nama}.{catatan && ` ${catatan}`}</footer>
    </>
  );
}
