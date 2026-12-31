export type Kategori = "minuman" | "makanan";
export type Suhu = "panas" | "dingin" | "keduanya" | "-";
import type { GrupOpsi } from "./opsi";

export type MenuId = string;

export interface MenuItem {
  /** Kode unik. Foto menu disimpan di slot "menu-<id>". */
  id: MenuId;
  nama: string;
  kategori: Kategori;
  harga: number;
  deskripsi: string;
  catatan: string;
  /** Warna latar ilustrasi. */
  warna: string;
  suhu: Suhu;
  susu: boolean;
  vegetarian: boolean;
  manis?: boolean;
  pedas?: boolean;
  /** Label di pojok gambar, misalnya "Baru" atau "Terlaris". */
  label?: string[];
  /** Tampil di bagian "Menu favorit" beranda. */
  favorit?: boolean;
  /** Pilihan yang harus atau boleh dipilih pembeli, misalnya ukuran dan tambahan. */
  opsi?: GrupOpsi[];
  /** Isi true untuk menandai menu yang sedang habis. */
  habis?: boolean;
}

const pil = (id: string, nama: string, tambah = 0) => ({ id, nama, tambah });
const SUHU_OPSI: GrupOpsi = { id: "suhu", nama: "Suhu", wajib: true, maks: 1, pilihan: [pil("suhu_dingin", "Dingin"), pil("suhu_panas", "Panas")] };
const UKURAN_OPSI: GrupOpsi = { id: "ukuran", nama: "Ukuran", wajib: true, maks: 1, pilihan: [pil("ukuran_reguler", "Reguler"), pil("ukuran_besar", "Besar", 6000)] };
const GULA_OPSI: GrupOpsi = { id: "gula", nama: "Gula", wajib: true, maks: 1, pilihan: [pil("gula_normal", "Normal"), pil("gula_kurang", "Kurang manis"), pil("gula_tanpa", "Tanpa gula")] };
const tambahan = (...p: ReturnType<typeof pil>[]): GrupOpsi => ({ id: "tambahan", nama: "Tambahan", wajib: false, maks: p.length, pilihan: p.map((x) => ({ ...x, id: `tambahan_${x.id}` })) });

