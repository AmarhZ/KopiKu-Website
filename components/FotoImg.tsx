"use client";

import { useState } from "react";

/** Foto dari database. Bila gagal dimuat, tidak menampilkan apa pun sehingga gambar bawaan di bawahnya tetap terlihat. */
export function FotoImg({ src, alt, prioritas = false }: { src: string; alt: string; prioritas?: boolean }) {
  const [rusak, setRusak] = useState(false);
  if (rusak) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="real"
      src={src}
      alt={alt}
      loading={prioritas ? "eager" : "lazy"}
      fetchPriority={prioritas ? "high" : "auto"}
      decoding="async"
      onError={() => setRusak(true)}
    />
  );
}
