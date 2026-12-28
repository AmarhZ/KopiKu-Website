"use client";

import { useRef, type KeyboardEvent } from "react";
import { GALERI } from "@/lib/config";
import { Scene } from "./Art";
import type { FotoRef } from "@/lib/foto-store-klien";
import { FotoImg } from "./FotoImg";

export function Gallery({ fotos }: { fotos: Record<string, FotoRef> }) {
  const ref = useRef<HTMLDivElement>(null);
  const geser = (arah: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: arah * el.clientWidth * 0.8, behavior: "smooth" });
  };
  const tombol = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); geser(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); geser(-1); }
  };

  return (
    <section className="block wrap" style={{ paddingBottom: 72 }}>
      <div className="head">
        <h2>Suasana KopiKu</h2>
        <div className="arrows">
          <button type="button" aria-label="Foto sebelumnya" onClick={() => geser(-1)}>←</button>
          <button type="button" aria-label="Foto berikutnya" onClick={() => geser(1)}>→</button>
        </div>
      </div>
      <div className="gal" ref={ref} tabIndex={0} aria-label="Galeri suasana, gunakan panah kiri dan kanan" onKeyDown={tombol}>
        {GALERI.map((g, i) => (
          <figure key={g.judul}>
            <div className="pic">
              <Scene name={g.scene} index={i} label={g.judul} />
              {fotos[`galeri-${i + 1}`] && <FotoImg foto={fotos[`galeri-${i + 1}`]} alt={g.judul} sizes="(max-width:640px) 82vw, 380px" />}
            </div>
            <figcaption>{g.judul}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
