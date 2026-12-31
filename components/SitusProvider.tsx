"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { MenuItem } from "@/lib/menu";
import type { Pengaturan } from "@/lib/pengaturan";

interface Nilai {
  menu: MenuItem[];
  p: Pengaturan;
  /** true bila pembayaran QRIS aktif. Kode QRIS sendiri tidak dikirim ke browser. */
  qris: boolean;
}
const Ctx = createContext<Nilai | null>(null);

/** Membagikan menu dan pengaturan dari server ke komponen browser (keranjang, penanda buka). */
export function SitusProvider({ menu, p, qris, children }: Nilai & { children: ReactNode }) {
  return <Ctx.Provider value={{ menu, p, qris }}>{children}</Ctx.Provider>;
}

export function useSitus(): Nilai {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSitus harus dipakai di dalam SitusProvider");
  return v;
}
