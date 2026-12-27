"use client";

import { useEffect, useState } from "react";
import type { MenuItem } from "@/lib/menu";
import { useCart } from "./CartProvider";

export function AddButton({ item, mini = false, bulat = false }: { item: MenuItem; mini?: boolean; bulat?: boolean }) {
  const { add } = useCart();
  const [baru, setBaru] = useState(false);

  useEffect(() => {
    if (!baru) return;
    const t = setTimeout(() => setBaru(false), 900);
    return () => clearTimeout(t);
  }, [baru]);

  if (bulat) {
    return (
      <button type="button" className="addround" aria-label={`Tambah ${item.nama} ke pesanan`} onClick={() => { add(item.id); setBaru(true); }}>
        {baru ? "✓" : "+"}
      </button>
    );
  }
  if (mini) {
    return (
      <button type="button" className="add mini" aria-label={`Tambah ${item.nama}`} onClick={() => add(item.id)}>+</button>
    );
  }
  return (
    <button type="button" className="add" onClick={() => { add(item.id); setBaru(true); }}>
      {baru ? "Ditambahkan" : "+ Tambah ke pesanan"}
    </button>
  );
}