/** Menu awal. Setelah admin pertama kali menyunting menu, daftar di database yang dipakai. */
export const MENU_BAWAAN: MenuItem[] = [
  { id: "cream", nama: "Gula Aren Cengkih Latte", kategori: "minuman", harga: 38000, deskripsi: "Menu bulan ini. Espresso, susu, sirup gula aren berbumbu, dan krim kocok.", catatan: "Panas atau dingin", warna: "#2f5140", suhu: "keduanya", susu: true, vegetarian: true, manis: true, label: ["Baru"], opsi: [SUHU_OPSI, UKURAN_OPSI, tambahan(pil("shot", "Shot espresso", 8000), pil("oat", "Susu oat", 8000))] },
  { id: "latte", nama: "Caffè Latte", kategori: "minuman", harga: 30000, deskripsi: "Espresso dengan susu bertekstur lembut. Ringan dan creamy, cocok untuk teman kerja.", catatan: "Panas atau dingin", warna: "#c9d3bd", suhu: "keduanya", susu: true, vegetarian: true, opsi: [SUHU_OPSI, UKURAN_OPSI, GULA_OPSI, tambahan(pil("shot", "Shot espresso", 8000), pil("oat", "Susu oat", 8000))] },
  { id: "black", nama: "Americano", kategori: "minuman", harga: 24000, deskripsi: "Dua shot espresso dan air panas. Rasanya bersih dengan sisa cokelat hitam.", catatan: "Panas atau dingin", warna: "#e7b9a4", suhu: "keduanya", susu: false, vegetarian: true, opsi: [SUHU_OPSI, UKURAN_OPSI, tambahan(pil("shot", "Shot espresso", 8000))] },
  { id: "iced", favorit: true, nama: "Es Kopi Susu KopiKu", kategori: "minuman", harga: 28000, deskripsi: "Kopi, susu segar, dan gula aren di atas es batu. Favorit siang hari.", catatan: "Paling laris", warna: "#f4d67c", suhu: "dingin", susu: true, vegetarian: true, manis: true, label: ["Terlaris"], opsi: [UKURAN_OPSI, GULA_OPSI, tambahan(pil("shot", "Shot espresso", 8000), pil("oat", "Susu oat", 8000))] },
  { id: "matcha", favorit: true, nama: "Matcha Latte", kategori: "minuman", harga: 35000, deskripsi: "Bubuk matcha dikocok per gelas lalu dituang susu. Gurih, sedikit pahit, tidak enek.", catatan: "Panas atau dingin", warna: "#e9ddd0", suhu: "keduanya", susu: true, vegetarian: true, opsi: [SUHU_OPSI, UKURAN_OPSI, GULA_OPSI, tambahan(pil("oat", "Susu oat", 8000))] },
  { id: "choco", favorit: true, nama: "Cokelat Klasik", kategori: "minuman", harga: 32000, deskripsi: "Cokelat hitam leleh dengan susu hangat dan taburan bubuk kakao.", catatan: "Tanpa kafein tambahan", warna: "#a9c0c9", suhu: "keduanya", susu: true, vegetarian: true, manis: true, opsi: [SUHU_OPSI, UKURAN_OPSI, tambahan(pil("krim", "Krim kocok", 5000))] },
  { id: "tea", nama: "Lemon Tea Segar", kategori: "minuman", harga: 22000, deskripsi: "Teh hitam seduh dingin, perasan lemon, dan daun mint.", catatan: "Dingin", warna: "#8fae8b", suhu: "dingin", susu: false, vegetarian: true, manis: true, opsi: [UKURAN_OPSI, GULA_OPSI] },
  { id: "croissant", favorit: true, nama: "Croissant Mentega", kategori: "makanan", harga: 27000, deskripsi: "Berlapis renyah di luar, lembut di dalam. Dipanggang setiap pagi.", catatan: "Dipanggang pagi", warna: "#3f5f73", suhu: "-", susu: true, vegetarian: true },
  { id: "avo", favorit: true, nama: "Roti Panggang Alpukat", kategori: "makanan", harga: 42000, deskripsi: "Roti sourdough, alpukat tumbuk, tomat ceri berbumbu, dan telur.", catatan: "Vegetarian", warna: "#d98f6c", suhu: "-", susu: false, vegetarian: true, opsi: [tambahan(pil("telur", "Telur ekstra", 7000))] },
  { id: "berry", nama: "Toast Stroberi Keju", kategori: "makanan", harga: 39000, deskripsi: "Roti panggang dengan olesan keju krim buatan sendiri, stroberi, dan madu.", catatan: "Manis", warna: "#b9cdbb", suhu: "-", susu: true, vegetarian: true, manis: true },
  { id: "pancake", nama: "Pancake Pisang", kategori: "makanan", harga: 45000, deskripsi: "Tiga lapis pancake, irisan pisang, mentega, dan sirup gula aren.", catatan: "Porsi besar", warna: "#6e8a6a", suhu: "-", susu: true, vegetarian: true, manis: true },
  { id: "nasi", nama: "Nasi Goreng KopiKu", kategori: "makanan", harga: 48000, deskripsi: "Nasi goreng bumbu rumahan dengan telur mata sapi, mentimun, dan tomat.", catatan: "Bisa pedas", warna: "#27443a", suhu: "-", susu: false, vegetarian: false, pedas: true, opsi: [{ id: "pedas", nama: "Level pedas", wajib: true, maks: 1, pilihan: [pil("pedas_tidak", "Tidak pedas"), pil("pedas_sedang", "Sedang"), pil("pedas_pedas", "Pedas")] }, tambahan(pil("telur", "Telur ekstra", 7000))] },
  { id: "brownie", favorit: true, nama: "Brownies Cokelat", kategori: "makanan", harga: 29000, deskripsi: "Padat, lembap, dan bercokelat pekat dengan sedikit garam laut.", catatan: "Cocok dengan Americano", warna: "#efc9bd", suhu: "-", susu: true, vegetarian: true, manis: true },
];

export const cariMenu = (daftar: MenuItem[], id: string): MenuItem | undefined => daftar.find((x) => x.id === id);

/** Menu bawaan untuk id tertentu (dipakai gambar bawaan tempat foto). */
export const menuBawaan = (id: string): MenuItem => {
  const m = cariMenu(MENU_BAWAAN, id);
  if (!m) throw new Error(`Menu bawaan tidak ditemukan: ${id}`);
  return m;
};

/** Label yang tampil di pojok gambar. */
export function badgesOf(m: MenuItem): string[] {
  const b = [...(m.label ?? [])];
  if (m.vegetarian && m.kategori === "makanan") b.push("Vegetarian");
  if (m.pedas) b.push("Pedas");
  return b;
}
