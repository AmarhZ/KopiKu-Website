import jsQR from "jsqr";
import sharp from "sharp";

/** Membaca teks dari gambar kode QR. Mencoba beberapa ukuran karena QRIS padat dan sering sulit terbaca pada ukuran asli. */
export async function bacaQrDariGambar(data: Buffer): Promise<string | null> {
  const dasar = sharp(data, { limitInputPixels: 40_000_000 }).rotate().flatten({ background: "#ffffff" });
  const meta = await dasar.metadata();
  const lebar = meta.width ?? 0;
  if (lebar < 100) return null;
  for (const target of [1000, 1600, 700, 2200, 480]) {
    if (target > lebar * 2) continue;
    const { data: px, info } = await dasar.clone().resize({ width: target }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const r = jsQR(new Uint8ClampedArray(px.buffer, px.byteOffset, px.byteLength), info.width, info.height, { inversionAttempts: "attemptBoth" });
    if (r?.data) return r.data;
  }
  return null;
}
