import { DEFAULT_TEKS } from "./config";

/** Pengaturan situs yang sudah siap pakai (hasil gabungan bawaan dan database). Aman dipakai di browser. */
export interface Pengaturan {
  wa: string;
  waTampil: string;
  ig: string;
  alamat: [string, string];
  /** Jam [buka, tutup] dalam menit sejak tengah malam, per hari (0 = Minggu). */
  jam: Record<number, [number, number]>;
  jamTeks: [string, string][];
  promo: string;
  heroJudul: string;
  heroSub: string;
  introJudul: string;
  introTeks: string;
  bandJudul: string;
  bandTeks: string;
  tentangLead: string;
}

export interface Kolom {
  kunci: string;
  label: string;
  jenis: "teks" | "panjang" | "jam" | "wa" | "ig";
  maks: number;
  petunjuk?: string;
}

export interface KelompokKolom {
  judul: string;
  kolom: Kolom[];
}

export const KELOMPOK: KelompokKolom[] = [
  {
    judul: "Kontak",
    kolom: [
      { kunci: "wa", label: "Nomor WhatsApp", jenis: "wa", maks: 20, petunjuk: "Contoh: 0813 4355 3656. Dipakai untuk semua tombol pesan." },
      { kunci: "ig", label: "Instagram", jenis: "ig", maks: 60, petunjuk: "Cukup nama akun, misalnya @kopiku. Kosongkan bila belum ada." },
      { kunci: "alamat1", label: "Alamat, baris 1", jenis: "teks", maks: 80, petunjuk: "Nama jalan dan nomor." },
      { kunci: "alamat2", label: "Alamat, baris 2", jenis: "teks", maks: 80, petunjuk: "Kota atau kecamatan." },
    ],
  },
  {
    judul: "Jam buka",
    kolom: [
      { kunci: "bukaKerja", label: "Senin sampai Jumat: buka", jenis: "jam", maks: 5 },
      { kunci: "tutupKerja", label: "Senin sampai Jumat: tutup", jenis: "jam", maks: 5 },
      { kunci: "bukaAkhir", label: "Sabtu dan Minggu: buka", jenis: "jam", maks: 5 },
      { kunci: "tutupAkhir", label: "Sabtu dan Minggu: tutup", jenis: "jam", maks: 5 },
    ],
  },
  {
    judul: "Banner promo",
    kolom: [{ kunci: "promo", label: "Teks banner", jenis: "teks", maks: 90, petunjuk: "Tampil di paling atas semua halaman. Kosongkan untuk menyembunyikan banner." }],
  },
  {
    judul: "Beranda",
    kolom: [
      { kunci: "heroJudul", label: "Judul besar", jenis: "teks", maks: 60 },
      { kunci: "heroSub", label: "Kalimat di bawah judul", jenis: "teks", maks: 120 },
      { kunci: "introJudul", label: "Judul pengantar", jenis: "teks", maks: 80 },
      { kunci: "introTeks", label: "Teks pengantar", jenis: "panjang", maks: 400 },
      { kunci: "bandJudul", label: "Judul foto lebar", jenis: "teks", maks: 50 },
      { kunci: "bandTeks", label: "Teks foto lebar", jenis: "teks", maks: 120 },
    ],
  },
  {
    judul: "Halaman Tentang",
    kolom: [{ kunci: "tentangLead", label: "Paragraf pembuka", jenis: "panjang", maks: 500 }],
  },
];

export const SEMUA_KUNCI: string[] = KELOMPOK.flatMap((g) => g.kolom.map((k) => k.kunci));

const menit = (hhmm: string): number => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
const tampilJam = (m: number): string => `${String(Math.floor(m / 60)).padStart(2, "0")}.${String(m % 60).padStart(2, "0")}`;

/** "0813 4355 3656" atau "+62 813..." menjadi "62813..." */
export function normalisasiWa(masukan: string): string | null {
  let d = masukan.replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  else if (d.startsWith("8")) d = "62" + d;
  return /^62\d{8,13}$/.test(d) ? d : null;
}

