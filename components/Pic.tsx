"use client";

import { useState } from "react";
import type { MenuItem } from "@/lib/menu";
import manifest from "@/lib/foto-manifest.json";
import { Art } from "./Art";

/** Alamat foto untuk satu menu: item.foto, atau berkas public/foto/<id>.(jpg|jpeg|png|webp) kalau ada. */
export function fotoUntuk(item: MenuItem): string | null {
  if (item.foto) return item.foto;
  const berkas = (manifest as string[]).find((f) => f.toLowerCase().replace(/\.(jpe?g|png|webp)$/, "") === item.id);
  return berkas ? `/foto/${berkas}` : null;
}

/** Gambar menu. Foto asli menutupi ilustrasi bila ada; kalau tidak, ilustrasi yang tampil. */
export function Pic({ item }: { item: MenuItem }) {
  const [rusak, setRusak] = useState(false);
  const src = fotoUntuk(item);
  return (
    <div className="pic">
      <Art item={item} />
      {src && !rusak && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="real" src={src} alt={item.nama} onError={() => setRusak(true)} />
      )}
    </div>
  );
}
