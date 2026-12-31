"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { rincianBaris } from "@/lib/whatsapp";
import { useSitus } from "./SitusProvider";

type Isi = Record<string, number>;

interface CartValue {
  items: Isi;
  count: number;
  total: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  /** Kunci baris dibuat dengan kunciBaris(id, pilihan). */
  add: (kunci: string) => void;
  change: (kunci: string, delta: number) => void;
  clear: () => void;
}

const Ctx = createContext<CartValue | null>(null);
const KEY = "kopiku-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const { menu } = useSitus();
  const [items, setItems] = useState<Isi>({});
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  // Baca pesanan tersimpan setelah halaman aktif, supaya HTML server dan browser sama.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw) as Isi);
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {}
  }, [items, ready]);

  const add = useCallback((id: string) => setItems((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 })), []);
  const change = useCallback(
    (id: string, delta: number) =>
      setItems((c) => {
        const n = Math.max(0, (c[id] ?? 0) + delta);
        const { [id]: _hapus, ...sisa } = c;
        return n > 0 ? { ...sisa, [id]: n } : sisa;
      }),
    [],
  );
  const clear = useCallback(() => setItems({}), []);

  const value = useMemo<CartValue>(() => {
    // Baris yang menunya sudah dihapus, sedang habis, atau pilihannya sudah berubah tidak ikut dihitung.
    const satuan = (kunci: string) => {
      const r = rincianBaris(menu, kunci);
      return r && !r.m.habis ? r.unit : null;
    };
    const valid = Object.entries(items).filter(([k, n]) => n > 0 && satuan(k) !== null);
    return {
      items: Object.fromEntries(valid),
      count: valid.reduce((s, [, n]) => s + n, 0),
      total: valid.reduce((s, [k, n]) => s + (satuan(k) ?? 0) * n, 0),
      open,
      setOpen,
      add,
      change,
      clear,
    };
  }, [items, open, add, change, clear, menu]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}


export function useCart(): CartValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCart harus dipakai di dalam CartProvider");
  return v;
}
