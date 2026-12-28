export type Kategori = "minuman" | "makanan";
export type Suhu = "panas" | "dingin" | "keduanya" | "-";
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
  /** Isi true untuk menandai menu yang sedang habis. */
  habis?: boolean;
}

/** Menu awal. Setelah admin pertama kali menyunting menu, daftar di database yang dipakai. */
export const MENU_BAWAAN: MenuItem[] = [
  { id: "cream", nama: "Gula Aren Cengkih Latte", kategori: "minuman", harga: 38000, deskripsi: "Menu bulan ini. Espresso, susu, sirup gula aren berbumbu, dan krim kocok.", catatan: "Panas atau dingin", warna: "#2f5140", suhu: "keduanya", susu: true, vegetarian: true, manis: true, label: ["Baru"] },
  { id: "latte", nama: "Caffè Latte", kategori: "minuman", harga: 30000, deskripsi: "Espresso dengan susu bertekstur lembut. Ringan dan creamy, cocok untuk teman kerja.", catatan: "Panas atau dingin", warna: "#c9d3bd", suhu: "keduanya", susu: true, vegetarian: true },
  { id: "black", nama: "Americano", kategori: "minuman", harga: 24000, deskripsi: "Dua shot espresso dan air panas. Rasanya bersih dengan sisa cokelat hitam.", catatan: "Panas atau dingin", warna: "#e7b9a4", suhu: "keduanya", susu: false, vegetarian: true },
  { id: "iced", favorit: true, nama: "Es Kopi Susu KopiKu", kategori: "minuman", harga: 28000, deskripsi: "Kopi, susu segar, dan gula aren di atas es batu. Favorit siang hari.", catatan: "Paling laris", warna: "#f4d67c", suhu: "dingin", susu: true, vegetarian: true, manis: true, label: ["Terlaris"] },
  { id: "matcha", favorit: true, nama: "Matcha Latte", kategori: "minuman", harga: 35000, deskripsi: "Bubuk matcha dikocok per gelas lalu dituang susu. Gurih, sedikit pahit, tidak enek.", catatan: "Panas atau dingin", warna: "#e9ddd0", suhu: "keduanya", susu: true, vegetarian: true },
  { id: "choco", favorit: true, nama: "Cokelat Klasik", kategori: "minuman", harga: 32000, deskripsi: "Cokelat hitam leleh dengan susu hangat dan taburan bubuk kakao.", catatan: "Tanpa kafein tambahan", warna: "#a9c0c9", suhu: "keduanya", susu: true, vegetarian: true, manis: true },
  { id: "tea", nama: "Lemon Tea Segar", kategori: "minuman", harga: 22000, deskripsi: "Teh hitam seduh dingin, perasan lemon, dan daun mint.", catatan: "Dingin", warna: "#8fae8b", suhu: "dingin", susu: false, vegetarian: true, manis: true },
  { id: "croissant", favorit: true, nama: "Croissant Mentega", kategori: "makanan", harga: 27000, deskripsi: "Berlapis renyah di luar, lembut di dalam. Dipanggang setiap pagi.", catatan: "Dipanggang pagi", warna: "#3f5f73", suhu: "-", susu: true, vegetarian: true },
  { id: "avo", favorit: true, nama: "Roti Panggang Alpukat", kategori: "makanan", harga: 42000, deskripsi: "Roti sourdough, alpukat tumbuk, tomat ceri berbumbu, dan telur.", catatan: "Vegetarian", warna: "#d98f6c", suhu: "-", susu: false, vegetarian: true },
  { id: "berry", nama: "Toast Stroberi Keju", kategori: "makanan", harga: 39000, deskripsi: "Roti panggang dengan olesan keju krim buatan sendiri, stroberi, dan madu.", catatan: "Manis", warna: "#b9cdbb", suhu: "-", susu: true, vegetarian: true, manis: true },
  { id: "pancake", nama: "Pancake Pisang", kategori: "makanan", harga: 45000, deskripsi: "Tiga lapis pancake, irisan pisang, mentega, dan sirup gula aren.", catatan: "Porsi besar", warna: "#6e8a6a", suhu: "-", susu: true, vegetarian: true, manis: true },
  { id: "nasi", nama: "Nasi Goreng KopiKu", kategori: "makanan", harga: 48000, deskripsi: "Nasi goreng bumbu rumahan dengan telur mata sapi, mentimun, dan tomat.", catatan: "Bisa pedas", warna: "#27443a", suhu: "-", susu: false, vegetarian: false, pedas: true },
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
