"use client";

import { useState } from "react";
import { atributFoto, type FotoRef } from "@/lib/foto-store-klien";

/** Foto dari database. Bila gagal dimuat, tidak menampilkan apa pun sehingga gambar bawaan di bawahnya tetap terlihat. */
export function FotoImg({ foto, alt, sizes = "100vw", prioritas = false }: { foto: FotoRef; alt: string; sizes?: string; prioritas?: boolean }) {
  const [rusak, setRusak] = useState(false);
  if (rusak) return null;
  const { src, srcSet } = atributFoto(foto);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="real"
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      loading={prioritas ? "eager" : "lazy"}
      fetchPriority={prioritas ? "high" : "auto"}
      decoding="async"
      onError={() => setRusak(true)}
    />
  );
}
