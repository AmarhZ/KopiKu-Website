"use client";

import { useEffect, useState } from "react";
import { KAFE } from "@/lib/config";
import { statusSekarang, type StatusBuka } from "@/lib/status";
import { useSitus } from "./SitusProvider";

/** Penanda buka atau tutup. Dihitung di browser agar sesuai waktu sekarang. */
export function StatusPill() {
  const { p } = useSitus();
  const [s, setS] = useState<StatusBuka | null>(null);

  useEffect(() => {
    const hitung = () => setS(statusSekarang(p.jam, KAFE.zonaWaktu));
    hitung();
    const t = setInterval(hitung, 60_000);
    return () => clearInterval(t);
  }, [p.jam]);

  return (
    <span className={`status${s?.buka ? " open" : ""}`}>
      <i />
      <b>{s?.teks ?? "Memeriksa jam buka"}</b>
    </span>
  );
}
