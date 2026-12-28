import { menuBawaan, type MenuItem } from "./menu";
import type { SceneName } from "./illustrations";

/** Satu tempat foto di situs. Foto yang diunggah lewat admin menggantikan gambar bawaan. */
export type Bawaan =
  | { jenis: "scene"; name: SceneName; index: number }
  | { jenis: "menu"; item: MenuItem };

export type Grup = "beranda" | "menu" | "tentang";

export interface Slot {
  id: string;
  grup: Grup;
  label: string;
  /** Saran isi foto untuk admin. */
  petunjuk: string;
  /** Teks alternatif untuk pembaca layar. */
  alt: string;
  /** Rasio tampil, dipakai untuk pratinjau di admin. */
  rasio: string;
  /** Sisi terpanjang foto setelah dikecilkan di browser, dalam piksel. */
  maksPx: number;
  bawaan: Bawaan;
}

const scene = (name: SceneName, index: number): Bawaan => ({ jenis: "scene", name, index });
const dariMenu = (id: string): Bawaan => ({ jenis: "menu", item: menuBawaan(id) });

const BERANDA: Slot[] = [
  { id: "beranda-hero", grup: "beranda", label: "Foto utama (paling atas)", petunjuk: "Mendatar. Latte art di meja kayu dengan cahaya jendela. Bagian bawah foto tertutup teks, jadi taruh objek di tengah atau atas.", alt: "Latte art di atas meja kayu", rasio: "16 / 9", maksPx: 2400, bawaan: scene("bar", 1) },
  { id: "beranda-ruang", grup: "beranda", label: "Ruangan kafe (besar)", petunjuk: "Foto suasana ruangan, mendatar atau agak tinggi.", alt: "Ruangan kafe dekat jendela", rasio: "4 / 3", maksPx: 2000, bawaan: scene("win", 2) },
  { id: "beranda-bar", grup: "beranda", label: "Barista menyeduh", petunjuk: "Mendatar. Tangan barista dan peralatan seduh.", alt: "Barista menyeduh kopi di bar", rasio: "4 / 3", maksPx: 1600, bawaan: scene("bar", 3) },
  { id: "beranda-biji", grup: "beranda", label: "Biji kopi", petunjuk: "Mendatar. Biji kopi dari dekat.", alt: "Biji kopi pilihan", rasio: "4 / 3", maksPx: 1600, bawaan: scene("beans", 4) },
  { id: "beranda-meja", grup: "beranda", label: "Meja kerja", petunjuk: "Mendatar. Meja dengan laptop atau buku dan secangkir kopi.", alt: "Meja kerja dengan kopi", rasio: "4 / 3", maksPx: 1600, bawaan: scene("desk", 5) },
  { id: "beranda-eskopi", grup: "beranda", label: "Es kopi susu (mozaik)", petunjuk: "Mendatar. Segelas es kopi susu.", alt: "Es kopi susu", rasio: "4 / 3", maksPx: 1600, bawaan: dariMenu("iced") },
  { id: "beranda-sudut", grup: "beranda", label: "Sudut tenang", petunjuk: "Mendatar. Tanaman atau sudut baca.", alt: "Sudut tenang dengan tanaman", rasio: "4 / 3", maksPx: 1600, bawaan: scene("win", 6) },
  { id: "beranda-lebar", grup: "beranda", label: "Foto lebar (Diseduh saat dipesan)", petunjuk: "Mendatar. Barista menuang susu. Teks berada di sisi kiri, jadi objek sebaiknya di kanan.", alt: "Barista menuang susu ke dalam kopi", rasio: "16 / 9", maksPx: 2400, bawaan: scene("bar", 7) },
  { id: "beranda-dapur", grup: "beranda", label: "Dapur dan roti panggang", petunjuk: "Mendatar.", alt: "Dapur kami, roti dipanggang tiap pagi", rasio: "4 / 3", maksPx: 1600, bawaan: scene("desk", 8) },
  { id: "beranda-pelanggan", grup: "beranda", label: "Pelanggan menikmati kopi", petunjuk: "Mendatar. Pastikan orang di foto setuju fotonya dipasang.", alt: "Pelanggan menikmati kopi di sore hari", rasio: "4 / 3", maksPx: 1600, bawaan: scene("win", 9) },
];

const TENTANG: Slot[] = [
  { id: "tentang-seduh", grup: "tentang", label: "Halaman Tentang: diseduh saat dipesan", petunjuk: "Mendatar (4:3).", alt: "Es kopi susu diseduh saat dipesan", rasio: "4 / 3", maksPx: 1600, bawaan: dariMenu("iced") },
  { id: "tentang-dapur", grup: "tentang", label: "Halaman Tentang: dari dapur kami", petunjuk: "Mendatar (4:3).", alt: "Hidangan dari dapur KopiKu", rasio: "4 / 3", maksPx: 1600, bawaan: dariMenu("pancake") },
  { id: "galeri-1", grup: "tentang", label: "Galeri 1: Meja kerja", petunjuk: "Mendatar (4:3).", alt: "Meja kerja", rasio: "4 / 3", maksPx: 1600, bawaan: scene("desk", 0) },
  { id: "galeri-2", grup: "tentang", label: "Galeri 2: Bar kopi", petunjuk: "Mendatar (4:3).", alt: "Bar kopi", rasio: "4 / 3", maksPx: 1600, bawaan: scene("bar", 1) },
  { id: "galeri-3", grup: "tentang", label: "Galeri 3: Dekat jendela", petunjuk: "Mendatar (4:3).", alt: "Dekat jendela", rasio: "4 / 3", maksPx: 1600, bawaan: scene("win", 2) },
  { id: "galeri-4", grup: "tentang", label: "Galeri 4: Biji kopi pilihan", petunjuk: "Mendatar (4:3).", alt: "Biji kopi pilihan", rasio: "4 / 3", maksPx: 1600, bawaan: scene("beans", 3) },
];

export const GRUP_JUDUL: Record<Grup, string> = {
  beranda: "Beranda",
  menu: "Foto menu",
  tentang: "Tentang dan galeri",
};

/** Slot foto untuk satu menu. */
export const slotMenu = (id: string): string => `menu-${id}`;

export const slotDariMenu = (m: MenuItem): Slot => ({
  id: slotMenu(m.id),
  grup: "menu",
  label: m.nama,
  petunjuk: m.kategori === "minuman" ? "Tegak (4:5). Satu gelas, latar sederhana." : "Tegak (4:5). Satu porsi dari atas atau sudut 45 derajat.",
  alt: m.nama,
  rasio: "4 / 5",
  maksPx: 1600,
  bawaan: { jenis: "menu", item: m },
});

/** Semua slot untuk daftar menu tertentu. */
export const semuaSlot = (menu: MenuItem[]): Slot[] => [...BERANDA, ...menu.map(slotDariMenu), ...TENTANG];

export const slotStatis = (id: string): Slot | undefined => [...BERANDA, ...TENTANG].find((s) => s.id === id);

export const slotById = (id: string, menu: MenuItem[]): Slot | undefined =>
  slotStatis(id) ?? (id.startsWith("menu-") ? (() => { const m = menu.find((x) => `menu-${x.id}` === id); return m ? slotDariMenu(m) : undefined; })() : undefined);

