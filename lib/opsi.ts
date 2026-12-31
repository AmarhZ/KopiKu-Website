import type { MenuItem } from "./menu";

/** Satu pilihan, misalnya "Besar" dengan tambahan Rp 6.000. */
export interface Pilihan {
  id: string;
  nama: string;
  tambah: number;
}

/** Satu kelompok pilihan pada sebuah menu, misalnya "Ukuran" atau "Tambahan". */
export interface GrupOpsi {
  id: string;
  nama: string;
  wajib: boolean;
  /** 1 = pilih satu (tombol bulat). Lebih dari 1 = boleh pilih beberapa sampai batas ini. */
  maks: number;
  pilihan: Pilihan[];
}

export const BATAS = { grup: 6, pilihan: 12, nama: 30, tambah: 200_000 } as const;

export const slug = (s: string): string =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24);

/**
 * Baris pesanan disimpan sebagai kunci teks: "<menu>" atau "<menu>~<pilihan>.<pilihan>".
 * Id menu dan id pilihan hanya berisi huruf kecil, angka, "-" dan "_", jadi "~" dan "." aman sebagai pemisah.
 */
export const kunciBaris = (id: string, pilih: string[] = []): string => (pilih.length > 0 ? `${id}~${[...pilih].sort().join(".")}` : id);

export function urai(kunci: string): { id: string; pilih: string[] } {
  const [id, sisa = ""] = kunci.split("~");
  return { id, pilih: sisa ? sisa.split(".") : [] };
}

export type HasilBaris = { ok: true; tambah: number; nama: string[]; unit: number } | { ok: false; galat: string };

/** Memeriksa pilihan untuk sebuah menu dan menghitung harga satuannya. Dipakai di browser dan di server. */
export function hitungBaris(m: MenuItem, pilih: string[]): HasilBaris {
  const grup = m.opsi ?? [];
  const peta = new Map<string, { g: GrupOpsi; p: Pilihan }>();
  for (const g of grup) for (const p of g.pilihan) peta.set(p.id, { g, p });
  const perGrup = new Map<string, number>();
  const nama: string[] = [];
  let tambah = 0;
  if (new Set(pilih).size !== pilih.length) return { ok: false, galat: "Pilihan ganda." };
  for (const id of pilih) {
    const x = peta.get(id);
    if (!x) return { ok: false, galat: `Pilihan untuk ${m.nama} sudah berubah.` };
    perGrup.set(x.g.id, (perGrup.get(x.g.id) ?? 0) + 1);
    tambah += x.p.tambah;
  }
  for (const g of grup) {
    const n = perGrup.get(g.id) ?? 0;
    if (g.wajib && n === 0) return { ok: false, galat: `Pilih ${g.nama.toLowerCase()} untuk ${m.nama}.` };
    if (n > g.maks) return { ok: false, galat: `${g.nama} untuk ${m.nama}: maksimal ${g.maks} pilihan.` };
  }
  // Nama pilihan mengikuti urutan kelompok di menu supaya tampilannya konsisten.
  for (const g of grup) for (const p of g.pilihan) if (pilih.includes(p.id)) nama.push(p.nama);
  return { ok: true, tambah, nama, unit: m.harga + tambah };
}

/**
 * Mengubah teks dari admin menjadi kelompok pilihan. Satu kelompok per baris:
 *   Ukuran | wajib | 1 : Reguler, Besar +6000
 *   Tambahan | opsional | 3 : Shot espresso +8000, Susu oat +8000
 */
export function bacaOpsi(teks: string): { opsi: GrupOpsi[] } | { galat: string } {
  const baris = teks.split(/\r?\n/).map((b) => b.trim()).filter(Boolean);
  if (baris.length > BATAS.grup) return { galat: `Maksimal ${BATAS.grup} kelompok pilihan.` };
  const opsi: GrupOpsi[] = [];
  const idGrup = new Set<string>();
  for (const [n, b] of baris.entries()) {
    const nomor = `Baris ${n + 1}: `;
    const titik = b.indexOf(":");
    if (titik < 0) return { galat: `${nomor}tulis dengan format "Nama | wajib | 1 : Pilihan, Pilihan +harga".` };
    const kepala = b.slice(0, titik).split("|").map((x) => x.trim());
    if (kepala.length !== 3) return { galat: `${nomor}bagian kiri harus "Nama | wajib atau opsional | jumlah maksimal".` };
    const [nama, w, mk] = kepala;
    if (!nama || nama.length > BATAS.nama) return { galat: `${nomor}nama kelompok wajib diisi, maksimal ${BATAS.nama} karakter.` };
    if (!/^(wajib|opsional)$/i.test(w)) return { galat: `${nomor}tulis "wajib" atau "opsional".` };
    if (!/^\d{1,2}$/.test(mk) || Number(mk) < 1) return { galat: `${nomor}jumlah maksimal harus angka 1 atau lebih.` };
    const id = slug(nama);
    if (!id || idGrup.has(id)) return { galat: `${nomor}nama kelompok tidak boleh kembar.` };
    idGrup.add(id);
    const daftar = b.slice(titik + 1).split(",").map((x) => x.trim()).filter(Boolean);
    if (daftar.length === 0) return { galat: `${nomor}isi minimal satu pilihan.` };
    if (daftar.length > BATAS.pilihan) return { galat: `${nomor}maksimal ${BATAS.pilihan} pilihan.` };
    const pilihan: Pilihan[] = [];
    const idPilihan = new Set<string>();
    for (const d of daftar) {
      const m = /^(.*?)(?:\s*\+\s*([\d.]+))?$/.exec(d);
      const nm = (m?.[1] ?? "").trim();
      const tambah = m?.[2] ? Number(m[2].replace(/\./g, "")) : 0;
      if (!nm || nm.length > BATAS.nama) return { galat: `${nomor}nama pilihan wajib diisi, maksimal ${BATAS.nama} karakter.` };
      if (nm.includes("+")) return { galat: `${nomor}tambahan harga "${nm}" tidak valid. Tulis angka saja setelah tanda +, misalnya +6000.` };
      if (!Number.isInteger(tambah) || tambah < 0 || tambah > BATAS.tambah) return { galat: `${nomor}tambahan harga "${nm}" tidak valid (0 sampai ${BATAS.tambah}).` };
      const pid = slug(nm);
      if (!pid || idPilihan.has(pid)) return { galat: `${nomor}nama pilihan tidak boleh kembar ("${nm}").` };
      idPilihan.add(pid);
      pilihan.push({ id: `${id}_${pid}`, nama: nm, tambah });
    }
    const maks = Math.min(Number(mk), pilihan.length);
    opsi.push({ id, nama, wajib: /^wajib$/i.test(w), maks, pilihan });
  }
  return { opsi };
}

/** Kebalikan dari bacaOpsi, untuk mengisi kolom teks di admin. */
export function tulisOpsi(opsi: GrupOpsi[] | undefined): string {
  return (opsi ?? [])
    .map((g) => `${g.nama} | ${g.wajib ? "wajib" : "opsional"} | ${g.maks} : ${g.pilihan.map((p) => p.nama + (p.tambah > 0 ? ` +${p.tambah}` : "")).join(", ")}`)
    .join("\n");
}
