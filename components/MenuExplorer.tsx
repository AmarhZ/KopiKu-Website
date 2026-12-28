"use client";

import { useEffect, useMemo, useState } from "react";
import type { Kategori, MenuItem } from "@/lib/menu";
import type { FotoRef } from "@/lib/foto-store-klien";
import { rupiah } from "@/lib/format";
import { slotMenu } from "@/lib/slots";
import { AddButton } from "./AddButton";
import { MenuCard } from "./MenuCard";

type Kat = "semua" | Kategori;
type Tampilan = "foto" | "harga";
type Saring = "panas" | "dingin" | "tanpasusu" | "veg" | "manis";

const SARINGAN: { id: Saring; label: string }[] = [
  { id: "panas", label: "Panas" },
  { id: "dingin", label: "Dingin" },
  { id: "tanpasusu", label: "Tanpa susu" },
  { id: "veg", label: "Vegetarian" },
  { id: "manis", label: "Manis" },
];

const KELOMPOK: { judul: string; kategori: Kategori }[] = [
  { judul: "Minuman", kategori: "minuman" },
  { judul: "Makanan", kategori: "makanan" },
];

function cocok(m: MenuItem, kat: Kat, q: string, on: Saring[]): boolean {
  if (kat !== "semua" && m.kategori !== kat) return false;
  if (q && !`${m.nama} ${m.deskripsi}`.toLowerCase().includes(q)) return false;
  if (on.includes("panas") && !(m.suhu === "panas" || m.suhu === "keduanya")) return false;
  if (on.includes("dingin") && !(m.suhu === "dingin" || m.suhu === "keduanya")) return false;
  if (on.includes("tanpasusu") && m.susu) return false;
  if (on.includes("veg") && !m.vegetarian) return false;
  if (on.includes("manis") && !m.manis) return false;
  return true;
}

export function MenuExplorer({ menu, fotos }: { menu: MenuItem[]; fotos: Record<string, FotoRef> }) {
  const [kat, setKat] = useState<Kat>("semua");
  const [tampilan, setTampilan] = useState<Tampilan>("foto");
  const [q, setQ] = useState("");
  const [on, setOn] = useState<Saring[]>([]);

  // Tautan seperti /menu#harga atau /menu#minuman langsung membuka tampilan yang sesuai.
  useEffect(() => {
    const baca = () => {
      const h = location.hash.slice(1);
      setTampilan(h === "harga" ? "harga" : "foto");
      if (h === "minuman" || h === "makanan") setKat(h);
    };
    baca();
    addEventListener("hashchange", baca);
    return () => removeEventListener("hashchange", baca);
  }, []);

  const daftar = useMemo(() => menu.filter((m) => cocok(m, kat, q.trim().toLowerCase(), on)), [menu, kat, q, on]);
  const toggle = (s: Saring) => setOn((c) => (c.includes(s) ? c.filter((x) => x !== s) : [...c, s]));
  const reset = () => { setKat("semua"); setQ(""); setOn([]); };

  return (
    <>
      <div className="filters">
        <div className="tools">
          <input className="search" id="q" type="search" placeholder="Cari menu, misalnya latte" aria-label="Cari menu" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="tabs" role="group" aria-label="Tampilan">
            <button type="button" aria-pressed={tampilan === "foto"} onClick={() => setTampilan("foto")}>Bergambar</button>
            <button type="button" aria-pressed={tampilan === "harga"} onClick={() => setTampilan("harga")}>Daftar harga</button>
          </div>
        </div>
        <div className="tabs" role="group" aria-label="Kategori">
          {(["semua", "minuman", "makanan"] as const).map((k) => (
            <button key={k} type="button" aria-pressed={kat === k} onClick={() => setKat(k)}>
              {k[0].toUpperCase() + k.slice(1)}
            </button>
          ))}
        </div>
        <div className="tabs" role="group" aria-label="Saring lebih rinci">
          {SARINGAN.map((s) => (
            <button key={s.id} type="button" className="chip" aria-pressed={on.includes(s.id)} onClick={() => toggle(s.id)}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <p className="count" aria-live="polite">{daftar.length} dari {menu.length} menu</p>

      {daftar.length === 0 && (
        <div className="empty">
          <h3>Tidak ada menu yang cocok</h3>
          <p className="lead">Coba kata kunci lain atau kurangi saringan.</p>
          <button className="btn" type="button" onClick={reset}>Atur ulang</button>
        </div>
      )}

      {daftar.length > 0 && tampilan === "foto" && (
        <div className="grid">
          {daftar.map((m) => <MenuCard key={m.id} item={m} src={fotos[slotMenu(m.id)]} />)}
        </div>
      )}

      {daftar.length > 0 && tampilan === "harga" && (
        <div className="board">
          {KELOMPOK.map((g) => ({ ...g, isi: daftar.filter((m) => m.kategori === g.kategori) }))
            .filter((g) => g.isi.length > 0)
            .map((g) => (
              <div key={g.kategori}>
                <h3>{g.judul}</h3>
                <ul>
                  {g.isi.map((m) => (
                    <li key={m.id} className={m.habis ? "sold" : undefined}>
                      <span>
                        {m.nama}
                        {m.habis && <> <span className="b out">Habis</span></>}
                        {(m.label ?? []).map((t) => <span key={t}> <span className="b">{t}</span></span>)}
                      </span>
                      <i />
                      <span className="price">{rupiah(m.harga)}</span>
                      {!m.habis && <AddButton item={m} mini />}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
        </div>
      )}
    </>
  );
}
