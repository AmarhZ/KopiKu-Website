"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { rupiah } from "@/lib/format";
import type { MenuItem } from "@/lib/menu";
import { hitungBaris, kunciBaris } from "@/lib/opsi";

/** Jendela untuk memilih ukuran, suhu, dan tambahan sebelum menu masuk ke pesanan. */
export function OpsiDialog({ item, onTutup, onTambah }: { item: MenuItem; onTutup: () => void; onTambah: (kunci: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const grup = item.opsi ?? [];
  // Pilihan wajib bertipe "pilih satu" langsung memilih opsi pertama supaya tombol tidak mati tanpa alasan jelas.
  const [pilih, setPilih] = useState<string[]>(() => grup.filter((g) => g.wajib && g.maks === 1).map((g) => g.pilihan[0].id));
  const [jumlah, setJumlah] = useState(1);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  const hasil = useMemo(() => hitungBaris(item, pilih), [item, pilih]);

  const toggle = (gid: string, pid: string, maks: number) =>
    setPilih((cur) => {
      const sama = new Set(grup.find((g) => g.id === gid)?.pilihan.map((p) => p.id));
      const diGrup = cur.filter((x) => sama.has(x));
      if (maks === 1) return [...cur.filter((x) => !sama.has(x)), pid];
      if (cur.includes(pid)) return cur.filter((x) => x !== pid);
      if (diGrup.length >= maks) return cur;
      return [...cur, pid];
    });

  return (
    <dialog ref={ref} className="opsi" aria-labelledby="opsi-judul" onClose={onTutup} onClick={(e) => e.target === ref.current && ref.current?.close()}>
      <form
        method="dialog"
        onSubmit={(e) => {
          e.preventDefault();
          if (!hasil.ok) return;
          const k = kunciBaris(item.id, pilih);
          for (let i = 0; i < jumlah; i++) onTambah(k);
          ref.current?.close();
        }}
      >
        <h3 id="opsi-judul">{item.nama}</h3>
        <p className="hint">{rupiah(item.harga)}</p>
        {grup.map((g) => (
          <fieldset key={g.id}>
            <legend>
              {g.nama} <small>{g.wajib ? "Wajib" : "Opsional"}{g.maks > 1 ? `, maksimal ${g.maks}` : ""}</small>
            </legend>
            {g.pilihan.map((p) => (
              <label key={p.id} className="op">
                <input
                  type={g.maks === 1 ? "radio" : "checkbox"}
                  name={g.id}
                  checked={pilih.includes(p.id)}
                  onChange={() => toggle(g.id, p.id, g.maks)}
                  // Pilihan opsional bertipe "pilih satu" bisa dikosongkan dengan mengetuk lagi.
                  onClick={() => g.maks === 1 && !g.wajib && pilih.includes(p.id) && setPilih((c) => c.filter((x) => x !== p.id))}
                />
                <span>{p.nama}</span>
                {p.tambah > 0 && <em>+{rupiah(p.tambah)}</em>}
              </label>
            ))}
          </fieldset>
        ))}
        <div className="opsi-foot">
          <span className="qty">
            <button type="button" aria-label="Kurangi jumlah" onClick={() => setJumlah((n) => Math.max(1, n - 1))}>−</button>
            <b>{jumlah}</b>
            <button type="button" aria-label="Tambah jumlah" onClick={() => setJumlah((n) => Math.min(20, n + 1))}>+</button>
          </span>
          <button type="submit" className="btn" disabled={!hasil.ok}>
            Tambah ke pesanan{hasil.ok ? ` · ${rupiah(hasil.unit * jumlah)}` : ""}
          </button>
        </div>
        {!hasil.ok && <p className="cerr" role="status">{hasil.galat}</p>}
        <button type="button" className="linkbtn" onClick={() => ref.current?.close()}>Batal</button>
      </form>
    </dialog>
  );
}