export function tampilWa(wa: string): string {
  const lokal = "0" + wa.slice(2);
  return [lokal.slice(0, 4), lokal.slice(4, 8), lokal.slice(8)].filter(Boolean).join("-");
}

export function normalisasiIg(masukan: string): string | null {
  const t = masukan.trim();
  if (!t) return "";
  const akun = t.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/^@/, "").replace(/\/.*$/, "");
  return /^[A-Za-z0-9._]{1,30}$/.test(akun) ? `https://instagram.com/${akun}` : null;
}

/** Menggabungkan nilai bawaan dengan nilai dari database. */
export function bangunPengaturan(dariDb: Record<string, string>): Pengaturan {
  const v = (k: string) => (dariDb[k] ?? "").trim() || DEFAULT_TEKS[k];
  const wa = normalisasiWa(v("wa")) ?? normalisasiWa(DEFAULT_TEKS.wa)!;
  const kerja: [number, number] = [menit(v("bukaKerja")), menit(v("tutupKerja"))];
  const akhir: [number, number] = [menit(v("bukaAkhir")), menit(v("tutupAkhir"))];
  return {
    wa,
    waTampil: tampilWa(wa),
    ig: normalisasiIg(v("ig")) ?? "",
    alamat: [v("alamat1"), v("alamat2")],
    jam: { 0: akhir, 1: kerja, 2: kerja, 3: kerja, 4: kerja, 5: kerja, 6: akhir },
    jamTeks: [
      ["Senin sampai Jumat", `${tampilJam(kerja[0])} – ${tampilJam(kerja[1])}`],
      ["Sabtu dan Minggu", `${tampilJam(akhir[0])} – ${tampilJam(akhir[1])}`],
    ],
    promo: (dariDb.promo ?? "").trim(),
    heroJudul: v("heroJudul"),
    heroSub: v("heroSub"),
    introJudul: v("introJudul"),
    introTeks: v("introTeks"),
    bandJudul: v("bandJudul"),
    bandTeks: v("bandTeks"),
    tentangLead: v("tentangLead"),
  };
}

/** Memeriksa isian formulir admin. Kolom kosong berarti "pakai bawaan". */
export function validasiTeks(form: FormData): { nilai: Record<string, string> } | { galat: string } {
  const nilai: Record<string, string> = {};
  for (const g of KELOMPOK) {
    for (const k of g.kolom) {
      const mentah = String(form.get(k.kunci) ?? "").replace(/\s+\n/g, "\n").trim();
      if (mentah.length > k.maks) return { galat: `${k.label}: maksimal ${k.maks} karakter.` };
      let isi = mentah;
      if (isi) {
        if (k.jenis === "wa") {
          const wa = normalisasiWa(isi);
          if (!wa) return { galat: `${k.label}: nomor tidak valid. Contoh: 0813 4355 3656.` };
          isi = wa;
        } else if (k.jenis === "ig") {
          const ig = normalisasiIg(isi);
          if (ig === null) return { galat: `${k.label}: nama akun tidak valid.` };
          isi = ig;
        } else if (k.jenis === "jam") {
          if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(isi)) return { galat: `${k.label}: jam tidak valid.` };
        } else if (k.jenis === "teks") {
          isi = isi.replace(/\s*\n\s*/g, " ");
        }
      }
      nilai[k.kunci] = isi;
    }
  }
  for (const [b, t, nama] of [["bukaKerja", "tutupKerja", "Senin sampai Jumat"], ["bukaAkhir", "tutupAkhir", "Sabtu dan Minggu"]] as const) {
    const buka = nilai[b] || DEFAULT_TEKS[b];
    const tutup = nilai[t] || DEFAULT_TEKS[t];
    if (menit(tutup) <= menit(buka)) return { galat: `${nama}: jam tutup harus lebih akhir dari jam buka.` };
  }
  return { nilai };
}
