"use client";

import { useState } from "react";
import { KAFE } from "@/lib/config";
import { waLink } from "@/lib/whatsapp";
import { useSitus } from "./SitusProvider";

export function ContactForm() {
  const { p } = useSitus();
  const [nama, setNama] = useState("");
  const [pesan, setPesan] = useState("");
  const teks = `Halo ${KAFE.nama}, ${nama.trim() ? `saya ${nama.trim()}. ` : ""}${pesan.trim()}`;

  return (
    <div className="panel">
      <h3>Kirim pesan</h3>
      <label htmlFor="nama">Nama</label>
      <input id="nama" type="text" autoComplete="name" value={nama} onChange={(e) => setNama(e.target.value)} />
      <label htmlFor="pesan">Pesan</label>
      <textarea id="pesan" placeholder="Misalnya: mau pesan 20 roti lapis untuk rapat hari Jumat" value={pesan} onChange={(e) => setPesan(e.target.value)} />
      <a className="btn" id="kirim" href={waLink(p.wa, teks)} target="_blank" rel="noopener noreferrer">Kirim lewat WhatsApp</a>
      <p className="hint">Pesan dibuka di WhatsApp dan baru terkirim setelah Anda menekan kirim di sana.</p>
    </div>
  );
}
