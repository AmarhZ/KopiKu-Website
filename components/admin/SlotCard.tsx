"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type DragEvent, type ReactNode } from "react";

interface Props {
  id: string;
  label: string;
  petunjuk: string;
  rasio: string;
  maksPx: number;
  url?: string;
  info?: string;
  bawaan: ReactNode;
}

/** Mengecilkan foto di browser agar ringan dan selalu di bawah batas unggah. */
async function kecilkan(file: File, maksPx: number): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const skala = Math.min(1, maksPx / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * skala);
  const h = Math.round(bmp.height * skala);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  for (const q of [0.9, 0.82, 0.72]) {
    const b = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", q));
    if (b && b.size <= 3.5 * 1024 * 1024) return b;
  }
  throw new Error("Foto masih terlalu besar setelah dikecilkan.");
}

export function SlotCard({ id, label, petunjuk, rasio, maksPx, url, info, bawaan }: Props) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [pratinjau, setPratinjau] = useState<string | null>(null);
  const [kerja, setKerja] = useState(false);
  const [pesan, setPesan] = useState<{ ok: boolean; teks: string } | null>(null);
  const [yakin, setYakin] = useState(false);
  const [seret, setSeret] = useState(false);

  async function kirim(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setPesan({ ok: false, teks: "Pilih berkas gambar." });
    setKerja(true);
    setPesan(null);
    try {
      const blob = await kecilkan(file, maksPx);
      setPratinjau(URL.createObjectURL(blob));
      const r = await fetch(`/api/admin/foto/${id}`, { method: "PUT", headers: { "Content-Type": blob.type }, body: blob });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.galat ?? "Gagal mengunggah.");
      setPesan({ ok: true, teks: `Tersimpan. Dibuat ${j.lebar?.length ?? 1} ukuran WebP (${Math.round((j.bytes ?? blob.size) / 1024)} KB total).` });
      router.refresh();
    } catch (e) {
      setPratinjau(null);
      setPesan({ ok: false, teks: e instanceof Error ? e.message : "Gagal mengunggah." });
    } finally {
      setKerja(false);
      if (input.current) input.current.value = "";
    }
  }

  async function reset() {
    setKerja(true);
    setPesan(null);
    try {
      const r = await fetch(`/api/admin/foto/${id}`, { method: "DELETE" });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.galat ?? "Gagal menghapus.");
      setPratinjau(null);
      setYakin(false);
      setPesan({ ok: true, teks: "Kembali ke gambar bawaan." });
      router.refresh();
    } catch (e) {
      setPesan({ ok: false, teks: e instanceof Error ? e.message : "Gagal menghapus." });
    } finally {
      setKerja(false);
    }
  }

  const lepas = (e: DragEvent) => {
    e.preventDefault();
    setSeret(false);
    void kirim(e.dataTransfer.files[0]);
  };
  const tampil = pratinjau ?? url;

  return (
    <article className="adm-slot" data-slot={id}>
      <div
        className={`adm-prev${seret ? " drag" : ""}`}
        style={{ aspectRatio: rasio }}
        onDragOver={(e) => { e.preventDefault(); setSeret(true); }}
        onDragLeave={() => setSeret(false)}
        onDrop={lepas}
      >
        <div className="foto">{bawaan}</div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {tampil && <img className="real" src={tampil} alt={`Foto ${label}`} />}
        {kerja && <div className="adm-busy">Memproses...</div>}
      </div>
      <h3>{label}</h3>
      <p className="hint">{petunjuk}</p>
      <p className="adm-meta">{url ? info : "Memakai gambar bawaan"}</p>
      <div className="adm-act">
        <input ref={input} id={`f-${id}`} type="file" accept="image/*" hidden onChange={(e) => void kirim(e.target.files?.[0])} />
        <button type="button" className="adm-btn main" disabled={kerja} onClick={() => input.current?.click()}>
          {url ? "Ganti foto" : "Unggah foto"}
        </button>
        {url && !yakin && (
          <button type="button" className="adm-btn" disabled={kerja} onClick={() => setYakin(true)}>Kembalikan ke bawaan</button>
        )}
        {url && yakin && (
          <>
            <button type="button" className="adm-btn danger" disabled={kerja} onClick={reset}>Ya, hapus foto</button>
            <button type="button" className="adm-btn" onClick={() => setYakin(false)}>Batal</button>
          </>
        )}
      </div>
      <p className={`adm-msg${pesan && !pesan.ok ? " bad" : ""}`} role="status" aria-live="polite">{pesan?.teks}</p>
    </article>
  );
}
