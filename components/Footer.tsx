import { KAFE } from "@/lib/config";
import { waLink } from "@/lib/whatsapp";
import { StatusPill } from "./StatusPill";

export function Footer() {
  return (
    <>
      <div className="foot">
        <div className="wrap visit">
          <div>
            <h3>Jam buka</h3>
            <p>
              {KAFE.jamTeks.map(([hari, jam], i) => (
                <span key={hari}>
                  {i > 0 && <br />}
                  {hari}: {jam}
                </span>
              ))}
            </p>
            <p style={{ marginTop: 12 }}><StatusPill /></p>
          </div>
          <div>
            <h3>Alamat (contoh)</h3>
            <p>
              {KAFE.alamat[0]}
              <br />
              {KAFE.alamat[1]}
            </p>
            <p><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(KAFE.alamat.join(", "))}`} target="_blank" rel="noreferrer">Buka di Google Maps</a></p>
          </div>
          <div>
            <h3>Hubungi kami</h3>
            <p>
              <a href={waLink()}>{KAFE.waTampil}</a>
              <br />
              {KAFE.ig ? <a href={KAFE.ig}>Instagram</a> : "Melayani pesanan untuk rapat dan arisan."}
            </p>
          </div>
        </div>
      </div>
      <footer className="wrap foottxt">
        {KAFE.nama}. Harga, jam buka, alamat, dan cerita di situs ini adalah contoh. Gambar berupa ilustrasi.
      </footer>
    </>
  );
}
