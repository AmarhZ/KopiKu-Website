"use client";

import { useFormAksi } from "./useFormAksi";
import { simpanTeks, type HasilTeks } from "@/app/admin/teks/actions";
import { KELOMPOK } from "@/lib/pengaturan";

export function TeksForm({ nilai, bawaan }: { nilai: Record<string, string>; bawaan: Record<string, string> }) {
  const { state: s, pending: jalan, ref, onSubmit } = useFormAksi(simpanTeks, {});
  return (
    <form ref={ref} onSubmit={onSubmit}>
      {KELOMPOK.map((g) => (
        <fieldset key={g.judul} className="adm-group">
          <legend>{g.judul}</legend>
          <div className="adm-fields">
            {g.kolom.map((k) => (
              <label key={k.kunci} className={k.jenis === "panjang" || k.jenis === "teks" ? "wide" : undefined}>
                {k.label}
                {k.jenis === "panjang" ? (
                  <textarea name={k.kunci} rows={3} maxLength={k.maks} defaultValue={nilai[k.kunci] ?? ""} placeholder={bawaan[k.kunci]} />
                ) : (
                  <input
                    name={k.kunci}
                    type={k.jenis === "jam" ? "time" : "text"}
                    maxLength={k.maks}
                    defaultValue={nilai[k.kunci] ?? ""}
                    placeholder={k.jenis === "jam" ? undefined : bawaan[k.kunci]}
                  />
                )}
                {k.petunjuk && <small className="hint">{k.petunjuk}</small>}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <p className="hint">Kolom yang dikosongkan memakai teks bawaan (ditampilkan sebagai teks abu-abu di dalam kolom). Untuk jam buka, hapus isinya dengan tombol hapus di kolom jam.</p>
      <div className="adm-act sticky">
        <button type="submit" className="adm-btn main" disabled={jalan}>{jalan ? "Menyimpan..." : "Simpan semua"}</button>
        <p className={`adm-msg${s.galat ? " bad" : ""}`} role="status" aria-live="polite">{s.galat ?? s.ok}</p>
      </div>
    </form>
  );
}
