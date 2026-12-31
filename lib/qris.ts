/**
 * Utilitas QRIS (standar EMV QR dari Bank Indonesia).
 * QRIS di kartu atau stiker merchant adalah QRIS "statis" (tanpa nominal). Agar pembeli tidak perlu mengetik nominal,
 * kode statis diubah menjadi kode "dinamis": tag 01 menjadi 12, ditambah tag 54 (nominal), lalu CRC dihitung ulang.
 * Merchant, NMID, dan tujuan dana tidak berubah. Berkas ini hanya memakai kode QRIS milik pemilik kafe sendiri.
 */

interface Tlv {
  tag: string;
  nilai: string;
}

export interface InfoQris {
  merchant: string;
  kota: string;
  nmid: string;
  statis: boolean;
}

export function crc16(teks: string): string {
  let crc = 0xffff;
  for (let i = 0; i < teks.length; i++) {
    crc ^= teks.charCodeAt(i) << 8;
    for (let b = 0; b < 8; b++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function urai(payload: string): Tlv[] | null {
  const hasil: Tlv[] = [];
  let i = 0;
  while (i < payload.length) {
    if (i + 4 > payload.length) return null;
    const tag = payload.slice(i, i + 2);
    const panjangTeks = payload.slice(i + 2, i + 4);
    if (!/^\d{2}$/.test(tag) || !/^\d{2}$/.test(panjangTeks)) return null;
    const panjang = Number(panjangTeks);
    const nilai = payload.slice(i + 4, i + 4 + panjang);
    if (nilai.length !== panjang) return null;
    hasil.push({ tag, nilai });
    i += 4 + panjang;
  }
  return hasil;
}

const rakit = (daftar: Tlv[]): string => daftar.map((t) => t.tag + String(t.nilai.length).padStart(2, "0") + t.nilai).join("");
const dengan = (d: Tlv[], tag: string) => d.find((t) => t.tag === tag)?.nilai;

/** Memeriksa kode QRIS dan mengembalikan infonya, atau pesan kesalahan. */
export function periksaQris(mentah: string): { ok: true; payload: string; info: InfoQris } | { ok: false; galat: string } {
  const payload = mentah.trim();
  if (payload.length < 40 || payload.length > 700) return { ok: false, galat: "Isi kode QRIS tidak dikenali." };
  const d = urai(payload);
  if (!d) return { ok: false, galat: "Isi kode QRIS rusak atau bukan kode QR pembayaran." };
  if (d[0]?.tag !== "00" || d[0].nilai !== "01") return { ok: false, galat: "Ini bukan kode QR pembayaran standar (QRIS)." };
  const akhir = d[d.length - 1];
  if (akhir.tag !== "63" || akhir.nilai.length !== 4) return { ok: false, galat: "Kode QRIS tidak memiliki tanda CRC." };
  if (crc16(payload.slice(0, -4)) !== akhir.nilai.toUpperCase()) return { ok: false, galat: "Kode QRIS tidak lolos pemeriksaan CRC. Coba unggah gambar yang lebih jelas." };
  const metode = dengan(d, "01");
  if (metode !== "11" && metode !== "12") return { ok: false, galat: "Jenis kode QRIS tidak dikenali." };
  if (dengan(d, "58") !== "ID") return { ok: false, galat: "Hanya QRIS Indonesia yang didukung." };
  const merchant = dengan(d, "59");
  if (!merchant) return { ok: false, galat: "Kode QRIS tidak memuat nama merchant." };
  const qris = d.filter((t) => Number(t.tag) >= 26 && Number(t.tag) <= 51).some((t) => /QRIS|ID\.CO\./i.test(t.nilai));
  if (!qris) return { ok: false, galat: "Ini bukan kode QRIS Indonesia." };
  if (dengan(d, "54")) return { ok: false, galat: "Kode ini sudah memuat nominal tetap. Gunakan QRIS statis (stiker atau kartu merchant)." };
  let nmid = "";
  for (const t of d.filter((x) => Number(x.tag) >= 26 && Number(x.tag) <= 51)) {
    const sub = urai(t.nilai);
    const kandidat = sub?.find((s) => s.tag === "02" && /^ID\d{6,}/.test(s.nilai))?.nilai;
    if (kandidat) nmid = kandidat;
  }
  return { ok: true, payload, info: { merchant, kota: dengan(d, "60") ?? "", nmid, statis: metode === "11" } };
}

/** Mengubah QRIS statis menjadi QRIS dengan nominal. */
export function qrisBernominal(payload: string, nominal: number): string {
  if (!Number.isInteger(nominal) || nominal < 1 || nominal > 99_999_999) throw new Error("Nominal QRIS tidak valid");
  const d = urai(payload);
  if (!d) throw new Error("QRIS rusak");
  const sisa = d.filter((t) => t.tag !== "63" && t.tag !== "54").map((t) => (t.tag === "01" ? { tag: "01", nilai: "12" } : t));
  const i = sisa.findIndex((t) => Number(t.tag) > 54);
  sisa.splice(i === -1 ? sisa.length : i, 0, { tag: "54", nilai: String(nominal) });
  const badan = rakit(sisa) + "6304";
  return badan + crc16(badan);
}
