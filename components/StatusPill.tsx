"use client";

import { useEffect, useState } from "react";
import { statusSekarang, type StatusBuka } from "@/lib/status";

/** Penanda buka atau tutup. Dihitung di browser agar sesuai waktu sekarang. */
export function StatusPill() {
  const [s, setS] = useState<StatusBuka | null>(null);

  useEffect(() => {
    const hitung = () => setS(statusSekarang());
    hitung();
    const t = setInterval(hitung, 60_000);
    return () => clearInterval(t);
  }, []);

  return (
    <span className={`status${s?.buka ? " open" : ""}`}>
      <i />
      <b>{s?.teks ?? "Memeriksa jam buka"}</b>
    </span>
  );
}
