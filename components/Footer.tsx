import { KAFE } from "@/lib/config";
import { waLink } from "@/lib/whatsapp";
import { StatusPill } from "./StatusPill";

export function Footer() {
  return (
    <>
      <div className="band">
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
          </div>
          <div>
            <h3>WhatsApp</h3>
            <p>
              <a href={waLink()}>{KAFE.waTampil}</a>
              <br />
              Melayani pesanan untuk rapat dan arisan.
            </p>
          </div>
        </div>
      </div>
      <footer className="wrap">
        {KAFE.nama}. Harga, jam buka, alamat, dan cerita di situs ini adalah contoh. Gambar berupa ilustrasi.
      </footer>
    </>
  );
}
