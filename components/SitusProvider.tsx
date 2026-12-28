"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { MenuItem } from "@/lib/menu";
import type { Pengaturan } from "@/lib/pengaturan";

interface Nilai {
  menu: MenuItem[];
  p: Pengaturan;
}
const Ctx = createContext<Nilai | null>(null);

/** Membagikan menu dan pengaturan dari server ke komponen browser (keranjang, penanda buka). */
export function SitusProvider({ menu, p, children }: Nilai & { children: ReactNode }) {
  return <Ctx.Provider value={{ menu, p }}>{children}</Ctx.Provider>;
}

export function useSitus(): Nilai {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSitus harus dipakai di dalam SitusProvider");
  return v;
}
