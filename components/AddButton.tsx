"use client";

import { useEffect, useState } from "react";
import type { MenuItem } from "@/lib/menu";
import { kunciBaris } from "@/lib/opsi";
import { useCart } from "./CartProvider";
import { OpsiDialog } from "./OpsiDialog";

export function AddButton({ item, mini = false, bulat = false }: { item: MenuItem; mini?: boolean; bulat?: boolean }) {
  const { add } = useCart();
  const [baru, setBaru] = useState(false);
  const [pilih, setPilih] = useState(false);
  const punyaOpsi = (item.opsi?.length ?? 0) > 0;

  useEffect(() => {
    if (!baru) return;
    const t = setTimeout(() => setBaru(false), 900);
    return () => clearTimeout(t);
  }, [baru]);

  // Menu dengan pilihan membuka jendela pilihan dulu; menu biasa langsung masuk pesanan.
  const tekan = () => (punyaOpsi ? setPilih(true) : (add(kunciBaris(item.id)), setBaru(true)));
  const dialog = pilih && (
    <OpsiDialog item={item} onTutup={() => setPilih(false)} onTambah={(k) => { add(k); setBaru(true); }} />
  );

  if (bulat) {
    return (
      <>
        <button type="button" className="addround" aria-label={`Tambah ${item.nama} ke pesanan`} onClick={tekan}>
          {baru ? "✓" : "+"}
        </button>
        {dialog}
      </>
    );
  }
  if (mini) {
    return (
      <>
        <button type="button" className="add mini" aria-label={`Tambah ${item.nama}`} onClick={tekan}>+</button>
        {dialog}
      </>
    );
  }
  return (
    <>
      <button type="button" className="add" onClick={tekan}>
        {baru ? "Ditambahkan" : punyaOpsi ? "Pilih dan tambah" : "+ Tambah ke pesanan"}
      </button>
      {dialog}
    </>
  );
}
