import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { StatusPill } from "@/components/StatusPill";
import { getPengaturan } from "@/lib/pengaturan-store";
import { waLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Kontak",
  description: "Hubungi KopiKu lewat WhatsApp, lihat jam buka dan alamat.",
  alternates: { canonical: "/kontak" },
};
export const revalidate = 60;

export default async function Kontak() {
  const { p, diubah } = await getPengaturan();
  const contoh = !diubah.includes("alamat1");
  return (
    <div className="wrap center end">
      <h1>Kontak</h1>
      <p className="lead">Tanya menu, pesan untuk acara, atau sekadar menyapa.</p>
      <div className="contact">
        <ContactForm />
        <div className="info">
          <div className="panel">
            <h3>Jam buka</h3>
            <table className="hours">
              <tbody>
                {p.jamTeks.map(([hari, jam]) => (
                  <tr key={hari}><td>{hari}</td><td>{jam}</td></tr>
                ))}
              </tbody>
            </table>
            <p style={{ marginTop: 14 }}><StatusPill /></p>
          </div>
          <div className="panel">
            <h3>Alamat{contoh ? " (contoh)" : ""}</h3>
            <p>{p.alamat[0]}<br />{p.alamat[1]}</p>
          </div>
          <div className="panel">
            <h3>WhatsApp</h3>
            <p><a href={waLink(p.wa)}>{p.waTampil}</a></p>
            {p.ig && <p style={{ marginTop: 10 }}><a href={p.ig} target="_blank" rel="noreferrer">Instagram</a></p>}
          </div>
        </div>
      </div>
    </div>
  );
}
