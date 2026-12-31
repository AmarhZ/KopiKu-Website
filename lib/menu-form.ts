import type { Kategori, Suhu } from "./menu";
import type { DataMenu } from "./menu-store";
import { bacaOpsi } from "./opsi";

const KATEGORI: Kategori[] = ["minuman", "makanan"];
const SUHU: Suhu[] = ["panas", "dingin", "keduanya", "-"];

/** Memeriksa isian formulir menu dari admin. */
export function validasiMenu(f: FormData): { data: DataMenu } | { galat: string } {
  const nama = String(f.get("nama") ?? "").trim();
  if (!nama || nama.length > 60) return { galat: "Nama wajib diisi, maksimal 60 karakter." };
  const kategori = String(f.get("kategori")) as Kategori;
  if (!KATEGORI.includes(kategori)) return { galat: "Pilih kategori." };
  const hargaTeks = String(f.get("harga") ?? "").replace(/[.\s]/g, "");
  if (!/^\d{1,8}$/.test(hargaTeks)) return { galat: "Harga harus berupa angka, misalnya 28000." };
  const harga = Number(hargaTeks);
  const deskripsi = String(f.get("deskripsi") ?? "").trim();
  if (deskripsi.length > 300) return { galat: "Penjelasan maksimal 300 karakter." };
  const catatan = String(f.get("catatan") ?? "").trim();
  if (catatan.length > 80) return { galat: "Catatan maksimal 80 karakter." };
  const suhu = String(f.get("suhu") ?? "-") as Suhu;
  if (!SUHU.includes(suhu)) return { galat: "Pilihan suhu tidak valid." };
  const label = String(f.get("label") ?? "").split(",").map((t) => t.trim()).filter(Boolean);
  if (label.length > 3 || label.some((t) => t.length > 20)) return { galat: "Label: maksimal 3, tiap label maksimal 20 karakter, pisahkan dengan koma." };
  const o = bacaOpsi(String(f.get("opsi") ?? ""));
  if ("galat" in o) return { galat: o.galat };
  const cb = (k: string) => f.get(k) === "on";
  return {
    data: {
      nama, kategori, harga, deskripsi, catatan, suhu: kategori === "makanan" && suhu === "keduanya" ? "-" : suhu,
      susu: cb("susu"), vegetarian: cb("vegetarian"), manis: cb("manis"), pedas: cb("pedas"), favorit: cb("favorit"),
      ...(label.length > 0 && { label }),
      ...(o.opsi.length > 0 && { opsi: o.opsi }),
    },
  };
}
