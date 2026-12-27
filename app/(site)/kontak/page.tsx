import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { StatusPill } from "@/components/StatusPill";
import { KAFE } from "@/lib/config";
import { waLink } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Kontak" };

export default function Kontak() {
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
                {KAFE.jamTeks.map(([hari, jam]) => (
                  <tr key={hari}><td>{hari}</td><td>{jam}</td></tr>
                ))}
              </tbody>
            </table>
            <p style={{ marginTop: 14 }}><StatusPill /></p>
          </div>
          <div className="panel">
            <h3>Alamat (contoh)</h3>
            <p>{KAFE.alamat[0]}<br />{KAFE.alamat[1]}</p>
          </div>
          <div className="panel">
            <h3>WhatsApp</h3>
            <p><a href={waLink()}>{KAFE.waTampil}</a></p>
            {KAFE.ig && <p style={{ marginTop: 10 }}><a href={KAFE.ig}>Instagram</a></p>}
          </div>
        </div>
      </div>
    </div>
  );
}
